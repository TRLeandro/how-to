import { describe, expect, it } from "vitest";
import type { SpreadsheetCell, SpreadsheetChallenge } from "@/core/recipes/schema";
import { evaluateSpreadsheet } from "@/modules/excel/engine";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Item", displayFormat: "text", locked: true },
  { address: "B1", raw: "Valor", displayFormat: "number", locked: true },
  { address: "A2", raw: "Mercado", displayFormat: "text", locked: true },
  { address: "B2", raw: 480, displayFormat: "currency-brl", locked: true },
  { address: "A3", raw: "Energia elétrica", displayFormat: "text", locked: true },
  { address: "B3", raw: 195, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Internet", displayFormat: "text", locked: true },
  { address: "B4", raw: 110, displayFormat: "currency-brl", locked: true },
  { address: "A5", raw: "Transporte", displayFormat: "text", locked: true },
  { address: "B5", raw: 215, displayFormat: "currency-brl", locked: true },
  { address: "A6", raw: "Total", displayFormat: "text", locked: true },
  {
    address: "B6",
    raw: "",
    displayFormat: "currency-brl",
    locked: false,
    editable: true,
  },
];

function createChallenge(
  overrides: Partial<SpreadsheetChallenge> = {},
): SpreadsheetChallenge {
  return {
    type: "spreadsheet",
    prompt: "Calcule o resultado na célula B6.",
    columns: ["A", "B"],
    rows: 6,
    cells: BASE_CELLS,
    targetCell: "B6",
    expectedValue: 1000,
    numericTolerance: 0.01,
    requireFormula: true,
    hints: ["Comece com ="],
    solution: {
      ptBR: "=SOMA(B2:B5)",
      enUS: "=SUM(B2:B5)",
    },
    mobileQuickTokensPtBR: ["=", "SOMA(", "B2", ":", "B5", ")"],
    mobileQuickTokensEnUS: ["=", "SUM(", "B2", ":", "B5", ")"],
    ...overrides,
  };
}

function evalTarget(
  formulaOrValue: string | number,
  challengeOverrides: Partial<SpreadsheetChallenge> = {},
  extraGrid: Record<string, string | number> = {},
) {
  const challenge = createChallenge(challengeOverrides);
  const editable = challenge.cells
    .filter((cell) => cell.editable === true && !cell.locked)
    .map((cell) => cell.address);

  return evaluateSpreadsheet(
    {
      ...extraGrid,
      [challenge.targetCell]: formulaOrValue,
    },
    editable,
    challenge,
  );
}

describe("evaluateSpreadsheet — motor da mini-planilha (RN-08 a RN-12, RNF-01)", () => {
  describe("operações aritméticas, precedência, porcentagem, texto e comparações", () => {
    it("respeita precedência de multiplicação/divisão sobre soma/subtração e parênteses", () => {
      const mulFirst = evalTarget("=10+5*2", { expectedValue: 20 });
      expect(mulFirst.evaluatedCells.B6?.numericValue).toBe(20);
      expect(mulFirst.evaluatedCells.B6?.displayValue).toBe("20");
      expect(mulFirst.challengeStatus).toBe("COMPLETED");

      const parensFirst = evalTarget("=(10+5)*2", { expectedValue: 30 });
      expect(parensFirst.evaluatedCells.B6?.numericValue).toBe(30);
      expect(parensFirst.evaluatedCells.B6?.displayValue).toBe("30");

      const subAndDiv = evalTarget("=50-20/4-5", { expectedValue: 40 });
      expect(subAndDiv.evaluatedCells.B6?.numericValue).toBe(40);
      expect(subAndDiv.evaluatedCells.B6?.displayValue).toBe("40");

      const unaryNeg = evalTarget("=-5+15", { expectedValue: 10 });
      expect(unaryNeg.evaluatedCells.B6?.numericValue).toBe(10);
    });

    it("avalia operador de porcentagem (%)", () => {
      const percentMul = evalTarget("=200*10%", { expectedValue: 20 });
      expect(percentMul.evaluatedCells.B6?.numericValue).toBe(20);
      expect(percentMul.evaluatedCells.B6?.displayValue).toBe("20");
      expect(percentMul.challengeStatus).toBe("COMPLETED");

      const literalPercent = evalTarget("=50%", { expectedValue: 0.5 });
      expect(literalPercent.evaluatedCells.B6?.numericValue).toBe(0.5);
    });

    it("avalia concatenação com & combinando texto literal e referência de célula", () => {
      const result = evalTarget('="Total: "&B2', { expectedValue: "Total: 480" });
      expect(result.evaluatedCells.B6?.displayValue).toBe("Total: 480");
      expect(result.evaluatedCells.B6?.errorCode).toBeUndefined();
      expect(result.challengeStatus).toBe("COMPLETED");
    });

    it("avalia todos os operadores de comparação (=, <>, >, >=, <, <=)", () => {
      const truthyFormulas = [
        "=10=10",
        "=10<>5",
        "=10>5",
        "=10>=10",
        "=5<10",
        "=5<=5",
      ];
      for (const formula of truthyFormulas) {
        const res = evalTarget(formula);
        expect(["VERDADEIRO", "TRUE"]).toContain(res.evaluatedCells.B6?.displayValue);
        expect(res.evaluatedCells.B6?.errorCode).toBeUndefined();
      }

      const falsyFormulas = [
        "=10=5",
        "=10<>10",
        "=5>10",
        "=5>=10",
        "=10<5",
        "=10<=5",
      ];
      for (const formula of falsyFormulas) {
        const res = evalTarget(formula);
        expect(["FALSO", "FALSE"]).toContain(res.evaluatedCells.B6?.displayValue);
        expect(res.evaluatedCells.B6?.errorCode).toBeUndefined();
      }
    });
  });

  describe("vírgula decimal PT-BR vs separador de argumentos ; e , (RN-09)", () => {
    it("interpreta vírgula decimal PT-BR em literais numéricos isolados e expressões", () => {
      const decimalSum = evalTarget("=10,5+2,5", { expectedValue: 13 });
      expect(decimalSum.evaluatedCells.B6?.numericValue).toBe(13);
      expect(decimalSum.evaluatedCells.B6?.displayValue).toBe("13");
      expect(decimalSum.challengeStatus).toBe("COMPLETED");

      const decimalMul = evalTarget("=B2*1,15", { expectedValue: 552 });
      expect(decimalMul.evaluatedCells.B6?.numericValue).toBeCloseTo(552, 5);
      expect(decimalMul.challengeStatus).toBe("COMPLETED");
    });

    it("separa corretamente argumentos com ; mantendo vírgula decimal PT-BR nos números", () => {
      const ptBrDecimals = evalTarget("=SOMA(10,5;20,5)", { expectedValue: 31 });
      expect(ptBrDecimals.evaluatedCells.B6?.numericValue).toBe(31);
      expect(ptBrDecimals.evaluatedCells.B6?.displayValue).toBe("31");
      expect(ptBrDecimals.challengeStatus).toBe("COMPLETED");
    });

    it("aceita separador , no padrão EN sem colidir com números decimais", () => {
      const enSum = evalTarget("=SUM(10,20)", { expectedValue: 30 });
      expect(enSum.evaluatedCells.B6?.numericValue).toBe(30);
      expect(enSum.evaluatedCells.B6?.displayValue).toBe("30");
    });

    it("aceita tanto ; quanto , entre referências de célula e soma apenas as células citadas", () => {
      const semicolonRefs = evalTarget("=SOMA(B2;B5)", { expectedValue: 695 });
      expect(semicolonRefs.evaluatedCells.B6?.numericValue).toBe(695);

      const commaRefs = evalTarget("=SOMA(B2, B5)", { expectedValue: 695 });
      expect(commaRefs.evaluatedCells.B6?.numericValue).toBe(695);
    });

    it("aceita separador , em IF e VLOOKUP no padrão EN", () => {
      const numericCells: SpreadsheetCell[] = [
        { address: "A1", raw: "Produto", locked: true },
        { address: "B1", raw: "Preço", locked: true },
        { address: "A2", raw: 15, locked: true },
        { address: "B2", raw: 20, locked: true },
        { address: "A3", raw: "Mouse", locked: true },
        { address: "B3", raw: 89, locked: true },
        { address: "A4", raw: "Teclado", locked: true },
        { address: "B4", raw: 150, locked: true },
        { address: "A5", raw: "Monitor", locked: true },
        { address: "B5", raw: 900, locked: true },
        { address: "B6", raw: "", locked: false, editable: true },
      ];

      const ifResult = evalTarget("=IF(A2>10,1,0)", {
        cells: numericCells,
        expectedValue: 1,
      });
      expect(ifResult.evaluatedCells.B6?.numericValue).toBe(1);
      expect(ifResult.challengeStatus).toBe("COMPLETED");

      const vlookupResult = evalTarget('=VLOOKUP("Mouse",A2:B5,2,0)', {
        cells: numericCells,
        expectedValue: 89,
      });
      expect(vlookupResult.evaluatedCells.B6?.numericValue).toBe(89);
      expect(vlookupResult.challengeStatus).toBe("COMPLETED");
    });
  });

  describe("sintaxe dual PT-BR (com e sem acento) e EN (RN-08, RN-09)", () => {
    it("avalia SOMA / SUM", () => {
      for (const formula of ["=SOMA(B2:B5)", "=SUM(B2:B5)", "=soma(b2:b5)"]) {
        const res = evalTarget(formula, {
          expectedValue: 1000,
          acceptedFunctions: ["SUM"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(1000);
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });

    it("avalia MÉDIA / MEDIA / AVERAGE", () => {
      for (const formula of [
        "=MÉDIA(B2:B5)",
        "=MEDIA(B2:B5)",
        "=AVERAGE(B2:B5)",
      ]) {
        const res = evalTarget(formula, {
          expectedValue: 250,
          acceptedFunctions: ["AVERAGE"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(250);
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });

    it("avalia MÁXIMO / MAXIMO / MAX", () => {
      for (const formula of [
        "=MÁXIMO(B2:B5)",
        "=MAXIMO(B2:B5)",
        "=MAX(B2:B5)",
      ]) {
        const res = evalTarget(formula, {
          expectedValue: 480,
          acceptedFunctions: ["MAX"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(480);
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });

    it("avalia MÍNIMO / MINIMO / MIN", () => {
      for (const formula of [
        "=MÍNIMO(B2:B5)",
        "=MINIMO(B2:B5)",
        "=MIN(B2:B5)",
      ]) {
        const res = evalTarget(formula, {
          expectedValue: 110,
          acceptedFunctions: ["MIN"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(110);
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });

    it("avalia CONT.NÚM / CONT.NUM / COUNT contando apenas valores numéricos", () => {
      for (const formula of [
        "=CONT.NÚM(B2:B5)",
        "=CONT.NUM(B2:B5)",
        "=COUNT(B2:B5)",
        "=COUNT(A2:B5)",
      ]) {
        const res = evalTarget(formula, {
          expectedValue: 4,
          acceptedFunctions: ["COUNT"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(4);
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });

    it("avalia CONT.VALORES / COUNTA contando células não vazias", () => {
      const cellsWithEmpty: SpreadsheetCell[] = [
        ...BASE_CELLS.slice(0, -1),
        { address: "C2", raw: "Pago", locked: true },
        { address: "C3", raw: "", locked: true },
        { address: "C4", raw: 0, locked: true },
        { address: "C5", raw: "", locked: true },
        { address: "B6", raw: "", locked: false, editable: true },
      ];

      for (const formula of [
        "=CONT.VALORES(A2:A5)",
        "=COUNTA(A2:A5)",
      ]) {
        const res = evalTarget(formula, {
          columns: ["A", "B", "C"],
          cells: cellsWithEmpty,
          expectedValue: 4,
          acceptedFunctions: ["COUNTA"],
        });
        expect(res.evaluatedCells.B6?.numericValue).toBe(4);
        expect(res.challengeStatus).toBe("COMPLETED");
      }

      const partial = evalTarget("=CONT.VALORES(C2:C5)", {
        columns: ["A", "B", "C"],
        cells: cellsWithEmpty,
        expectedValue: 2,
      });
      expect(partial.evaluatedCells.B6?.numericValue).toBe(2);
    });

    it("avalia SE / IF incluindo literais booleanos VERDADEIRO/FALSO e TRUE/FALSE", () => {
      const ptTrue = evalTarget('=SE(B2>=100;"Caro";"Barato")', {
        expectedValue: "Caro",
        acceptedFunctions: ["IF"],
      });
      expect(ptTrue.evaluatedCells.B6?.displayValue).toBe("Caro");
      expect(ptTrue.challengeStatus).toBe("COMPLETED");

      const enTrue = evalTarget('=IF(B2>=100,"Caro","Barato")', {
        expectedValue: "Caro",
        acceptedFunctions: ["IF"],
      });
      expect(enTrue.evaluatedCells.B6?.displayValue).toBe("Caro");
      expect(enTrue.challengeStatus).toBe("COMPLETED");

      const boolPtTrue = evalTarget('=SE(VERDADEIRO;"Sim";"Não")', {
        expectedValue: "Sim",
      });
      expect(boolPtTrue.evaluatedCells.B6?.displayValue).toBe("Sim");

      const boolPtFalse = evalTarget('=SE(FALSO;"Sim";"Não")', {
        expectedValue: "Não",
      });
      expect(boolPtFalse.evaluatedCells.B6?.displayValue).toBe("Não");

      const boolEnTrue = evalTarget('=IF(TRUE,"Yes","No")', {
        expectedValue: "Yes",
      });
      expect(boolEnTrue.evaluatedCells.B6?.displayValue).toBe("Yes");

      const boolEnFalse = evalTarget('=IF(FALSE,"Yes","No")', {
        expectedValue: "No",
      });
      expect(boolEnFalse.evaluatedCells.B6?.displayValue).toBe("No");
    });

    it("avalia SOMASE / SUMIF com 3 argumentos e com 2 argumentos", () => {
      const threeArgs = evalTarget('=SOMASE(A2:A5;"Mercado";B2:B5)', {
        expectedValue: 480,
        acceptedFunctions: ["SUMIF"],
      });
      expect(threeArgs.evaluatedCells.B6?.numericValue).toBe(480);
      expect(threeArgs.challengeStatus).toBe("COMPLETED");

      const twoArgs = evalTarget('=SUMIF(B2:B5,">200")', {
        expectedValue: 695,
        acceptedFunctions: ["SUMIF"],
      });
      expect(twoArgs.evaluatedCells.B6?.numericValue).toBe(695);
      expect(twoArgs.challengeStatus).toBe("COMPLETED");
    });

    it("avalia CONT.SE / COUNTIF com critérios numéricos e textuais", () => {
      const pt = evalTarget('=CONT.SE(B2:B5;">150")', {
        expectedValue: 3,
        acceptedFunctions: ["COUNTIF"],
      });
      expect(pt.evaluatedCells.B6?.numericValue).toBe(3);
      expect(pt.challengeStatus).toBe("COMPLETED");

      const en = evalTarget('=COUNTIF(B2:B5,">=200")', {
        expectedValue: 2,
        acceptedFunctions: ["COUNTIF"],
      });
      expect(en.evaluatedCells.B6?.numericValue).toBe(2);
      expect(en.challengeStatus).toBe("COMPLETED");

      const textMatch = evalTarget('=CONT.SE(A2:A5;"Internet")', {
        expectedValue: 1,
      });
      expect(textMatch.evaluatedCells.B6?.numericValue).toBe(1);
    });

    it("avalia PROCV / VLOOKUP em correspondência exata e retorna #N/D quando não encontra", () => {
      const pt = evalTarget('=PROCV("Internet";A2:B5;2;FALSO)', {
        expectedValue: 110,
        acceptedFunctions: ["VLOOKUP"],
      });
      expect(pt.evaluatedCells.B6?.numericValue).toBe(110);
      expect(pt.challengeStatus).toBe("COMPLETED");

      const en = evalTarget('=VLOOKUP("Internet",A2:B5,2,0)', {
        expectedValue: 110,
        acceptedFunctions: ["VLOOKUP"],
      });
      expect(en.evaluatedCells.B6?.numericValue).toBe(110);
      expect(en.challengeStatus).toBe("COMPLETED");

      const notFound = evalTarget('=PROCV("Inexistente";A2:B5;2;FALSO)');
      expect(notFound.evaluatedCells.B6?.errorCode).toBe("#N/D");
      expect(notFound.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(notFound.challengeStatus).toBe("ERROR");
    });

    it("avalia PROCX / XLOOKUP com valor padrão e #N/D quando ausente sem padrão", () => {
      const ptFound = evalTarget('=PROCX("Internet";A2:A5;B2:B5;"Não encontrado")', {
        expectedValue: 110,
        acceptedFunctions: ["XLOOKUP"],
      });
      expect(ptFound.evaluatedCells.B6?.numericValue).toBe(110);
      expect(ptFound.challengeStatus).toBe("COMPLETED");

      const enFallback = evalTarget('=XLOOKUP("X",A2:A5,B2:B5,"Não encontrado")', {
        expectedValue: "Não encontrado",
        acceptedFunctions: ["XLOOKUP"],
      });
      expect(enFallback.evaluatedCells.B6?.displayValue).toBe("Não encontrado");
      expect(enFallback.challengeStatus).toBe("COMPLETED");

      const noFallback = evalTarget('=PROCX("X";A2:A5;B2:B5)');
      expect(noFallback.evaluatedCells.B6?.errorCode).toBe("#N/D");
      expect(noFallback.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(noFallback.challengeStatus).toBe("ERROR");
    });

    it("avalia CONCAT / CONCATENAR / CONCATENATE", () => {
      for (const formula of [
        '=CONCAT(A2;" - ";B2)',
        '=CONCATENAR(A2;" - ";B2)',
        '=CONCATENATE(A2," - ",B2)',
      ]) {
        const res = evalTarget(formula, {
          expectedValue: "Mercado - 480",
          acceptedFunctions: ["CONCAT"],
        });
        expect(res.evaluatedCells.B6?.displayValue).toBe("Mercado - 480");
        expect(res.challengeStatus).toBe("COMPLETED");
      }
    });
  });

  describe("referências absolutas/mistas e intervalo invertido", () => {
    it("resolve referências $B$2, $B3 e B$4 corretamente", () => {
      const res = evalTarget("=$B$2+$B3+B$4", { expectedValue: 785 });
      expect(res.evaluatedCells.B6?.numericValue).toBe(785);
      expect(res.challengeStatus).toBe("COMPLETED");
    });

    it("normaliza intervalo invertido (ex.: B5:B2 e $B$5:$B$2)", () => {
      const inverted = evalTarget("=SOMA(B5:B2)", { expectedValue: 1000 });
      expect(inverted.evaluatedCells.B6?.numericValue).toBe(1000);
      expect(inverted.challengeStatus).toBe("COMPLETED");

      const invertedAbs = evalTarget("=SOMA($B$5:$B$2)", { expectedValue: 1000 });
      expect(invertedAbs.evaluatedCells.B6?.numericValue).toBe(1000);
    });
  });

  describe("proteção de células bloqueadas (RN-10)", () => {
    it("ignora alterações enviadas para células fora de editableAddresses mantendo o valor original", () => {
      const challenge = createChallenge({ expectedValue: 1000 });

      const withArray = evaluateSpreadsheet(
        { B2: 9999, B6: "=SOMA(B2:B5)" },
        ["B6"],
        challenge,
      );
      expect(withArray.evaluatedCells.B2?.numericValue).toBe(480);
      expect(withArray.evaluatedCells.B6?.numericValue).toBe(1000);
      expect(withArray.challengeStatus).toBe("COMPLETED");

      const withSet = evaluateSpreadsheet(
        { B2: 9999, A2: "Hack", B6: "=SOMA(B2:B5)" },
        new Set(["B6"]),
        challenge,
      );
      expect(withSet.evaluatedCells.B2?.numericValue).toBe(480);
      expect(withSet.evaluatedCells.A2?.displayValue).toBe("Mercado");
      expect(withSet.evaluatedCells.B6?.numericValue).toBe(1000);
    });
  });

  describe("validação pedagógica do desafio: IDLE, anti-hardcoding (RN-11) e acceptedFunctions", () => {
    it("retorna IDLE quando a célula alvo está vazia", () => {
      const empty = evalTarget("");
      expect(empty.challengeStatus).toBe("IDLE");

      const whitespace = evalTarget("   ");
      expect(whitespace.challengeStatus).toBe("IDLE");
    });

    it("detecta hardcoding numérico ou textual quando requireFormula é true (RN-11)", () => {
      const numHardcode = evalTarget(1000, {
        requireFormula: true,
        expectedValue: 1000,
      });
      expect(numHardcode.challengeStatus).toBe("HARDCODED_VALUE");
      expect(numHardcode.feedbackMessage).toMatch(/fórmula|=/i);

      const strHardcode = evalTarget("1000", {
        requireFormula: true,
        expectedValue: 1000,
      });
      expect(strHardcode.challengeStatus).toBe("HARDCODED_VALUE");
      expect(strHardcode.feedbackMessage).toMatch(/fórmula|=/i);
    });

    it("aceita valor fixo quando requireFormula é false", () => {
      const allowed = evalTarget(1000, {
        requireFormula: false,
        expectedValue: 1000,
      });
      expect(allowed.challengeStatus).toBe("COMPLETED");
    });

    it("rejeita fórmula com soma manual quando acceptedFunctions exige SUM", () => {
      const manualSum = evalTarget("=B2+B3+B4+B5", {
        requireFormula: true,
        expectedValue: 1000,
        acceptedFunctions: ["SUM"],
      });
      expect(manualSum.evaluatedCells.B6?.numericValue).toBe(1000);
      expect(manualSum.challengeStatus).toBe("WRONG_RESULT");
      expect(manualSum.feedbackMessage).toMatch(/SOMA|SUM|função/i);
    });

    it("retorna WRONG_RESULT quando o resultado da fórmula diverge do esperado", () => {
      const wrong = evalTarget("=SOMA(B2:B4)", {
        expectedValue: 1000,
        acceptedFunctions: ["SUM"],
      });
      expect(wrong.evaluatedCells.B6?.numericValue).toBe(785);
      expect(wrong.challengeStatus).toBe("WRONG_RESULT");
      expect(wrong.feedbackMessage.length).toBeGreaterThan(0);
    });

    it("aplica numericTolerance ao comparar resultado decimal", () => {
      const withinTolerance = evalTarget("=250+0,005", {
        expectedValue: 250,
        numericTolerance: 0.01,
      });
      expect(withinTolerance.challengeStatus).toBe("COMPLETED");
    });
  });

  describe("diagnóstico pedagógico de erros (RN-12)", () => {
    it("retorna #NOME? e errorHintPtBR para função inexistente", () => {
      const res = evalTarget("=SOMAA(B2:B5)");
      expect(res.evaluatedCells.B6?.errorCode).toBe("#NOME?");
      expect(res.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(res.challengeStatus).toBe("ERROR");
    });

    it("retorna #NOME? e dica informando indisponibilidade no simulador para função Excel fora do MVP", () => {
      const res = evalTarget('=INDIRETO("B2")');
      expect(res.evaluatedCells.B6?.errorCode).toBe("#NOME?");
      expect(res.evaluatedCells.B6?.errorHintPtBR).toMatch(
        /simulador|disponível|suportada/i,
      );
      expect(res.challengeStatus).toBe("ERROR");
    });

    it("retorna #DIV/0! e errorHintPtBR na divisão por zero ou MÉDIA sem números", () => {
      const divZero = evalTarget("=10/0");
      expect(divZero.evaluatedCells.B6?.errorCode).toBe("#DIV/0!");
      expect(divZero.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(divZero.challengeStatus).toBe("ERROR");

      const emptyAverage = evalTarget("=MÉDIA(A2)");
      expect(emptyAverage.evaluatedCells.B6?.errorCode).toBe("#DIV/0!");
      expect(emptyAverage.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(emptyAverage.challengeStatus).toBe("ERROR");
    });

    it("detecta referência circular direta e via intervalo retornando #REF!", () => {
      const directSelf = evalTarget("=B6+1");
      expect(directSelf.evaluatedCells.B6?.errorCode).toBe("#REF!");
      expect(directSelf.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(directSelf.challengeStatus).toBe("ERROR");

      const rangeSelf = evalTarget("=SOMA(B2:B6)");
      expect(rangeSelf.evaluatedCells.B6?.errorCode).toBe("#REF!");
      expect(rangeSelf.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(rangeSelf.challengeStatus).toBe("ERROR");
    });

    it("detecta ciclos indiretos entre 2 e 3 células (A1->B1->A1 e A1->B1->C1->A1) retornando #REF!", () => {
      const twoCellChallenge = createChallenge({
        columns: ["A", "B"],
        rows: 1,
        cells: [
          { address: "A1", raw: "", locked: false, editable: true },
          { address: "B1", raw: "", locked: false, editable: true },
        ],
        targetCell: "A1",
        expectedValue: 1,
      });

      const cycleTwo = evaluateSpreadsheet(
        { A1: "=B1+1", B1: "=A1+1" },
        ["A1", "B1"],
        twoCellChallenge,
      );
      expect(cycleTwo.evaluatedCells.A1?.errorCode).toBe("#REF!");
      expect(cycleTwo.evaluatedCells.B1?.errorCode).toBe("#REF!");
      expect(cycleTwo.challengeStatus).toBe("ERROR");

      const threeCellChallenge = createChallenge({
        columns: ["A", "B", "C"],
        rows: 1,
        cells: [
          { address: "A1", raw: "", locked: false, editable: true },
          { address: "B1", raw: "", locked: false, editable: true },
          { address: "C1", raw: "", locked: false, editable: true },
        ],
        targetCell: "A1",
        expectedValue: 1,
      });

      const cycleThree = evaluateSpreadsheet(
        { A1: "=B1", B1: "=C1", C1: "=A1" },
        ["A1", "B1", "C1"],
        threeCellChallenge,
      );
      expect(cycleThree.evaluatedCells.A1?.errorCode).toBe("#REF!");
      expect(cycleThree.evaluatedCells.B1?.errorCode).toBe("#REF!");
      expect(cycleThree.evaluatedCells.C1?.errorCode).toBe("#REF!");
      expect(cycleThree.challengeStatus).toBe("ERROR");
    });

    it("retorna #VALOR! e errorHintPtBR em operação aritmética inválida com texto", () => {
      const res = evalTarget('="abc"+1');
      expect(res.evaluatedCells.B6?.errorCode).toBe("#VALOR!");
      expect(res.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(res.challengeStatus).toBe("ERROR");
    });

    it("diagnostica parênteses desbalanceados com errorCode, errorHintPtBR e challengeStatus ERROR", () => {
      const res = evalTarget("=SOMA(B2:B5");
      expect(res.evaluatedCells.B6?.errorCode).toBeTruthy();
      expect(res.evaluatedCells.B6?.errorHintPtBR).toMatch(/par[eê]ntese/i);
      expect(res.challengeStatus).toBe("ERROR");
    });

    it("trata casos de borda sintáticos e limites de segurança (#REF! / #VALOR!)", () => {
      const giantRange = evalTarget("=SOMA(A1:Z9999)");
      expect(giantRange.evaluatedCells.B6?.errorCode).toBe("#REF!");
      expect(giantRange.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(giantRange.challengeStatus).toBe("ERROR");

      const openQuotes = evalTarget('="abc');
      expect(openQuotes.evaluatedCells.B6?.errorCode).toBeTruthy();
      expect(openQuotes.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(openQuotes.challengeStatus).toBe("ERROR");

      const emptyParens = evalTarget("=()");
      expect(emptyParens.evaluatedCells.B6?.errorCode).toBeTruthy();
      expect(emptyParens.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(emptyParens.challengeStatus).toBe("ERROR");

      const trailingSep = evalTarget("=SOMA(B2;)");
      expect(trailingSep.evaluatedCells.B6?.errorCode).toBe("#VALOR!");
      expect(trailingSep.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(trailingSep.challengeStatus).toBe("ERROR");

      const oversizedFormula = evalTarget(`=${"1+".repeat(260)}1`);
      expect(oversizedFormula.evaluatedCells.B6?.errorCode).toBe("#VALOR!");
      expect(oversizedFormula.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(oversizedFormula.challengeStatus).toBe("ERROR");

      const deepNesting = evalTarget(
        `=${"(".repeat(35)}1${")".repeat(35)}`,
      );
      expect(deepNesting.evaluatedCells.B6?.errorCode).toBe("#VALOR!");
      expect(deepNesting.evaluatedCells.B6?.errorHintPtBR).toBeTruthy();
      expect(deepNesting.challengeStatus).toBe("ERROR");
    });
  });

  describe("casos de borda de avaliação: aspas escapadas, critério negativo, célula vazia e ponto flutuante", () => {
    it('suporta strings com ; , e aspas escapadas "" em =SE(A2="x;y";"a,b";"c""d")', () => {
      const matchCells: SpreadsheetCell[] = [
        ...BASE_CELLS.filter((cell) => cell.address !== "A2"),
        { address: "A2", raw: "x;y", locked: true },
      ];
      const trueBranch = evalTarget('=SE(A2="x;y";"a,b";"c""d")', {
        cells: matchCells,
        expectedValue: "a,b",
      });
      expect(trueBranch.evaluatedCells.B6?.displayValue).toBe("a,b");
      expect(trueBranch.challengeStatus).toBe("COMPLETED");

      const falseBranch = evalTarget('=SE(A2="x;y";"a,b";"c""d")', {
        expectedValue: 'c"d',
      });
      expect(falseBranch.evaluatedCells.B6?.displayValue).toBe('c"d');
      expect(falseBranch.challengeStatus).toBe("COMPLETED");
    });

    it('avalia critério negativo em =CONT.SE(B2:B5;">-10")', () => {
      const negativeCells: SpreadsheetCell[] = [
        { address: "B2", raw: -20, locked: true },
        { address: "B3", raw: -5, locked: true },
        { address: "B4", raw: 0, locked: true },
        { address: "B5", raw: 15, locked: true },
        { address: "B6", raw: "", locked: false, editable: true },
      ];

      const res = evalTarget('=CONT.SE(B2:B5;">-10")', {
        cells: negativeCells,
        expectedValue: 3,
      });
      expect(res.evaluatedCells.B6?.numericValue).toBe(3);
      expect(res.challengeStatus).toBe("COMPLETED");
    });

    it('compara célula vazia com "" (=C2="") e igualdade de ponto flutuante (=(0,1+0,2)=0,3)', () => {
      const cellsWithEmpty: SpreadsheetCell[] = [
        ...BASE_CELLS,
        { address: "C2", raw: "", locked: true },
      ];

      const emptyCmp = evalTarget('=C2=""', {
        columns: ["A", "B", "C"],
        cells: cellsWithEmpty,
      });
      expect(["VERDADEIRO", "TRUE"]).toContain(
        emptyCmp.evaluatedCells.B6?.displayValue,
      );
      expect(emptyCmp.evaluatedCells.B6?.errorCode).toBeUndefined();

      const floatCmp = evalTarget("=(0,1+0,2)=0,3");
      expect(["VERDADEIRO", "TRUE"]).toContain(
        floatCmp.evaluatedCells.B6?.displayValue,
      );
      expect(floatCmp.evaluatedCells.B6?.errorCode).toBeUndefined();
    });
  });

  describe("desempenho (RNF-01)", () => {
    it("avalia grade de 100 células (A1:J10) em no máximo 50 ms", () => {
      const columns = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
      const cells: SpreadsheetCell[] = [];
      for (let row = 1; row <= 10; row++) {
        for (const col of columns) {
          const address = `${col}${row}`;
          if (address === "J10") {
            cells.push({
              address,
              raw: "",
              locked: false,
              editable: true,
            });
          } else {
            cells.push({
              address,
              raw: row,
              locked: true,
            });
          }
        }
      }

      const challenge = createChallenge({
        columns,
        rows: 10,
        cells,
        targetCell: "J10",
        expectedValue: 495,
      });

      // Aquecimento para estabilizar JIT antes da medição determinística
      evaluateSpreadsheet({ J10: "=SOMA(A1:I10)" }, ["J10"], challenge);

      const start = performance.now();
      const result = evaluateSpreadsheet(
        { J10: "=SOMA(A1:I10)" },
        ["J10"],
        challenge,
      );
      const elapsedMs = performance.now() - start;

      expect(result.evaluatedCells.J10?.numericValue).toBe(495);
      expect(result.challengeStatus).toBe("COMPLETED");
      expect(elapsedMs).toBeLessThanOrEqual(50);
    });
  });
});
