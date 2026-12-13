import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectNoSeriousA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa"])
    .analyze();

  const seriousOrCritical = results.violations.filter(
    (violation) =>
      violation.impact === "critical" || violation.impact === "serious",
  );

  expect(seriousOrCritical).toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  const hasOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
}

test.describe("Sprint 3 — Receitas intermediárias, persistência local e Helper IA", () => {
  test("GET /api/health retorna 200 OK com status, timestamp válido e sem segredos (HT-12)", async ({
    request,
  }) => {
    const response = await request.get("http://excel.localhost:3000/api/health");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const rawText = await response.text();
    expect(rawText).not.toContain("GEMINI_API_KEY");
    expect(rawText).not.toContain("AIza");

    const body = JSON.parse(rawText) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(["status", "timestamp"]);
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
    expect(Number.isNaN(Date.parse(String(body.timestamp)))).toBe(false);
  });

  test("catálogo Excel exibe 5 receitas intermediárias, oculta selo Sprint 3, busca PROCV/juntar colunas e conclui SE e PROCX (HT-10)", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/");

    await expect(page.getByText("Chega na Sprint 3")).toHaveCount(0);

    await page.getByRole("button", { name: "Intermediárias" }).click();
    await expect(page.getByText("Mostrando 5 de 14 receitas")).toBeVisible();

    await page.getByRole("button", { name: "Todas" }).click();
    const searchInput = page.getByLabel("O que você quer fazer no Excel?");

    await searchInput.fill("PROCV");
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Como buscar valores na tabela com PROCV e PROCX",
      }),
    ).toBeVisible();

    await searchInput.fill("juntar colunas");
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Como juntar textos e colunas com CONCAT e &",
      }),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Concluir desafio da receita intermediária SE
    await page.goto("http://excel.localhost:3000/receitas/se-condicional");
    const seFormulaBar = page.getByLabel("Barra de fórmulas");
    await seFormulaBar.fill('=SE(B2>=7;"Aprovado";"Reprovado")');
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Concluir desafio da receita intermediária PROCV / PROCX
    await page.goto("http://excel.localhost:3000/receitas/procv-procx");
    const procvFormulaBar = page.getByLabel("Barra de fórmulas");
    await procvFormulaBar.fill("=PROCX(E2;A2:A5;C2:C5)");
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("persistência de tema escuro e idioma EN entre rotas/reload e degradação segura com JSON corrompido (UC6.1 / HT-11 / RN-18)", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/receitas/soma");

    await page
      .getByRole("button", { name: /Alternar para tema escuro/i })
      .click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "EN", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.goto("http://excel.localhost:3000/receitas/se-condicional");
    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("button", { name: "EN", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Corrompe localStorage e valida fallback seguro sem quebrar a UI
    await page.evaluate(() => {
      window.localStorage.setItem("howto:user-state:v1", "{json-corrompido");
    });
    await page.reload();

    await expect(
      page.getByRole("heading", {
        name: "Como criar condição com SE no Excel",
      }),
    ).toBeVisible();
    await expect(page.getByLabel("Barra de fórmulas")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(
      page.getByRole("button", { name: "PT-BR", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "EN", exact: true }),
    ).toHaveAttribute("aria-pressed", "false");

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("Helper IA: 200 OK com chip sugerido, aviso RN-17, WCAG AA no drawer aberto e histórico preservado na sessão (HT-13 / UC5.1)", async ({
    page,
  }) => {
    let capturedBody: Record<string, unknown> | null = null;

    await page.route("**/api/chat", async (route) => {
      capturedBody = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: "application/json; charset=utf-8",
        body: JSON.stringify({
          reply:
            "Use dois-pontos (:) para somar um intervalo contínuo, como `=SOMA(B2:B5)`.",
          remainingHourly: 19,
          remainingDaily: 49,
        }),
      });
    });

    await page.goto("http://excel.localhost:3000/receitas/soma");

    const suggestedQuestion =
      "Qual a diferença entre dois-pontos (:) e ponto e vírgula (;) na fórmula SOMA?";
    await page.getByRole("button", { name: suggestedQuestion }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("aria-modal", "true");
    await expect(
      dialog.getByText(/No MVP o Helper ainda não vê a mini-planilha/i),
    ).toBeVisible();

    await expect(
      dialog.getByText(/Use dois-pontos \(:\) para somar um intervalo contínuo/i),
    ).toBeVisible();

    expect(capturedBody).toEqual({
      subdomain: "excel",
      recipeSlug: "soma",
      formulaLocale: "pt-BR",
      messages: [{ role: "user", content: suggestedQuestion }],
    });

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Fecha com Escape e reabre pelo botão principal confirmando histórico preservado
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await page.getByRole("button", { name: "Perguntar ao Helper IA" }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(suggestedQuestion)).toBeVisible();
    await expect(
      dialog.getByText(/Use dois-pontos \(:\) para somar um intervalo contínuo/i),
    ).toBeVisible();
  });

  test("Helper IA: 429 bloqueia envio com alerta amigável mantendo mini-planilha 100% operacional (RN-16)", async ({
    page,
  }) => {
    await page.route("**/api/chat", async (route) => {
      await route.fulfill({
        status: 429,
        contentType: "application/problem+json; charset=utf-8",
        headers: {
          "Retry-After": "45",
        },
        body: JSON.stringify({
          type: "https://howto.app/errors/rate-limit-exceeded",
          title: "Limite temporário de perguntas atingido",
          status: 429,
          detail: "Você atingiu o limite temporário de perguntas.",
          retryAfterSeconds: 45,
        }),
      });
    });

    await page.goto("http://excel.localhost:3000/receitas/soma");

    await page.getByRole("button", { name: "Perguntar ao Helper IA" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog
      .getByLabel("Sua dúvida ou fórmula")
      .fill("Por que usar =SOMA(B2:B5)?");
    await dialog.getByRole("button", { name: "Enviar" }).click();

    await expect(dialog.getByRole("alert")).toContainText(/45 segundos/i);
    await expect(dialog.getByRole("button", { name: "Enviar" })).toBeDisabled();

    await page.getByRole("button", { name: "Fechar Helper IA" }).click();
    await expect(dialog).toBeHidden();

    // Mini-planilha continua 100% operacional mesmo após 429 do chat
    const formulaBar = page.getByLabel("Barra de fórmulas");
    await formulaBar.fill("=SOMA(B2:B5)");
    await page.getByRole("button", { name: "Aplicar" }).click();
    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();
  });

  test("Helper IA: 503 exibe indisponibilidade sem resposta fake e recupera com Tentar novamente sem duplicar pergunta (RNF-06)", async ({
    page,
  }) => {
    let attempts = 0;

    await page.route("**/api/chat", async (route) => {
      attempts += 1;
      if (attempts === 1) {
        await route.fulfill({
          status: 503,
          contentType: "application/problem+json; charset=utf-8",
          body: JSON.stringify({
            type: "https://howto.app/errors/assistant-unavailable",
            title: "Helper IA temporariamente indisponível",
            status: 503,
            detail:
              "O Helper IA está temporariamente indisponível no momento.",
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json; charset=utf-8",
        body: JSON.stringify({
          reply: "A função SOMA ignora células vazias automaticamente.",
          remainingHourly: 18,
          remainingDaily: 48,
        }),
      });
    });

    await page.goto("http://excel.localhost:3000/receitas/soma");
    await page.getByRole("button", { name: "Perguntar ao Helper IA" }).click();

    const dialog = page.getByRole("dialog");
    const userQuestion = "Como somar ignorando células vazias?";
    await dialog.getByLabel("Sua dúvida ou fórmula").fill(userQuestion);
    await dialog.getByRole("button", { name: "Enviar" }).click();

    await expect(dialog.getByRole("alert")).toContainText(
      /temporariamente indisponível/i,
    );
    await expect(dialog.getByText("Helper IA", { exact: true })).toHaveCount(0);

    await dialog.getByRole("button", { name: "Tentar novamente" }).click();

    await expect(
      dialog.getByText("A função SOMA ignora células vazias automaticamente."),
    ).toBeVisible();
    await expect(dialog.getByRole("alert")).toHaveCount(0);
    await expect(dialog.getByText(userQuestion)).toHaveCount(1);

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });
});
