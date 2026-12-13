import "server-only";

import type { ChatMessageDTO } from "./schema";

const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_TIMEOUT_MS = 15_000;
const GEMINI_API_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";

export interface LlmGenerateReplyInput {
  systemPrompt: string;
  messages: ChatMessageDTO[];
}

export interface LlmProviderAdapter {
  generateReply(input: LlmGenerateReplyInput): Promise<string>;
}

export class LlmUnavailableError extends Error {
  constructor(message = "Assistente de IA temporariamente indisponível.") {
    super(message);
    this.name = "LlmUnavailableError";
  }
}

export interface GeminiLlmAdapterOptions {
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  baseUrl?: string;
}

interface GeminiResponsePayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;
}

export class GeminiLlmAdapter implements LlmProviderAdapter {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly timeoutMs: number;
  private readonly baseUrl: string;

  constructor(options: GeminiLlmAdapterOptions = {}) {
    this.apiKey = options.apiKey?.trim() ?? "";
    this.model =
      options.model?.trim() ||
      process.env.GEMINI_MODEL?.trim() ||
      DEFAULT_GEMINI_MODEL;
    this.timeoutMs =
      options.timeoutMs && options.timeoutMs > 0
        ? options.timeoutMs
        : DEFAULT_TIMEOUT_MS;
    this.baseUrl = (options.baseUrl ?? GEMINI_API_BASE_URL).replace(/\/+$/, "");
  }

  async generateReply(input: LlmGenerateReplyInput): Promise<string> {
    if (!this.apiKey) {
      throw new LlmUnavailableError("Provedor Gemini não configurado.");
    }

    const endpoint = `${this.baseUrl}/${encodeURIComponent(this.model)}:generateContent`;

    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": this.apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: input.systemPrompt }],
          },
          contents: input.messages.map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024,
          },
        }),
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch {
      // Nunca propaga mensagem de erro de rede/abort que possa conter detalhes internos
      throw new LlmUnavailableError(
        "Falha de comunicação ou timeout ao consultar o Helper IA.",
      );
    }

    if (!response.ok) {
      throw new LlmUnavailableError(
        `O provedor de IA respondeu com status ${response.status}.`,
      );
    }

    let payload: GeminiResponsePayload;
    try {
      payload = (await response.json()) as GeminiResponsePayload;
    } catch {
      throw new LlmUnavailableError(
        "Resposta inválida recebida do provedor de IA.",
      );
    }

    const parts = payload.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text ?? "")
      .join("")
      .trim();
    if (!text) {
      throw new LlmUnavailableError(
        "O provedor de IA não retornou conteúdo textual.",
      );
    }

    return text;
  }
}

export function createGeminiLlmAdapter(): LlmProviderAdapter {
  return new GeminiLlmAdapter({
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL,
  });
}
