import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  markRecipeCompleted,
  toggleRecipeFavorite,
} from "@/core/storage/user-state";
import { getPublicSubdomainConfig } from "@/core/subdomains/public-registry";
import { ExcelCatalogView } from "@/modules/excel/components/excel-catalog-view";
import { EXCEL_RECIPES } from "@/modules/excel/recipes";

describe("ExcelCatalogView (HT-08)", () => {
  const excelConfig = getPublicSubdomainConfig("excel");

  beforeEach(() => {
    window.localStorage.clear();
  });

  it("exibe todas as 14 receitas, busca sem acento e limpa busca", async () => {
    const user = userEvent.setup();
    render(<ExcelCatalogView config={excelConfig} recipes={EXCEL_RECIPES} />);

    expect(screen.getByText("Mostrando 14 de 14 receitas")).toBeInTheDocument();

    const searchInput = screen.getByLabelText("O que você quer fazer no Excel?");
    await user.type(searchInput, "media");

    expect(screen.getByText("Mostrando 1 de 14 receitas")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Como calcular a média no Excel" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(screen.getByText("Mostrando 14 de 14 receitas")).toBeInTheDocument();
  });

  it("filtra por nível, favoritas e exibe estados vazios orientativos (UC2.1)", async () => {
    const user = userEvent.setup();
    render(<ExcelCatalogView config={excelConfig} recipes={EXCEL_RECIPES} />);

    const primeirosChip = screen.getByRole("button", {
      name: "Primeiros Passos",
    });
    await user.click(primeirosChip);
    expect(primeirosChip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Mostrando 4 de 14 receitas")).toBeInTheDocument();

    const favoritasChip = screen.getByRole("button", { name: "Favoritas" });
    await user.click(favoritasChip);
    expect(
      screen.getByText(/Você ainda não favoritou nenhuma receita/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Ver todas as receitas" }),
    );
    expect(screen.getByText("Mostrando 14 de 14 receitas")).toBeInTheDocument();

    const searchInput = screen.getByLabelText("O que você quer fazer no Excel?");
    await user.type(searchInput, "xyz123");
    expect(screen.getByText("Nenhuma receita encontrada")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "travar" }));
    expect(
      screen.getByRole("heading", {
        name: "Como travar célula com $ (referência absoluta)",
      }),
    ).toBeInTheDocument();
  });

  it("exibe badges de Praticada e Favorita lidas de LocalUserState", () => {
    toggleRecipeFavorite("excel:soma");
    markRecipeCompleted("excel:soma");

    render(<ExcelCatalogView config={excelConfig} recipes={EXCEL_RECIPES} />);

    expect(screen.getByText("Praticada")).toBeInTheDocument();
    expect(screen.getByText("Favorita")).toBeInTheDocument();
  });

  it("filtra por Intermediárias (5 de 14 receitas), busca por PROCV/VLOOKUP/juntar colunas e oculta badge de Sprint 3 (HT-10)", async () => {
    const user = userEvent.setup();
    render(<ExcelCatalogView config={excelConfig} recipes={EXCEL_RECIPES} />);

    expect(screen.queryByText("Chega na Sprint 3")).not.toBeInTheDocument();

    const intermediariasChip = screen.getByRole("button", {
      name: "Intermediárias",
    });
    await user.click(intermediariasChip);
    expect(intermediariasChip).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Mostrando 5 de 14 receitas")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todas" }));

    const searchInput = screen.getByLabelText("O que você quer fazer no Excel?");
    await user.type(searchInput, "PROCV");
    expect(screen.getByText("Mostrando 1 de 14 receitas")).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, "VLOOKUP");
    expect(screen.getByText("Mostrando 1 de 14 receitas")).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, "juntar colunas");
    expect(screen.getByText("Mostrando 1 de 14 receitas")).toBeInTheDocument();
  });
});
