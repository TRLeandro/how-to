import { describe, expect, it } from "vitest";
import { recipeSchema } from "@/core/recipes/schema";
import { evaluateSpreadsheet } from "@/modules/excel/engine";
import {
  EXCEL_RECIPES,
  concatJuntarTextosRecipe,
  procvProcxRecipe,
  travarCelulaCifraoRecipe,
} from "@/modules/excel/recipes";

describe("catálogo completo das 14 receitas (HT-09 e HT-10)", () => {
  it("contém exatamente as 14 receitas publicadas com slugs únicos e schema Zod válido", () => {
    expect(EXCEL_RECIPES).toHaveLength(14);
    const slugs = EXCEL_RECIPES.map((recipe) => recipe.slug);
    expect(new Set(slugs).size).toBe(14);

    const intermediateSlugs = [
      "se-condicional",
      "somase",
      "cont-se",
      "procv-procx",
      "concat-juntar-textos",
    ];
    for (const slug of intermediateSlugs) {
      const found = EXCEL_RECIPES.find((recipe) => recipe.slug === slug);
      expect(found, `Receita intermediária ${slug} ausente`).toBeDefined();
      expect(found?.level).toBe("INTERMEDIARIO");
      expect(found?.categoryId).toBe("formulas-intermediarias");
    }

    for (const recipe of EXCEL_RECIPES) {
      const parsed = recipeSchema.safeParse(recipe);
      expect(
        parsed.success,
        `Schema Zod inválido para receita ${recipe.slug}`,
      ).toBe(true);
    }
  });

  it("todas as 14 receitas aprovam solution.ptBR e solution.enUS como COMPLETED, rejeitam hardcoding (RN-11) e executam em < 50 ms (RNF-01)", () => {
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

  it("receita procv-procx aceita tanto PROCV/VLOOKUP quanto PROCX/XLOOKUP no desafio", () => {
    const challenge = procvProcxRecipe.playground;
    if (challenge.type !== "spreadsheet") {
      throw new Error("Esperado playground spreadsheet");
    }

    const withProcv = evaluateSpreadsheet(
      { [challenge.targetCell]: challenge.solution.ptBR },
      [challenge.targetCell],
      challenge,
    );
    expect(withProcv.challengeStatus).toBe("COMPLETED");

    const withProcx = evaluateSpreadsheet(
      { [challenge.targetCell]: "=PROCX(E2;A2:A5;C2:C5)" },
      [challenge.targetCell],
      challenge,
    );
    expect(withProcx.challengeStatus).toBe("COMPLETED");

    const withXlookup = evaluateSpreadsheet(
      { [challenge.targetCell]: "=XLOOKUP(E2,A2:A5,C2:C5)" },
      [challenge.targetCell],
      challenge,
    );
    expect(withXlookup.challengeStatus).toBe("COMPLETED");
  });

  it("receita concat-juntar-textos aceita tanto CONCAT quanto & e rejeita texto literal sem referência", () => {
    const challenge = concatJuntarTextosRecipe.playground;
    if (challenge.type !== "spreadsheet") {
      throw new Error("Esperado playground spreadsheet");
    }

    const withConcat = evaluateSpreadsheet(
      { [challenge.targetCell]: challenge.solution.ptBR },
      [challenge.targetCell],
      challenge,
    );
    expect(withConcat.challengeStatus).toBe("COMPLETED");

    const withAmpersand = evaluateSpreadsheet(
      { [challenge.targetCell]: '=A2&" "&B2' },
      [challenge.targetCell],
      challenge,
    );
    expect(withAmpersand.challengeStatus).toBe("COMPLETED");

    const withLiteralFormula = evaluateSpreadsheet(
      { [challenge.targetCell]: `="${String(challenge.expectedValue)}"` },
      [challenge.targetCell],
      challenge,
    );
    expect(withLiteralFormula.challengeStatus).toBe("WRONG_RESULT");

    const withHardcode = evaluateSpreadsheet(
      { [challenge.targetCell]: challenge.expectedValue },
      [challenge.targetCell],
      challenge,
    );
    expect(withHardcode.challengeStatus).toBe("HARDCODED_VALUE");
  });
});
