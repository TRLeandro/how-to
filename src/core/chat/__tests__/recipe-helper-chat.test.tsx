import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import { RecipeView } from "@/modules/excel/components/recipe-view";
import { somaRecipe } from "@/modules/excel/recipes";

const server = setupServer();

describe("RecipeHelperChat integrado em RecipeView (HT-13 / UC5.1 / RNF-02 / RNF-06)", () => {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: "error" });
  });

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    server.resetHandlers();
    window.localStorage.clear();
  });

  afterAll(() => {
    server.close();
  });

  it("exibe botão Perguntar ao Helper IA e perguntas sugeridas clicáveis; ao abrir o drawer mostra aviso RN-17 e contador 0/600", async () => {
    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    const openButton = screen.getByRole("button", {
      name: /Perguntar ao Helper IA/i,
    });
    expect(openButton).toBeInTheDocument();

    for (const question of somaRecipe.suggestedQuestions) {
      expect(
        screen.getByRole("button", { name: question }),
      ).toBeInTheDocument();
    }

    await user.click(openButton);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(
      within(dialog).getByText(/col(?:e|ar) sua fórmula/i),
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/0\s*\/\s*600/)).toBeInTheDocument();
    expect(within(dialog).getByRole("textbox")).toHaveValue("");
  });

  it("clicar em uma pergunta sugerida abre o drawer, envia POST /api/chat contextualizado e renderiza a resposta 200 OK", async () => {
    let capturedBody: unknown = null;
    server.use(
      http.post("*/api/chat", async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({
          reply:
            "Use dois-pontos (:) para um intervalo contínuo como `=SOMA(B2:B5)` e ponto e vírgula (;) para células separadas.",
          remainingHourly: 19,
          remainingDaily: 49,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    const firstQuestion = somaRecipe.suggestedQuestions[0]!;
    await user.click(screen.getByRole("button", { name: firstQuestion }));

    const dialog = await screen.findByRole("dialog");
    expect(
      await within(dialog).findByText(
        /Use dois-pontos \(:\) para um intervalo contínuo/i,
      ),
    ).toBeInTheDocument();

    expect(capturedBody).toEqual({
      subdomain: "excel",
      recipeSlug: "soma",
      formulaLocale: "pt-BR",
      messages: [{ role: "user", content: firstQuestion }],
    });
  });

  it("renderiza payload HTML malicioso com segurança sem injetar <script> ou <img> executável e preserva <code> inline (RNF-02)", async () => {
    server.use(
      http.post("*/api/chat", async () => {
        return HttpResponse.json({
          reply:
            "Use `=SOMA(B2:B5)` com segurança <script>alert(1)</script> <img src=x onerror=alert(1)>.",
          remainingHourly: 18,
          remainingDaily: 48,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByRole("textbox");

    await user.type(input, "Como somar B2 até B5?");
    await user.click(within(dialog).getByRole("button", { name: /Enviar/i }));

    const codeElement = await within(dialog).findByText("=SOMA(B2:B5)");
    expect(codeElement.tagName).toBe("CODE");
    expect(dialog.querySelector("script")).toBeNull();
    expect(dialog.querySelector("img")).toBeNull();
    expect(
      within(dialog).getByText(/<script>alert\(1\)<\/script>/i),
    ).toBeInTheDocument();
  });

  it("mantém o histórico de mensagens ao fechar o drawer por Escape ou botão Fechar e reabrir na mesma receita (UC5.1 1a)", async () => {
    server.use(
      http.post("*/api/chat", async () => {
        return HttpResponse.json({
          reply: "A fórmula correta para esta tabela é `=SOMA(B2:B5)`.",
          remainingHourly: 19,
          remainingDaily: 49,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    let dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByRole("textbox"), "Minha dúvida inicial");
    await user.click(within(dialog).getByRole("button", { name: /Enviar/i }));

    expect(
      await within(dialog).findByText(/A fórmula correta para esta tabela/i),
    ).toBeInTheDocument();

    // Fecha com Escape e reabre
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Minha dúvida inicial")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/A fórmula correta para esta tabela/i),
    ).toBeInTheDocument();

    // Fecha pelo botão Fechar e reabre novamente
    await user.click(within(dialog).getByRole("button", { name: /Fechar/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Minha dúvida inicial")).toBeInTheDocument();
    expect(
      within(dialog).getByText(/A fórmula correta para esta tabela/i),
    ).toBeInTheDocument();
  });

  it("envia formulaLocale: 'en-US' após alternar o idioma da receita para EN", async () => {
    let capturedBody: unknown = null;
    server.use(
      http.post("*/api/chat", async ({ request }) => {
        capturedBody = await request.json();
        return HttpResponse.json({
          reply: "In English Excel, use `=SUM(B2:B5)`.",
          remainingHourly: 19,
          remainingDaily: 49,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(screen.getByRole("button", { name: "EN" }));
    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );

    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByRole("textbox"), "How do I use SUM?");
    await user.click(within(dialog).getByRole("button", { name: /Enviar/i }));

    expect(
      await within(dialog).findByText(/In English Excel, use/i),
    ).toBeInTheDocument();

    expect(capturedBody).toEqual({
      subdomain: "excel",
      recipeSlug: "soma",
      formulaLocale: "en-US",
      messages: [{ role: "user", content: "How do I use SUM?" }],
    });
  });

  it("atualiza contador ao digitar e bloqueia envio vazio ou > 600 caracteres sem limpar o campo nem chamar /api/chat", async () => {
    let requestCount = 0;
    server.use(
      http.post("*/api/chat", () => {
        requestCount += 1;
        return HttpResponse.json({
          reply: "Não deveria ser chamado",
          remainingHourly: 19,
          remainingDaily: 49,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByRole("textbox");
    const sendButton = within(dialog).getByRole("button", { name: /Enviar/i });

    // Mensagem apenas com espaços
    await user.type(input, "   ");
    await user.click(sendButton);
    expect(requestCount).toBe(0);
    expect(input).toHaveValue("   ");
    expect(input).toHaveAttribute("aria-invalid", "true");

    // Mensagem acima de 600 caracteres
    await user.clear(input);
    const longText = "a".repeat(601);
    await user.click(input);
    await user.paste(longText);

    expect(within(dialog).getByText(/601\s*\/\s*600/)).toBeInTheDocument();
    await user.click(sendButton);

    expect(requestCount).toBe(0);
    expect(input).toHaveValue(longText);
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("em erro 400 da API exibe aviso de validação mantendo o texto digitado", async () => {
    server.use(
      http.post("*/api/chat", () => {
        return HttpResponse.json(
          {
            type: "https://howto.app/errors/validation-error",
            title: "Erro de validação",
            status: 400,
            detail: "A mensagem enviada não passou na validação.",
            errors: [
              {
                field: "messages",
                message: "Revise o texto da sua pergunta antes de reenviar.",
              },
            ],
          },
          {
            status: 400,
            headers: { "Content-Type": "application/problem+json" },
          },
        );
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByRole("textbox");
    const draft = "Pergunta que voltou com 400";

    await user.type(input, draft);
    await user.click(within(dialog).getByRole("button", { name: /Enviar/i }));

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(
      /Revise o texto da sua pergunta|validação/i,
    );
    expect(input).toHaveValue(draft);
  });

  it("em erro 429 da API exibe aviso amigável com tempo de espera e desabilita envio temporariamente", async () => {
    server.use(
      http.post("*/api/chat", () => {
        return HttpResponse.json(
          {
            type: "https://howto.app/errors/rate-limit-exceeded",
            title: "Limite de perguntas atingido",
            status: 429,
            detail: "Você atingiu o limite temporário de perguntas.",
            retryAfterSeconds: 120,
          },
          {
            status: 429,
            headers: {
              "Content-Type": "application/problem+json",
              "Retry-After": "120",
            },
          },
        );
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    const dialog = screen.getByRole("dialog");
    const input = within(dialog).getByRole("textbox");
    const sendButton = within(dialog).getByRole("button", { name: /Enviar/i });

    await user.type(input, "Qual a diferença entre : e ;?");
    await user.click(sendButton);

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(/limite|aguarde|minuto|segundo/i);
    expect(sendButton).toBeDisabled();
    expect(input).toHaveValue("Qual a diferença entre : e ;?");
  });

  it("em erro 503 exibe alerta com 'Tentar novamente' sem resposta falsa e recupera ao clicar sem duplicar a pergunta (RNF-06)", async () => {
    let attempt = 0;
    server.use(
      http.post("*/api/chat", () => {
        attempt += 1;
        if (attempt === 1) {
          return HttpResponse.json(
            {
              type: "https://howto.app/errors/assistant-unavailable",
              title: "Assistente indisponível",
              status: 503,
              detail: "O Helper IA está temporariamente indisponível.",
            },
            {
              status: 503,
              headers: { "Content-Type": "application/problem+json" },
            },
          );
        }

        return HttpResponse.json({
          reply: "Resposta recuperada: use `=SOMA(B2:B5)`.",
          remainingHourly: 19,
          remainingDaily: 49,
        });
      }),
    );

    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(
      screen.getByRole("button", { name: /Perguntar ao Helper IA/i }),
    );
    const dialog = screen.getByRole("dialog");
    const question = "Como somar uma coluna inteira?";

    await user.type(within(dialog).getByRole("textbox"), question);
    await user.click(within(dialog).getByRole("button", { name: /Enviar/i }));

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent(/indisponível|não foi possível|erro/i);
    expect(
      within(dialog).queryByText(/Resposta recuperada/i),
    ).not.toBeInTheDocument();

    const retryButton = within(dialog).getByRole("button", {
      name: /Tentar novamente/i,
    });
    await user.click(retryButton);

    expect(
      await within(dialog).findByText(/Resposta recuperada:/i),
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole("alert")).not.toBeInTheDocument();
    expect(within(dialog).getAllByText(question)).toHaveLength(1);
  });
});
