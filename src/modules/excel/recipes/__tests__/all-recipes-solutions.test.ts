import { describe, expect, it } from "vitest";
import { recipeSchema } from "@/core/recipes/schema";
import { evaluateSpreadsheet } from "@/modules/excel/engine";
import { EXCEL_RECIPES, travarCelulaCifraoRecipe } from "@/modules/excel/recipes";

describe("catálogo completo das 9 receitas da Sprint 2 (HT-09)", () => {
  it("contém exatamente as 9 receitas publicadas com slugs únicos e schema Zod válido", () => {
    expect(EXCEL_RECIPES).toHaveLength(9);
    const slugs = EXCEL_RECIPES.map((recipe) => recipe.slug);
    expect(new Set(slugs).size).toBe(9);

    for (const recipe of EXCEL_RECIPES) {
      const parsed = recipeSchema.safeParse(recipe);
      expect(
        parsed.success,
        `Schema Zod inválido para receita ${recipe.slug}`,
      ).toBe(true);
    }
  });

  it("todas as 9 receitas aprovam solution.ptBR e solution.enUS como COMPLETED, rejeitam hardcoding (RN-11) e executam em < 50 ms (RNF-01)", () => {
    for (const recipe of EXCEL_RECIPES) {
      expect(recipe.playground.type).toBe("spreadsheet");
      if (recipe.playground.type !== "spreadsheet") {
        continue;
      }

      const challenge = recipe.playground;
      const editable = challenge.cells
        .filter((cell) => cell.editable === true && !cell.locked)
        .map((cell) => cell.address);

      const ptStart = performance.now();
      const ptResult = evaluateSpreadsheet(
        { [challenge.targetCell]: challenge.solution.ptBR },
        editable,
        challenge,
      );
      const ptElapsed = performance.now() - ptStart;
      expect(
        ptResult.challengeStatus,
        `Receita ${recipe.slug} (PT-BR: ${challenge.solution.ptBR})`,
      ).toBe("COMPLETED");
      expect(ptElapsed, `Tempo PT-BR para ${recipe.slug}`).toBeLessThan(50);

      const enStart = performance.now();
      const enResult = evaluateSpreadsheet(
        { [challenge.targetCell]: challenge.solution.enUS },
        editable,
        challenge,
      );
      const enElapsed = performance.now() - enStart;
      expect(
        enResult.challengeStatus,
        `Receita ${recipe.slug} (EN: ${challenge.solution.enUS})`,
      ).toBe("COMPLETED");
      expect(enElapsed, `Tempo EN para ${recipe.slug}`).toBeLessThan(50);

      if (challenge.requireFormula) {
        const hardcodeStart = performance.now();
        const hardcodeResult = evaluateSpreadsheet(
          { [challenge.targetCell]: challenge.expectedValue },
          editable,
          challenge,
        );
        const hardcodeElapsed = performance.now() - hardcodeStart;
        expect(
          hardcodeResult.challengeStatus,
          `Anti-hardcoding na receita ${recipe.slug}`,
        ).toBe("HARDCODED_VALUE");
        expect(
          hardcodeElapsed,
          `Tempo anti-hardcoding para ${recipe.slug}`,
        ).toBeLessThan(50);
      }
    }
  });

  it("receita travar-celula-cifrao exige cifrão ($) e rejeita fórmula sem referência absoluta", () => {
    const challenge = travarCelulaCifraoRecipe.playground;
    if (challenge.type !== "spreadsheet") {
      throw new Error("Esperado playground spreadsheet");
    }

    const withoutDollar = evaluateSpreadsheet(
      { [challenge.targetCell]: "=B2*D2" },
      [challenge.targetCell],
      challenge,
    );
    expect(withoutDollar.challengeStatus).toBe("WRONG_RESULT");
    expect(withoutDollar.feedbackMessage).toMatch(/\$|cifrão|trave/i);

    const withDollar = evaluateSpreadsheet(
      { [challenge.targetCell]: "=B2*$D$2" },
      [challenge.targetCell],
      challenge,
    );
    expect(withDollar.challengeStatus).toBe("COMPLETED");
  });
});
