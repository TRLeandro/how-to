import { describe, expect, it } from "vitest";
import type { Recipe } from "@/core/recipes/schema";
import { celulasEIntervalosRecipe } from "@/modules/excel/recipes/celulas-e-intervalos";
import { somaRecipe } from "@/modules/excel/recipes/soma";
import {
  filterExcelRecipes,
  normalizeSearchText,
} from "@/modules/excel/catalog/search";

function makeRecipeFixture(
  overrides: Partial<Recipe> &
    Pick<Recipe, "slug" | "title" | "categoryId" | "level" | "searchAliases">,
): Recipe {
  return {
    ...somaRecipe,
    ...overrides,
  };
}

const mediaRecipe = makeRecipeFixture({
  slug: "media",
  title: "Como calcular a média no Excel",
  shortDescription: "Calcule a média aritmética de um intervalo de valores.",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: { ptBR: "MÉDIA", enUS: "AVERAGE" },
  searchAliases: ["media", "média", "nota", "media aritmetica", "AVERAGE"],
});

const referenciaAbsolutaRecipe = makeRecipeFixture({
  slug: "referencia-absoluta",
  title: "Como travar célula com $ (referência absoluta)",
  shortDescription:
    "Fixe uma célula na fórmula usando $ para não perder a referência ao arrastar.",
  categoryId: "primeiros-passos",
  level: "PRIMEIROS_PASSOS",
  formulaName: { ptBR: "$", enUS: "$" },
  searchAliases: [
    "travar",
    "travar celula",
    "fixar",
    "cifrao",
    "referencia absoluta",
  ],
});

const procvRecipe = makeRecipeFixture({
  slug: "procv",
  title: "Como procurar valor em tabela com PROCV",
  shortDescription: "Busque preços ou informações em outra coluna da tabela.",
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: { ptBR: "PROCV", enUS: "VLOOKUP" },
  searchAliases: ["procurar valor", "buscar na tabela", "PROCV", "VLOOKUP"],
});

const FIXTURE_RECIPES: Recipe[] = [
  referenciaAbsolutaRecipe,
  somaRecipe,
  mediaRecipe,
  procvRecipe,
];

const CATEGORY_LABELS: Record<string, string> = {
  "primeiros-passos": "Primeiros Passos",
  "formulas-basicas": "Fórmulas Básicas",
  "formulas-intermediarias": "Fórmulas Intermediárias",
};

describe("normalizeSearchText e filterExcelRecipes (RN-05, UC2.1)", () => {
  describe("normalizeSearchText", () => {
    it("remove acentos, converte para minúsculas e colapsa espaços extras", () => {
      expect(normalizeSearchText("  MÉDIA  Ação ")).toBe("media acao");
      expect(normalizeSearchText("CONT.NÚM   (B2:B5)")).toBe("cont.num (b2:b5)");
      expect(normalizeSearchText("   ")).toBe("");
    });
  });

  describe("busca bilíngue, sem acento e por intenção (RN-05)", () => {
    it("retorna todo o catálogo quando query está vazia e filtro é ALL", () => {
      const result = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "",
        filter: "ALL",
        categoryLabels: CATEGORY_LABELS,
      });

      expect(result).toHaveLength(FIXTURE_RECIPES.length);
    });

    it('encontra receita de MÉDIA ao buscar "media" (sem acento) e "AVERAGE" (EN, case-insensitive)', () => {
      const byPtNoAccent = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "media",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byPtNoAccent.map((r) => r.slug)).toEqual(["media"]);

      const byEnUpper = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "AVERAGE",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byEnUpper.map((r) => r.slug)).toEqual(["media"]);
    });

    it('encontra receita de referência absoluta ($) ao buscar por intenção "travar"', () => {
      const result = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "travar",
        categoryLabels: CATEGORY_LABELS,
      });

      expect(result.map((r) => r.slug)).toEqual(["referencia-absoluta"]);
    });

    it('encontra receita SOMA ao buscar pelo nome em inglês "SUM"', () => {
      const result = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "SUM",
        categoryLabels: CATEGORY_LABELS,
      });

      expect(result.map((r) => r.slug)).toEqual(["soma"]);
    });

    it('suporta busca multi-palavra ("somar coluna") e correspondência em searchAliases e categoryLabel', () => {
      const multiWord = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "somar coluna",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(multiWord.map((r) => r.slug)).toEqual(["soma"]);

      const byAlias = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "buscar na tabela",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byAlias.map((r) => r.slug)).toEqual(["procv"]);

      const byCategoryLabel = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "formulas basicas",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byCategoryLabel.map((r) => r.slug)).toEqual(["soma", "media"]);
    });

    it('suporta busca com pontuação e símbolos ("A1:B5" e "=SOMA")', () => {
      const catalogWithRanges = [...FIXTURE_RECIPES, celulasEIntervalosRecipe];

      const byRangeToken = filterExcelRecipes(catalogWithRanges, {
        query: "A1:B5",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byRangeToken.map((r) => r.slug)).toEqual(["celulas-e-intervalos"]);

      const byFormulaPrefix = filterExcelRecipes(catalogWithRanges, {
        query: "=SOMA",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(byFormulaPrefix.map((r) => r.slug)).toEqual(["soma"]);
    });
  });

  describe("filtros de nível e favoritas (UC2.1)", () => {
    it('filtra por nível "PRIMEIROS_PASSOS" e "BASICO" combinados com query de busca', () => {
      const primeirosPassos = filterExcelRecipes(FIXTURE_RECIPES, {
        filter: "PRIMEIROS_PASSOS",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(primeirosPassos.map((r) => r.slug)).toEqual([
        "referencia-absoluta",
      ]);

      const primeirosComBusca = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "travar",
        filter: "PRIMEIROS_PASSOS",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(primeirosComBusca.map((r) => r.slug)).toEqual([
        "referencia-absoluta",
      ]);

      const basicoComBuscaSoma = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "SUM",
        filter: "BASICO",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(basicoComBuscaSoma.map((r) => r.slug)).toEqual(["soma"]);

      const basicoSemMatch = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "travar",
        filter: "BASICO",
        categoryLabels: CATEGORY_LABELS,
      });
      expect(basicoSemMatch).toEqual([]);
    });

    it('filtra por "FAVORITAS" usando favorites e retorna vazio quando não há favoritos', () => {
      const withFavorites = filterExcelRecipes(FIXTURE_RECIPES, {
        filter: "FAVORITAS",
        favorites: ["excel:soma"],
        categoryLabels: CATEGORY_LABELS,
      });
      expect(withFavorites.map((r) => r.slug)).toEqual(["soma"]);

      const withFavoritesAndQuery = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "media",
        filter: "FAVORITAS",
        favorites: ["excel:soma"],
        categoryLabels: CATEGORY_LABELS,
      });
      expect(withFavoritesAndQuery).toEqual([]);

      const noFavorites = filterExcelRecipes(FIXTURE_RECIPES, {
        filter: "FAVORITAS",
        favorites: [],
        categoryLabels: CATEGORY_LABELS,
      });
      expect(noFavorites).toEqual([]);
    });

    it('retorna array vazio [] para termo sem correspondência ("xyz123")', () => {
      const noMatch = filterExcelRecipes(FIXTURE_RECIPES, {
        query: "xyz123",
        categoryLabels: CATEGORY_LABELS,
      });

      expect(noMatch).toEqual([]);
    });
  });
});
