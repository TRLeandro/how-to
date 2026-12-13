import type { ProblemDetails, ProblemFieldError } from "./schema";

const PROBLEM_JSON_CONTENT_TYPE = "application/problem+json; charset=utf-8";

function createProblemResponse(
  body: ProblemDetails,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status: body.status,
    headers: {
      "Content-Type": PROBLEM_JSON_CONTENT_TYPE,
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function validationErrorResponse(
  errors: ProblemFieldError[],
  detail = "A requisição contém dados inválidos. Revise os campos e tente novamente.",
): Response {
  return createProblemResponse({
    type: "https://howto.app/errors/validation-error",
    title: "Erro de validação",
    status: 400,
    detail,
    errors,
  });
}

export function recipeNotFoundResponse(
  detail = "O subdomínio ou a receita solicitada não está disponível.",
): Response {
  return createProblemResponse({
    type: "https://howto.app/errors/recipe-not-found",
    title: "Receita não encontrada",
    status: 404,
    detail,
  });
}

export function rateLimitExceededResponse(
  retryAfterSeconds: number,
  detail = "Você atingiu o limite temporário de perguntas. Aguarde um pouco para tentar novamente.",
): Response {
  const safeSeconds = Math.max(1, Math.ceil(retryAfterSeconds));
  return createProblemResponse(
    {
      type: "https://howto.app/errors/rate-limit-exceeded",
      title: "Limite de perguntas atingido",
      status: 429,
      detail,
      retryAfterSeconds: safeSeconds,
    },
    {
      "Retry-After": String(safeSeconds),
    },
  );
}

export function assistantUnavailableResponse(
  detail = "O Helper IA está temporariamente indisponível. Tente novamente em instantes.",
): Response {
  return createProblemResponse({
    type: "https://howto.app/errors/assistant-unavailable",
    title: "Assistente indisponível",
    status: 503,
    detail,
  });
}
