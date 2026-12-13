import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Item", displayFormat: "text", locked: true },
  { address: "B1", raw: "Qtd", displayFormat: "text", locked: true },
  { address: "C1", raw: "Unitário", displayFormat: "text", locked: true },
  { address: "D1", raw: "Subtotal", displayFormat: "text", locked: true },
  { address: "A2", raw: "Caderno", displayFormat: "text", locked: true },
  { address: "B2", raw: 2, displayFormat: "number", locked: true },
  { address: "C2", raw: 15, displayFormat: "currency-brl", locked: true },
  { address: "D2", raw: 30, displayFormat: "currency-brl", locked: true },
  { address: "A3", raw: "Lápis", displayFormat: "text", locked: true },
  { address: "B3", raw: 4, displayFormat: "number", locked: true },
  { address: "C3", raw: 3, displayFormat: "currency-brl", locked: true },
  { address: "D3", raw: 12, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Mochila", displayFormat: "text", locked: true },
  { address: "B4", raw: 1, displayFormat: "number", locked: true },
  { address: "C4", raw: 120, displayFormat: "currency-brl", locked: true },
];

export const alcaPreenchimentoEAtalhosRecipe = {
  slug: "alca-preenchimento-e-atalhos",
  subdomain: "excel",
  title: "Alça de preenchimento e atalhos essenciais",
  shortDescription:
    "Entenda como o Excel replica fórmulas linha a linha ao arrastar o quadradinho do canto da célula.",
  categoryId: "primeiros-passos",
  level: "PRIMEIROS_PASSOS",
  formulaName: {
    ptBR: "Alça + Atalhos",
    enUS: "Fill Handle",
  },
  searchAliases: [
    "alca",
    "alça",
    "preenchimento",
    "arrastar",
    "copiar formula",
    "atalhos",
    "ctrl c",
    "ctrl v",
    "replicar",
    "fill handle",
  ],
  explanation: {
    whenToUse:
      "Você não precisa redigitar a mesma fórmula em 50 linhas diferentes. Fazendo a conta certa na primeira linha (por exemplo, =B2*C2) e arrastando a alça de preenchimento — o quadradinho verde no canto inferior direito da célula — o Excel ajusta os números das linhas automaticamente.",
    syntax: {
      ptBR: "=B4*C4",
      enUS: "=B4*C4",
    },
    keyTakeaways: [
      "Quando você arrasta =B2*C2 para a linha 3, ela vira =B3*C3; na linha 4, vira =B4*C4 (referência relativa).",
      "Dica rápida: dar um duplo clique no quadradinho do canto preenche toda a coluna até a última linha vizinha.",
      "Atalhos úteis: Ctrl+C copia, Ctrl+V cola, Ctrl+Z desfaz e Enter confirma a fórmula.",
      "Se alguma célula da fórmula não puder mudar de linha ao arrastar, trave-a com $ antes de preencher.",
    ],
  },
  animation: {
    columns: ["A", "B", "C", "D"],
    rows: 4,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "D4", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "formula-linha-2",
        captionPtBR:
          "1. Na linha 2, a célula D2 calcula Caderno multiplicando B2*C2 (2 × R$ 15,00 = R$ 30,00).",
        captionEnUS:
          "1. On row 2, cell D2 computes Caderno by multiplying B2*C2 (2 × R$ 15,00 = R$ 30,00).",
        highlightedCells: ["B2", "C2", "D2"],
      },
      {
        id: "replicar-para-linha-4",
        captionPtBR:
          "2. Ao arrastar a alça de preenchimento até a linha 4, a fórmula se adapta automaticamente para =B4*C4.",
        captionEnUS:
          "2. Dragging the fill handle down to row 4 automatically adapts the formula to =B4*C4.",
        highlightedCells: ["B4", "C4"],
        activeTargetCell: "D4",
        formulaPreview: {
          ptBR: "=B4*C4",
          enUS: "=B4*C4",
        },
      },
      {
        id: "subtotal-calculado",
        captionPtBR:
          "3. A célula D4 calcula 1 × R$ 120,00 e exibe R$ 120,00 sem precisar redigitar do zero.",
        captionEnUS:
          "3. Cell D4 evaluates 1 × R$ 120,00 and displays R$ 120,00 without manual repetition.",
        highlightedCells: ["B4", "C4"],
        activeTargetCell: "D4",
        formulaPreview: {
          ptBR: "=B4*C4",
          enUS: "=B4*C4",
        },
        resultPreview: "R$ 120,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Pedido de Material: as linhas 2 e 3 já multiplicaram Qtd × Unitário. Complete a célula D4 replicando a lógica para a linha 4 (=B4*C4).",
    columns: ["A", "B", "C", "D"],
    rows: 4,
    cells: [
      ...BASE_CELLS,
      {
        address: "D4",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "D4",
    expectedValue: 120,
    numericTolerance: 0.01,
    requireFormula: true,
    hints: [
      "Na linha 2 a fórmula era =B2*C2 e na linha 3 era =B3*C3.",
      "Para a linha 4 (Mochila), multiplique a quantidade B4 pelo valor unitário C4: =B4*C4.",
    ],
    solution: {
      ptBR: "=B4*C4",
      enUS: "=B4*C4",
    },
    mobileQuickTokensPtBR: ["=", "B4", "*", "C4"],
    mobileQuickTokensEnUS: ["=", "B4", "*", "C4"],
  },
  commonErrors: [
    {
      code: "Copiar o número em vez da fórmula",
      cause:
        "Arrastar uma célula que contém apenas o número 30 repetirá 30 em todas as linhas em vez de calcular cada item.",
      fix: "Certifique-se de que a primeira célula começa com = (ex.: =B2*C2) antes de puxar a alça.",
    },
    {
      code: "Puxar pela borda em vez do canto",
      cause:
        "Clicar no meio da borda da célula move o conteúdo de lugar em vez de copiar a fórmula.",
      fix: "Passe o mouse exatamente sobre o quadradinho no canto inferior direito até o cursor virar uma cruz fina (+).",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre arrastar uma fórmula e arrastar uma sequência de números (1, 2, 3)?",
    "Como fazer o duplo clique na alça de preenchimento funcionar em colunas grandes?",
    "Quais são os 5 atalhos mais úteis para ganhar tempo no Excel?",
  ],
} satisfies Recipe;
