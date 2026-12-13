import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GeminiLlmAdapter,
  LlmUnavailableError,
} from "@/core/chat/llm-adapter";

describe("GeminiLlmAdapter (HT-12 / ADR-0003)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("envia requisição segura com header x-goog-api-key (sem chave na URL), signal de timeout e extrai candidates[0].content.parts[0].text", async () => {
    const apiKey = "AIzaTestSecretKey999";
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: "Use =SOMA(B2:B5) para somar a coluna de gastos.",
                  },
                ],
              },
            },
          ],
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const adapter = new GeminiLlmAdapter({ apiKey });
    const reply = await adapter.generateReply({
      systemPrompt: "Você é o Helper IA do How to Excel.",
      messages: [
        { role: "user", content: "Como somo B2 até B5?" },
        { role: "assistant", content: "Use a função SOMA." },
        { role: "user", content: "Pode dar um exemplo?" },
      ],
    });

    expect(reply).toBe("Use =SOMA(B2:B5) para somar a coluna de gastos.");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [calledUrl, requestInit] = fetchMock.mock.calls[0]!;
    const urlString = String(calledUrl);
    expect(urlString).not.toContain(apiKey);
    expect(urlString).not.toMatch(/[?&]key=/i);

    expect(requestInit?.method).toBe("POST");
    expect(requestInit?.signal).toBeInstanceOf(AbortSignal);

    const headers = new Headers(requestInit?.headers);
    expect(headers.get("x-goog-api-key")).toBe(apiKey);
    expect(headers.get("content-type")).toMatch(/application\/json/i);
  });

  it("lança LlmUnavailableError sem expor a chave quando apiKey está vazia", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    const adapter = new GeminiLlmAdapter({ apiKey: "   " });

    await expect(
      adapter.generateReply({
        systemPrompt: "Prompt",
        messages: [{ role: "user", content: "Olá" }],
      }),
    ).rejects.toBeInstanceOf(LlmUnavailableError);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lança LlmUnavailableError sem vazar a chave quando fetch retorna 500 ou 429", async () => {
    const apiKey = "AIzaSecretNeverExpose500";
    for (const status of [500, 429]) {
      const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: {
              message: `Upstream failure using key ${apiKey}`,
            },
          }),
          { status },
        ),
      );
      vi.stubGlobal("fetch", fetchMock);

      const adapter = new GeminiLlmAdapter({ apiKey });

      let caught: unknown;
      try {
        await adapter.generateReply({
          systemPrompt: "Prompt",
          messages: [{ role: "user", content: "Como usar SOMA?" }],
        });
      } catch (error) {
        caught = error;
      }

      expect(caught).toBeInstanceOf(LlmUnavailableError);
      expect((caught as Error).message).not.toContain(apiKey);
    }
  });

  it("lança LlmUnavailableError sem vazar a chave quando fetch falha ou aborta por timeout", async () => {
    const apiKey = "AIzaSecretNeverExposeAbort";
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockRejectedValue(
        new DOMException(`The operation aborted (${apiKey})`, "AbortError"),
      );
    vi.stubGlobal("fetch", fetchMock);

    const adapter = new GeminiLlmAdapter({ apiKey });

    let caught: unknown;
    try {
      await adapter.generateReply({
        systemPrompt: "Prompt",
        messages: [{ role: "user", content: "Como usar SOMA?" }],
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(LlmUnavailableError);
    expect((caught as Error).message).not.toContain(apiKey);
  });

  it("lança LlmUnavailableError quando a resposta 200 não possui texto em candidates", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify({ candidates: [] }), { status: 200 }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const adapter = new GeminiLlmAdapter({ apiKey: "AIzaValidKey" });

    await expect(
      adapter.generateReply({
        systemPrompt: "Prompt",
        messages: [{ role: "user", content: "Como usar SOMA?" }],
      }),
    ).rejects.toBeInstanceOf(LlmUnavailableError);
  });
});
