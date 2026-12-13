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

test.describe("Sprint 2 — Mini-planilha interativa, catálogo buscável e 14 receitas", () => {
  test("catálogo Excel busca sem acento e em EN, filtra por nível/favoritas e exibe estados vazios com WCAG AA", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/");

    await expect(page.getByText("Mostrando 14 de 14 receitas")).toBeVisible();

    const searchInput = page.getByLabel("O que você quer fazer no Excel?");

    // Busca sem acento ("media")
    await searchInput.fill("media");
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Como calcular a média no Excel" }),
    ).toBeVisible();

    // Busca em inglês case-insensitive ("AVERAGE")
    await searchInput.fill("AVERAGE");
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Como calcular a média no Excel" }),
    ).toBeVisible();

    // Busca por intenção ("travar")
    await searchInput.fill("travar");
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Como travar célula com $ (referência absoluta)",
      }),
    ).toBeVisible();

    // Estado vazio orientativo + sugestão clicável
    await searchInput.fill("xyz123");
    await expect(page.getByText("Nenhuma receita encontrada")).toBeVisible();
    await page.getByRole("button", { name: "travar", exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "Como travar célula com $ (referência absoluta)",
      }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Limpar busca" }).click();
    await expect(page.getByText("Mostrando 14 de 14 receitas")).toBeVisible();

    // Filtro por nível
    await page.getByRole("button", { name: "Primeiros Passos" }).click();
    await expect(page.getByText("Mostrando 4 de 14 receitas")).toBeVisible();

    // Filtro Favoritas sem favoritos
    await page.getByRole("button", { name: "Favoritas" }).click();
    await expect(
      page.getByText(/Você ainda não favoritou nenhuma receita/i),
    ).toBeVisible();

    await page.getByRole("button", { name: "Ver todas as receitas" }).click();
    await expect(page.getByText("Mostrando 14 de 14 receitas")).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("mini-planilha da receita SOMA valida anti-hardcoding, erro #NOME?, conclusão, favorito, persistência após reload e reinício", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/receitas/soma");

    const formulaBar = page.getByLabel("Barra de fórmulas");
    const applyButton = page.getByRole("button", { name: "Aplicar" });

    // Anti-hardcoding (RN-11)
    await formulaBar.fill("1000");
    await applyButton.click();
    await expect(page.getByRole("status")).toContainText(
      /Use uma fórmula em vez de digitar o resultado/i,
    );

    // Erro pedagógico #NOME? (RN-12)
    await formulaBar.fill("=SOMAA(B2:B5)");
    await applyButton.click();
    await expect(page.getByRole("status")).toContainText("#NOME?");

    // Fórmula correta -> COMPLETED + marca Praticada
    await formulaBar.fill("=SOMA(B2:B5)");
    await applyButton.click();
    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    // Favoritar receita no cabeçalho
    const favButton = page.getByRole("button", { name: /Favoritar receita/i });
    await favButton.click();
    await expect(
      page.getByRole("button", { name: /Remover dos favoritos/i }),
    ).toHaveAttribute("aria-pressed", "true");

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);

    // Reiniciar planilha mantém favorito e status Praticada (RN-13)
    await page.getByRole("button", { name: /Reiniciar planilha/i }).click();
    await expect(formulaBar).toHaveValue("");
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    // Recarrega a página da receita e confirma persistência de Praticada e Favorita
    await page.reload();
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Remover dos favoritos/i }),
    ).toHaveAttribute("aria-pressed", "true");

    // Volta ao catálogo, recarrega e verifica badges + filtro Favoritas persistentes
    await page.getByRole("link", { name: /Catálogo How to Excel/i }).click();
    await expect(page).toHaveURL("http://excel.localhost:3000/");
    await page.reload();

    const somaCard = page
      .locator("article")
      .filter({ hasText: "Como somar uma coluna no Excel" });
    await expect(
      somaCard.getByText("Praticada", { exact: true }),
    ).toBeVisible();
    await expect(somaCard.getByText("Favorita", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Favoritas" }).click();
    await expect(page.getByText("Mostrando 1 de 14 receitas")).toBeVisible();
    await expect(somaCard).toBeVisible();
  });

  test("conclui desafio SOMA clicando apenas nos chips da barra de atalhos ao toque (UC4.1)", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/receitas/soma");

    const formulaBar = page.getByLabel("Barra de fórmulas");
    await formulaBar.click();

    for (const token of ["=", "SOMA(", "B2", ":", "B5", ")"]) {
      await page.getByRole("button", { name: token, exact: true }).click();
    }

    await expect(formulaBar).toHaveValue("=SOMA(B2:B5)");
    await page.getByRole("button", { name: "Aplicar" }).click();

    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("receita media aceita fórmula em inglês =AVERAGE(B2:B5) (RN-08)", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/receitas/media");

    const formulaBar = page.getByLabel("Barra de fórmulas");
    await formulaBar.fill("=AVERAGE(B2:B5)");
    await page.getByRole("button", { name: "Aplicar" }).click();

    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);
    await expect(page.getByText("Praticada", { exact: true })).toBeVisible();

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });

  test("receita travar-celula-cifrao exige cifrão ($) e aceita =B2*$D$2", async ({
    page,
  }) => {
    await page.goto("http://excel.localhost:3000/receitas/travar-celula-cifrao");

    const formulaBar = page.getByLabel("Barra de fórmulas");
    const applyButton = page.getByRole("button", { name: "Aplicar" });

    await formulaBar.fill("=B2*D2");
    await applyButton.click();
    await expect(page.getByRole("status")).toContainText(/cifrão|\$/i);

    await formulaBar.fill("=B2*$D$2");
    await applyButton.click();
    await expect(page.getByRole("status")).toContainText(/Desafio concluído/i);

    await expectNoHorizontalOverflow(page);
    await expectNoSeriousA11yViolations(page);
  });
});
