import { createHmac, randomBytes } from "node:crypto";
import {
  createGeminiLlmAdapter,
  type LlmProviderAdapter,
} from "@/core/chat/llm-adapter";
import { validateRequestOrigin } from "@/core/chat/origin-guard";
import {
  assistantUnavailableResponse,
  rateLimitExceededResponse,
  recipeNotFoundResponse,
  validationErrorResponse,
} from "@/core/chat/problem-details";
import { buildRecipeHelperSystemPrompt } from "@/core/chat/prompt-builder";
import {
  getDefaultRateLimiter,
  type RateLimiter,
} from "@/core/chat/rate-limiter";
import { chatRequestSchema, type ProblemFieldError } from "@/core/chat/schema";
import { getRecipeBySlug } from "@/core/recipes/registry";
import { getRootDomain } from "@/core/routing/config";
import { getServerSubdomainConfig } from "@/core/subdomains/server-registry";

const MAX_RAW_BODY_BYTES = 32_768;
const PROCESS_IP_SALT = randomBytes(32);

export interface ChatRouteDeps {
  rateLimiter?: RateLimiter;
  llmAdapter?: LlmProviderAdapter;
  rootDomain?: string;
}

function hashClientIdentifier(rawIdentifier: string): string {
  return createHmac("sha256", PROCESS_IP_SALT)
    .update(rawIdentifier)
    .digest("hex");
}

function extractClientKey(request: Request): string {
  const cfConnectingIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfConnectingIp) {
    return hashClientIdentifier(cfConnectingIp);
  }

  const vercelForwardedFor = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (vercelForwardedFor) {
    return hashClientIdentifier(vercelForwardedFor);
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return hashClientIdentifier(realIp);
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return hashClientIdentifier(firstIp);
    }
  }

  return hashClientIdentifier("anonymous-client");
}

function logChatMetadata(metadata: {
  status: number;
  latencyMs: number;
  subdomain?: string;
  recipeSlug?: string;
  errorCode?: string;
}): void {
  // Logs estritamente sem PII (sem IP e sem conteúdo de mensagens)
  console.info(
    JSON.stringify({
      event: "api.chat",
      ...metadata,
    }),
  );
}

export function createChatPostHandler(deps: ChatRouteDeps = {}) {
  return async function POST(request: Request): Promise<Response> {
    const startedAt = performance.now();
    const rootDomain = deps.rootDomain ?? getRootDomain();

    const originCheck = validateRequestOrigin(request, rootDomain);
    if (!originCheck.valid) {
      logChatMetadata({
        status: 400,
        latencyMs: Math.round(performance.now() - startedAt),
        errorCode: "invalid-origin",
      });
      return validationErrorResponse(
        [
          {
            field: "origin",
            message:
              originCheck.reason ?? "Origem da requisição não permitida.",
          },
        ],
        "Origem da requisição incompatível com o domínio configurado.",
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number.parseInt(contentLengthHeader, 10);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_RAW_BODY_BYTES) {
        logChatMetadata({
          status: 400,
          latencyMs: Math.round(performance.now() - startedAt),
          errorCode: "payload-too-large",
        });
        return validationErrorResponse(
          [
            {
              field: "body",
              message: "O corpo da requisição excede o limite permitido.",
            },
          ],
          "O payload enviado excede o tamanho máximo suportado.",
        );
      }
    }

    let rawBody: unknown;
    try {
      const rawText = await request.text();
      if (Buffer.byteLength(rawText, "utf8") > MAX_RAW_BODY_BYTES) {
        logChatMetadata({
          status: 400,
          latencyMs: Math.round(performance.now() - startedAt),
          errorCode: "payload-too-large",
        });
        return validationErrorResponse(
          [
            {
              field: "body",
              message: "O corpo da requisição excede o limite permitido.",
            },
          ],
          "O payload enviado excede o tamanho máximo suportado.",
        );
      }
      rawBody = JSON.parse(rawText) as unknown;
    } catch {
      logChatMetadata({
        status: 400,
        latencyMs: Math.round(performance.now() - startedAt),
        errorCode: "malformed-json",
      });
      return validationErrorResponse(
        [
          {
            field: "body",
            message: "JSON malformado no corpo da requisição.",
          },
        ],
        "Não foi possível ler o JSON enviado.",
      );
    }

    const parsed = chatRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const errors: ProblemFieldError[] = parsed.error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join(".") : "body",
        message: issue.message,
      }));
      logChatMetadata({
        status: 400,
        latencyMs: Math.round(performance.now() - startedAt),
        errorCode: "validation-error",
      });
      return validationErrorResponse(errors);
    }

    const { subdomain, recipeSlug, formulaLocale, messages } = parsed.data;
    const subdomainConfig = getServerSubdomainConfig(subdomain);
    const recipe = getRecipeBySlug(subdomain, recipeSlug);

    if (subdomainConfig.status !== "ATIVO" || !recipe) {
      logChatMetadata({
        status: 404,
        latencyMs: Math.round(performance.now() - startedAt),
        subdomain,
        recipeSlug,
        errorCode: "recipe-not-found",
      });
      return recipeNotFoundResponse();
    }

    const rateLimiter = deps.rateLimiter ?? getDefaultRateLimiter();
    const clientKey = extractClientKey(request);
    const rateResult = rateLimiter.consume(clientKey);

    if (!rateResult.allowed) {
      logChatMetadata({
        status: 429,
        latencyMs: Math.round(performance.now() - startedAt),
        subdomain,
        recipeSlug,
        errorCode: "rate-limit-exceeded",
      });
      return rateLimitExceededResponse(rateResult.retryAfterSeconds ?? 60);
    }

    try {
      const systemPrompt = buildRecipeHelperSystemPrompt(
        subdomainConfig,
        recipe,
        formulaLocale,
      );
      const llmAdapter = deps.llmAdapter ?? createGeminiLlmAdapter();
      const reply = await llmAdapter.generateReply({
        systemPrompt,
        messages,
      });

      logChatMetadata({
        status: 200,
        latencyMs: Math.round(performance.now() - startedAt),
        subdomain,
        recipeSlug,
      });

      return new Response(
        JSON.stringify({
          reply,
          remainingHourly: rateResult.remainingHourly,
          remainingDaily: rateResult.remainingDaily,
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        },
      );
    } catch {
      logChatMetadata({
        status: 503,
        latencyMs: Math.round(performance.now() - startedAt),
        subdomain,
        recipeSlug,
        errorCode: "assistant-unavailable",
      });
      return assistantUnavailableResponse();
    }
  };
}

export const POST = createChatPostHandler();
