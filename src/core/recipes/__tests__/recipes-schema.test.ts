import { describe, expect, it } from "vitest";
import { playgroundConfigSchema, recipeSchema } from "@/core/recipes/schema";
import {
  getRecipeBySlug,
  getRecipesBySubdomain,
} from "@/core/recipes/registry";
import { validateRecipesCatalog } from "@/core/recipes/validator";
import { EXCEL_RECIPES, somaRecipe } from "@/modules/excel/recipes";

describe("schema e catálogo de receitas", () => {
  it("valida somaRecipe integralmente segundo o contrato", () => {
    const parsed = recipeSchema.safeParse(somaRecipe);
    expect(parsed.success).toBe(true);

    expect(somaRecipe.slug).toBe("soma");
    expect(somaRecipe.subdomain).toBe("excel");
    expect(somaRecipe.animation.steps.length).toBeGreaterThanOrEqual(2);
    expect(somaRecipe.commonErrors.length).toBeGreaterThanOrEqual(2);

    expect(somaRecipe.playground.type).toBe("spreadsheet");
    if (somaRecipe.playground.type === "spreadsheet") {
      const target = somaRecipe.playground.cells.find(
        (cell) => cell.address === somaRecipe.playground.targetCell,
      );
      expect(target).toBeDefined();
      expect(target?.editable).toBe(true);
      expect(target?.locked).toBe(false);
    }
  });

  it("aprova o catálogo EXCEL_RECIPES e rejeita slugs duplicados no mesmo subdomínio (RN-04)", () => {
    expect(() => validateRecipesCatalog(EXCEL_RECIPES)).not.toThrow();

    const duplicated = [somaRecipe, { ...somaRecipe, title: "Outra Soma" }];
    expect(() => validateRecipesCatalog(duplicated)).toThrow();

    const invalidCategory = [{ ...somaRecipe, categoryId: "categoria-inexistente" }];
    expect(() => validateRecipesCatalog(invalidCategory)).toThrow(
      /categoria-inexistente/i,
    );
  });

  it("rejeita endereço de célula inválido em animation.steps[].highlightedCells", () => {
    const invalidHighlight = {
      ...somaRecipe,
      animation: {
        ...somaRecipe.animation,
        steps: somaRecipe.animation.steps.map((step, index) =>
          index === 0 ? { ...step, highlightedCells: ["B0", "123"] } : step,
        ),
      },
    };

    expect(recipeSchema.safeParse(invalidHighlight).success).toBe(false);
  });

  it("rejeita slug com maiúsculas ou espaços", () => {
    const upper = { ...somaRecipe, slug: "Soma" };
    const spaced = { ...somaRecipe, slug: "soma simples" };

    expect(recipeSchema.safeParse(upper).success).toBe(false);
    expect(recipeSchema.safeParse(spaced).success).toBe(false);
  });

  it("rejeita animation.steps com menos de 2 passos", () => {
    const oneStep = {
      ...somaRecipe,
      animation: {
        ...somaRecipe.animation,
        steps: somaRecipe.animation.steps.slice(0, 1),
      },
    };

    expect(recipeSchema.safeParse(oneStep).success).toBe(false);
  });

  it("rejeita receita excel com menos de 2 commonErrors", () => {
    const fewErrors = {
      ...somaRecipe,
      commonErrors: somaRecipe.commonErrors.slice(0, 1),
    };

    expect(recipeSchema.safeParse(fewErrors).success).toBe(false);
  });

  it("rejeita playground com mais de 20 linhas", () => {
    if (somaRecipe.playground.type !== "spreadsheet") {
      throw new Error("Esperado playground spreadsheet em somaRecipe");
    }

    const tooManyRows = {
      ...somaRecipe,
      playground: {
        ...somaRecipe.playground,
        rows: 21,
      },
    };

    expect(recipeSchema.safeParse(tooManyRows).success).toBe(false);
  });

  it("rejeita targetCell bloqueada (locked: true) ou ausente de cells", () => {
    if (somaRecipe.playground.type !== "spreadsheet") {
      throw new Error("Esperado playground spreadsheet em somaRecipe");
    }

    const lockedTarget = {
      ...somaRecipe,
      playground: {
        ...somaRecipe.playground,
        cells: somaRecipe.playground.cells.map((cell) =>
          cell.address === somaRecipe.playground.targetCell
            ? { ...cell, locked: true }
            : cell,
        ),
      },
    };

    const missingTarget = {
      ...somaRecipe,
      playground: {
        ...somaRecipe.playground,
        targetCell: "Z99",
      },
    };

    expect(recipeSchema.safeParse(lockedTarget).success).toBe(false);
    expect(recipeSchema.safeParse(missingTarget).success).toBe(false);
  });

  it("aceita variantes futuras da união discriminada em playgroundConfigSchema", () => {
    expect(
      playgroundConfigSchema.safeParse({
        type: "document-sim",
        specVersion: 1,
      }).success,
    ).toBe(true);

    expect(
      playgroundConfigSchema.safeParse({
        type: "ds-visualizer",
        specVersion: 1,
      }).success,
    ).toBe(true);

    expect(
      playgroundConfigSchema.safeParse({
        type: "sql-sandbox",
        specVersion: 1,
      }).success,
    ).toBe(true);
  });

  it("busca receitas por subdomínio e por slug", () => {
    const excelRecipes = getRecipesBySubdomain("excel");
    expect(excelRecipes.length).toBeGreaterThanOrEqual(1);
    expect(excelRecipes.some((r) => r.slug === "soma")).toBe(true);

    const found = getRecipeBySlug("excel", "soma");
    expect(found).toBeDefined();
    expect(found?.slug).toBe("soma");

    expect(getRecipeBySlug("excel", "nao-existe")).toBeUndefined();
  });
});
