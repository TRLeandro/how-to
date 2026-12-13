import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Material", displayFormat: "text", locked: true },
  { address: "B1", raw: "Quantidade", displayFormat: "text", locked: true },
  { address: "A2", raw: "Caderno", displayFormat: "text", locked: true },
  { address: "B2", raw: 3, displayFormat: "number", locked: true },
  { address: "A3", raw: "Caneta", displayFormat: "text", locked: true },
  { address: "B3", raw: 5, displayFormat: "number", locked: true },
  { address: "A4", raw: "Borracha", displayFormat: "text", locked: true },
  { address: "B4", raw: 2, displayFormat: "number", locked: true },
  { address: "A5", raw: "Total de itens", displayFormat: "text", locked: true },
];

export const celulasEIntervalosRecipe = {
  slug: "celulas-e-intervalos",
  subdomain: "excel",
  title: "Entendendo células e intervalos (A1:B5)",
  shortDescription:
    "Aprenda a ler endereços como B2 e usar dois-pontos (:) para selecionar um intervalo contínuo sem errar.",
  categoryId: "primeiros-passos",
  level: "PRIMEIROS_PASSOS",
  formulaName: {
    ptBR: "B2:B4",
    enUS: "B2:B4",
  },
  searchAliases: [
    "celula",
    "célula",
    "intervalo",
    "coluna",
    "linha",
    "endereco",
    "endereço",
    "A1:B5",
    "dois pontos",
    "primeiros passos",
  ],
  explanation: {
    whenToUse:
      "Toda planilha é formada por colunas (letras A, B, C...) e linhas (números 1, 2, 3...). O encontro de uma coluna com uma linha cria uma célula, como B2. Quando você quer juntar várias células vizinhas em uma fórmula, usa dois-pontos (:) para formar um intervalo, como B2:B4.",
    syntax: {
      ptBR: "=SOMA(B2:B4)",
      enUS: "=SUM(B2:B4)",
    },
    keyTakeaways: [
      "A letra sempre vem antes do número no endereço da célula (ex.: B2, nunca 2B).",
      "Os dois-pontos (:) significam 'até': B2:B4 inclui B2, B3 e B4.",
      "O ponto e vírgula (;) em PT-BR ou vírgula (,) em EN separa células soltas, sem pegar o que está no meio.",
      "Você pode selecionar intervalos em uma coluna (B2:B4) ou em várias colunas e linhas ao mesmo tempo (A1:B5).",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 5,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "B5", raw: "", displayFormat: "number", locked: true },
    ],
    steps: [
      {
        id: "identificar-celula",
        captionPtBR:
          "1. Cada quadradinho tem um endereço único: a célula B2 fica na coluna B, linha 2.",
        captionEnUS:
          "1. Every cell has a unique address: cell B2 sits at column B, row 2.",
        highlightedCells: ["B2"],
      },
      {
        id: "selecionar-intervalo",
        captionPtBR:
          "2. Ao escrever B2:B4, o Excel marca todo o bloco contínuo de B2 até B4.",
        captionEnUS:
          "2. When you write B2:B4, Excel selects the continuous range from B2 through B4.",
        highlightedCells: ["B2", "B3", "B4"],
        activeTargetCell: "B5",
        formulaPreview: {
          ptBR: "=SOMA(B2:B4",
          enUS: "=SUM(B2:B4",
        },
      },
      {
        id: "concluir-intervalo",
        captionPtBR:
          "3. Feche o parêntese e confirme: o intervalo B2:B4 resulta no total de 10 itens em B5.",
        captionEnUS:
          "3. Close the parenthesis and confirm: range B2:B4 evaluates to 10 items in B5.",
        highlightedCells: ["B2", "B3", "B4"],
        activeTargetCell: "B5",
        formulaPreview: {
          ptBR: "=SOMA(B2:B4)",
          enUS: "=SUM(B2:B4)",
        },
        resultPreview: "10",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Lista de Materiais: some o intervalo de quantidades (B2 até B4) na célula B5 usando uma fórmula com dois-pontos (:).",
    columns: ["A", "B"],
    rows: 5,
    cells: [
      ...BASE_CELLS,
      {
        address: "B5",
        raw: "",
        displayFormat: "number",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "B5",
    expectedValue: 10,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["SUM"],
    hints: [
      "Comece com =SOMA( em português ou =SUM( em inglês.",
      "Informe a primeira e a última célula separadas por dois-pontos: =SOMA(B2:B4).",
    ],
    solution: {
      ptBR: "=SOMA(B2:B4)",
      enUS: "=SUM(B2:B4)",
    },
    mobileQuickTokensPtBR: ["=", "SOMA(", "B2", ":", "B4", ")"],
    mobileQuickTokensEnUS: ["=", "SUM(", "B2", ":", "B4", ")"],
  },
  commonErrors: [
    {
      code: "Inverter letra e número (2B)",
      cause:
        "Digitar o número da linha antes da letra da coluna (como 2B) faz o Excel não reconhecer o endereço da célula.",
      fix: "Coloque sempre a letra da coluna primeiro e depois o número da linha: B2.",
    },
    {
      code: "Usar ; em vez de :",
      cause:
        "Escrever B2;B4 seleciona apenas duas células isoladas (B2 e B4) e deixa B3 fora da conta.",
      fix: "Use dois-pontos (:) para pegar todo o intervalo contínuo do início ao fim: B2:B4.",
    },
    {
      code: "#REF!",
      cause:
        "Ocorre quando você referencia uma célula inválida (como linha 0) ou faz a célula B5 somar a si mesma (=SOMA(B2:B5)).",
      fix: "Garanta que o intervalo termine em B4, antes da célula de resultado B5.",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre célula, linha e coluna?",
    "Posso selecionar um intervalo que pega duas colunas ao mesmo tempo, como A2:B4?",
    "Por que o intervalo B2:B5 dentro da célula B5 dá erro #REF!?",
  ],
} satisfies Recipe;
