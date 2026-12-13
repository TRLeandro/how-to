import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Produto", displayFormat: "text", locked: true },
  { address: "B1", raw: "Preço original", displayFormat: "text", locked: true },
  { address: "C1", raw: "Desconto", displayFormat: "text", locked: true },
  { address: "D1", raw: "Preço final", displayFormat: "text", locked: true },
  { address: "A2", raw: "Fone de ouvido", displayFormat: "text", locked: true },
  { address: "B2", raw: 200, displayFormat: "currency-brl", locked: true },
  { address: "C2", raw: 0.15, displayFormat: "percent", locked: true },
  { address: "A3", raw: "Mousepad", displayFormat: "text", locked: true },
  { address: "B3", raw: 80, displayFormat: "currency-brl", locked: true },
  { address: "C3", raw: 0.1, displayFormat: "percent", locked: true },
  { address: "D3", raw: 72, displayFormat: "currency-brl", locked: true },
];

export const calcularPorcentagemRecipe = {
  slug: "calcular-porcentagem",
  subdomain: "excel",
  title: "Como calcular porcentagem (acréscimo e desconto)",
  shortDescription:
    "Aplique descontos e aumentos percentuais de forma direta usando =B2*(1-C2) ou =B2*(1+C2).",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: {
    ptBR: "%",
    enUS: "%",
  },
  searchAliases: [
    "porcentagem",
    "percentual",
    "desconto",
    "acrescimo",
    "acréscimo",
    "aumento",
    "juros",
    "%",
    "percent",
  ],
  explanation: {
    whenToUse:
      "Para aplicar um desconto de 15% sobre um preço, você não precisa criar duas colunas separadas. Basta multiplicar o valor original por (1 - desconto): =B2*(1-C2). E quando quiser dar um acréscimo ou aumento, troque o sinal para mais: =B2*(1+C2).",
    syntax: {
      ptBR: "=B2*(1-C2)",
      enUS: "=B2*(1-C2)",
    },
    keyTakeaways: [
      "O número 1 dentro dos parênteses representa 100% do valor original.",
      "Para desconto, subtraia a taxa de 1: =B2*(1-C2). Para aumento, some a taxa a 1: =B2*(1+C2).",
      "Você também pode escrever de forma explícita: =B2-B2*C2 (preço original menos o valor do desconto).",
      "Para descobrir apenas quanto vale 15% de R$ 200,00 sem subtrair, basta usar =B2*C2.",
    ],
  },
  animation: {
    columns: ["A", "B", "C", "D"],
    rows: 3,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "D2", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "ler-preco-e-desconto",
        captionPtBR:
          "1. O Fone de ouvido custa R$ 200,00 (B2) e terá 15% de desconto (C2).",
        captionEnUS:
          "1. The Headphones cost R$ 200.00 (B2) and have a 15% discount (C2).",
        highlightedCells: ["B2", "C2"],
        activeTargetCell: "D2",
      },
      {
        id: "aplicar-fator-desconto",
        captionPtBR:
          "2. Em D2, digite =B2*(1-C2). Como 1 - 15% = 85%, o Excel calcula 85% do preço original.",
        captionEnUS:
          "2. In D2, type =B2*(1-C2). Since 1 - 15% = 85%, Excel computes 85% of the original price.",
        highlightedCells: ["B2", "C2"],
        activeTargetCell: "D2",
        formulaPreview: {
          ptBR: "=B2*(1-C2)",
          enUS: "=B2*(1-C2)",
        },
      },
      {
        id: "mostrar-preco-com-desconto",
        captionPtBR:
          "3. Pressione Enter: o desconto de R$ 30,00 é abatido e D2 exibe R$ 170,00.",
        captionEnUS:
          "3. Press Enter: the R$ 30.00 discount is subtracted and D2 shows R$ 170,00.",
        highlightedCells: ["B2", "C2"],
        activeTargetCell: "D2",
        formulaPreview: {
          ptBR: "=B2*(1-C2)",
          enUS: "=B2*(1-C2)",
        },
        resultPreview: "R$ 170,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Promoção da Loja: calcule na célula D2 o preço final do Fone de ouvido (B2) aplicando o desconto de 15% indicado em C2.",
    columns: ["A", "B", "C", "D"],
    rows: 3,
    cells: [
      ...BASE_CELLS,
      {
        address: "D2",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "D2",
    expectedValue: 170,
    numericTolerance: 0.01,
    requireFormula: true,
    hints: [
      "Você pode subtrair o desconto do valor original (=B2-B2*C2) ou multiplicar por (1-C2).",
      "Tente digitar =B2*(1-C2) na célula D2.",
    ],
    solution: {
      ptBR: "=B2*(1-C2)",
      enUS: "=B2*(1-C2)",
    },
    mobileQuickTokensPtBR: ["=", "B2", "*", "(", "1", "-", "C2", ")"],
    mobileQuickTokensEnUS: ["=", "B2", "*", "(", "1", "-", "C2", ")"],
  },
  commonErrors: [
    {
      code: "Escrever =B2-C2 direto",
      cause:
        "Subtrair 0,15 de 200 resulta em R$ 199,85 (tira 15 centavos, não 15% de R$ 200,00).",
      fix: "A porcentagem sempre precisa multiplicar o valor base: =B2-B2*C2 ou =B2*(1-C2).",
    },
    {
      code: "Esquecer os parênteses em 1-C2",
      cause:
        "Sem parênteses, =B2*1-C2 faz B2*1 primeiro e subtrai apenas 0,15 no final.",
      fix: "Envolva o fator entre parênteses: =B2*(1-C2).",
    },
  ],
  suggestedQuestions: [
    "Como fazer a fórmula para dar um aumento de 10% em vez de desconto?",
    "Por que =B2-C2 dá resultado errado para desconto em porcentagem?",
    "Como calcular quantos por cento um valor representa do total?",
  ],
} satisfies Recipe;
