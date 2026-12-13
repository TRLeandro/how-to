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

test.describe("Sprint 1 — Fluxos críticos, roteamento multi-subdomínio e a11y", () => {
  test("Hub (http://localhost:3000) exibe cards de Excel, Word e Data sem overflow e sem violações axe", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/");

    await expect(
      page.getByRole("heading", { name: "How to Excel" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "How to Word" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "How to Data" }),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("How to Excel navega para receita SOMA, alterna PT-BR/EN e passos da animação com WCAG AA", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/");

    const subdomainRoot = page.locator('div[data-subdomain="excel"]');
    await expect(subdomainRoot).toBeVisible();

    await expect(
      page.getByRole("heading", { name: "Como somar uma coluna no Excel" }),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    await page
      .locator("article")
      .filter({ hasText: "Como somar uma coluna no Excel" })
      .getByRole("link", { name: /Abrir receita/i })
      .click();
    await expect(page).toHaveURL("http://excel.localhost:3000/receitas/soma");

    await expect(
      page.getByRole("heading", { name: "Como somar uma coluna no Excel" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Quando usar e o que lembrar/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Animação passo a passo nas células/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Mini-planilha do desafio/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Erros comuns e como corrigir/i }),
    ).toBeVisible();

    await expect(page.getByText("Passo 1 de 4")).toBeVisible();
    await page.getByRole("button", { name: /Próximo/i }).click();
    await expect(page.getByText("Passo 2 de 4")).toBeVisible();
    await expect(page.getByText(/2\. Digite =SOMA\(/)).toBeVisible();

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByText("=SUM(B2:B5)").first()).toBeVisible();
    await expect(page.getByText(/2\. Type =SUM\(/)).toBeVisible();

    await page.getByRole("button", { name: "PT-BR", exact: true }).click();
    await expect(page.getByText("=SOMA(B2:B5)").first()).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("receita inexistente em excel.localhost retorna HTTP 404 com link de retorno ao catálogo", async ({
    page,
  }) => {
    const response = await page.goto(
      "http://excel.localhost:3000/receitas/inexistente",
    );

    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /Receita ou página não encontrada/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Voltar ao catálogo/i }),
    ).toBeVisible();
  });

  const comingSoonModules = [
    {
      subdomain: "word",
      url: "http://word.localhost:3000/",
      brandName: "How to Word",
    },
    {
      subdomain: "data",
      url: "http://data.localhost:3000/",
      brandName: "How to Data",
    },
  ] as const;

  for (const mod of comingSoonModules) {
    test(`página EM_BREVE (${mod.subdomain}) exibe prévia, data-subdomain, links para Hub/Excel e passa WCAG AA`, async ({
      page,
    }) => {
      await page.goto(mod.url);
      await expect(
        page.locator(`div[data-subdomain="${mod.subdomain}"]`),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: mod.brandName }),
      ).toBeVisible();
      await expect(
        page.getByText(/O que estamos preparando para este módulo/i),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: /Voltar ao Hub How To/i }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: /Praticar no How to Excel/i }),
      ).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await expectNoSeriousA11yViolations(page);
    });
  }

  test("alternância de tema (Claro/Escuro) persiste após reload e mantém WCAG AA em modo escuro", async ({
    page,
  }) => {
    await page.goto("http://localhost:3000/");

    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page
      .getByRole("button", { name: "Alternar para tema escuro" })
      .click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("button", { name: "Alternar para tema claro" }),
    ).toHaveAttribute("aria-pressed", "true");

    await expectNoSeriousA11yViolations(page);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(
      page.getByRole("button", { name: "Alternar para tema claro" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("www.localhost:3000 redireciona com 308 para http://localhost:3000/ preservando path e query", async ({
    page,
  }) => {
    const redirectResponses: Array<{ status: number; location: string | undefined }> =
      [];

    page.on("response", (response) => {
      if (response.url().startsWith("http://www.localhost:3000")) {
        redirectResponses.push({
          status: response.status(),
          location: response.headers()["location"],
        });
      }
    });

    await page.goto("http://www.localhost:3000/?origem=teste");

    expect(redirectResponses).toContainEqual({
      status: 308,
      location: "http://localhost:3000/?origem=teste",
    });
    await expect(page).toHaveURL("http://localhost:3000/?origem=teste");
    await expect(
      page.getByRole("heading", { name: "Cadernos por disciplina" }),
    ).toBeVisible();
  });

  test("acesso direto à rota técnica /s/excel retorna HTTP 404", async ({
    page,
  }) => {
    const response = await page.goto("http://localhost:3000/s/excel");
    expect(response?.status()).toBe(404);
  });

  test("subdomínio desconhecido redireciona para http://localhost:3000/", async ({
    page,
  }) => {
    await page.goto("http://desconhecido.localhost:3000/");
    await expect(page).toHaveURL("http://localhost:3000/");
    await expect(
      page.getByRole("heading", { name: "Cadernos por disciplina" }),
    ).toBeVisible();
  });
});
