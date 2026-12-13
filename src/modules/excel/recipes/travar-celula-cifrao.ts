import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Produto", displayFormat: "text", locked: true },
  { address: "B1", raw: "Preço atual", displayFormat: "text", locked: true },
  { address: "C1", raw: "Novo preço", displayFormat: "text", locked: true },
  { address: "D1", raw: "Fator reajuste", displayFormat: "text", locked: true },
  { address: "A2", raw: "Arroz", displayFormat: "text", locked: true },
  { address: "B2", raw: 20, displayFormat: "currency-brl", locked: true },
  { address: "D2", raw: 1.1, displayFormat: "number", locked: true },
  { address: "A3", raw: "Feijão", displayFormat: "text", locked: true },
  { address: "B3", raw: 10, displayFormat: "currency-brl", locked: true },
  { address: "C3", raw: 11, displayFormat: "currency-brl", locked: true },
  { address: "D3", raw: "", displayFormat: "text", locked: true },
  { address: "A4", raw: "Café", displayFormat: "text", locked: true },
  { address: "B4", raw: 15, displayFormat: "currency-brl", locked: true },
  { address: "C4", raw: 16.5, displayFormat: "currency-brl", locked: true },
  { address: "D4", raw: "", displayFormat: "text", locked: true },
];

export const travarCelulaCifraoRecipe = {
  slug: "travar-celula-cifrao",
  subdomain: "excel",
  title: "Como travar célula com $ (referência absoluta)",
  shortDescription:
    "Fixe uma célula única (como taxa ou desconto) usando $D$2 para copiar fórmulas sem perder a referência.",
  categoryId: "primeiros-passos",
  level: "PRIMEIROS_PASSOS",
  formulaName: {
    ptBR: "$D$2",
    enUS: "$D$2",
  },
  searchAliases: [
    "travar",
    "travar celula",
    "travar célula",
    "fixar",
    "cifrao",
    "cifrão",
    "referencia absoluta",
    "referência absoluta",
    "$",
    "F4",
  ],
  explanation: {
    whenToUse:
      "Quando você arrasta uma fórmula para baixo, o Excel muda todas as referências linha por linha. Se toda a tabela precisa multiplicar por uma única célula fixa (como um fator de reajuste ou dólar em D2), use o cifrão ($) para travar a célula: $D$2.",
    syntax: {
      ptBR: "=B2*$D$2",
      enUS: "=B2*$D$2",
    },
    keyTakeaways: [
      "O cifrão antes da letra ($D) trava a coluna D; o cifrão antes do número ($2) trava a linha 2.",
      "Em =B2*$D$2, B2 fica livre para virar B3 e B4 ao copiar, enquanto $D$2 permanece travada.",
      "No Excel do computador, você pode clicar em D2 dentro da barra de fórmulas e apertar a tecla F4 para colocar os dois $ de uma vez.",
      "Sem o $, a linha de baixo apontaria para D3 (que está vazia) e zeraria os demais preços.",
    ],
  },
  animation: {
    columns: ["A", "B", "C", "D"],
    rows: 4,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "C2", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "identificar-celula-fixa",
        captionPtBR:
          "1. O fator de reajuste (1,1) está guardado apenas na célula D2. Todos os produtos vão usá-lo.",
        captionEnUS:
          "1. The adjustment factor (1.1) lives in a single cell, D2. Every product needs to reference it.",
        highlightedCells: ["D2"],
        activeTargetCell: "C2",
      },
      {
        id: "escrever-com-cifrao",
        captionPtBR:
          "2. Em C2, escreva =B2*$D$2. O cifrão ($) trava D2 para não descer para D3 quando você copiar a fórmula.",
        captionEnUS:
          "2. In C2, type =B2*$D$2. The dollar signs ($) lock D2 so it stays fixed when copied down.",
        highlightedCells: ["B2", "D2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: "=B2*$D$2",
          enUS: "=B2*$D$2",
        },
      },
      {
        id: "resultado-travado",
        captionPtBR:
          "3. Ao confirmar, C2 calcula R$ 22,00 e a fórmula está pronta para ser copiada para Feijão e Café.",
        captionEnUS:
          "3. After pressing Enter, C2 computes R$ 22,00 and the formula is ready to copy down safely.",
        highlightedCells: ["B2", "D2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: "=B2*$D$2",
          enUS: "=B2*$D$2",
        },
        resultPreview: "R$ 22,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Reajuste de Preços: calcule em C2 o novo preço do Arroz (B2) multiplicado pelo fator fixo em D2, travando D2 com $ ($D$2).",
    columns: ["A", "B", "C", "D"],
    rows: 4,
    cells: [
      ...BASE_CELLS,
      {
        address: "C2",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "C2",
    expectedValue: 22,
    numericTolerance: 0.01,
    requireFormula: true,
    requireAbsoluteReference: true,
    hints: [
      "Multiplique B2 pela célula D2 usando o sinal *.",
      "Lembre-se de colocar o cifrão ($) para travar a célula D2: =B2*$D$2.",
    ],
    solution: {
      ptBR: "=B2*$D$2",
      enUS: "=B2*$D$2",
    },
    mobileQuickTokensPtBR: ["=", "B2", "*", "$", "D2", "$D$2"],
    mobileQuickTokensEnUS: ["=", "B2", "*", "$", "D2", "$D$2"],
  },
  commonErrors: [
    {
      code: "Esquecer o $ ao copiar",
      cause:
        "Digitar =B2*D2 até funciona na primeira linha, mas ao arrastar para baixo vira =B3*D3 (célula vazia) e dá R$ 0,00.",
      fix: "Trave a célula fixa colocando cifrão antes da coluna e da linha: $D$2.",
    },
    {
      code: "Travar as duas células ($B$2*$D$2)",
      cause:
        "Se você colocar $ também em B2, ao copiar para baixo todas as linhas vão repetir o preço do Arroz.",
      fix: "Deixe B2 sem cifrão para que ela acompanhe cada produto (=B2*$D$2).",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre $D$2, $D2 e D$2?",
    "Qual atalho do teclado coloca o cifrão ($) automaticamente no Excel?",
    "Por que deu zero na segunda linha quando eu arrastei a fórmula?",
  ],
} satisfies Recipe;
