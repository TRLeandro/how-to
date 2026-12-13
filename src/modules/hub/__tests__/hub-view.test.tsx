import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildSubdomainUrl } from "@/core/routing/urls";
import { ThemeProvider } from "@/core/theme/theme-provider";
import { HubView } from "@/modules/hub/hub-view";

function renderHubView() {
  return render(
    <ThemeProvider>
      <HubView />
    </ThemeProvider>,
  );
}

describe("HubView", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("renderiza os 3 cards de subdomínios com seus respectivos status", () => {
    renderHubView();

    const excelHeading = screen.getByRole("heading", { name: "How to Excel" });
    const wordHeading = screen.getByRole("heading", { name: "How to Word" });
    const dataHeading = screen.getByRole("heading", { name: "How to Data" });

    const excelCard = excelHeading.closest("article");
    const wordCard = wordHeading.closest("article");
    const dataCard = dataHeading.closest("article");

    expect(excelCard).not.toBeNull();
    expect(wordCard).not.toBeNull();
    expect(dataCard).not.toBeNull();

    expect(within(excelCard!).getByText("Ativo no MVP")).toBeInTheDocument();
    expect(within(wordCard!).getByText("Em breve")).toBeInTheDocument();
    expect(within(dataCard!).getByText("Em breve")).toBeInTheDocument();
  });

  it("gera hrefs absolutos via buildSubdomainUrl para os cards e ações principais", () => {
    renderHubView();

    const expectedHubUrl = buildSubdomainUrl("hub", "/");
    const expectedExcelUrl = buildSubdomainUrl("excel", "/");
    const expectedSomaUrl = buildSubdomainUrl("excel", "/receitas/soma");
    const expectedWordUrl = buildSubdomainUrl("word", "/");
    const expectedDataUrl = buildSubdomainUrl("data", "/");

    expect(screen.getByRole("link", { name: "How To" })).toHaveAttribute(
      "href",
      expectedHubUrl,
    );

    expect(
      screen.getByRole("link", { name: /Começar no How to Excel/i }),
    ).toHaveAttribute("href", expectedExcelUrl);

    expect(
      screen.getByRole("link", { name: /Explorar How to Excel/i }),
    ).toHaveAttribute("href", expectedExcelUrl);

    expect(
      screen.getByRole("link", { name: /Abrir receita piloto: SOMA/i }),
    ).toHaveAttribute("href", expectedSomaUrl);

    expect(
      screen.getByRole("link", { name: /Ver receita piloto: SOMA/i }),
    ).toHaveAttribute("href", expectedSomaUrl);

    const wordCard = screen
      .getByRole("heading", { name: "How to Word" })
      .closest("article");
    const dataCard = screen
      .getByRole("heading", { name: "How to Data" })
      .closest("article");

    expect(
      within(wordCard!).getByRole("link", { name: /Ver roteiro previsto/i }),
    ).toHaveAttribute("href", expectedWordUrl);

    expect(
      within(dataCard!).getByRole("link", { name: /Ver roteiro previsto/i }),
    ).toHaveAttribute("href", expectedDataUrl);
  });
});
