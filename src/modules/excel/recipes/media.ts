import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Disciplina", displayFormat: "text", locked: true },
  { address: "B1", raw: "Nota", displayFormat: "text", locked: true },
  { address: "A2", raw: "Matemática", displayFormat: "text", locked: true },
  { address: "B2", raw: 8, displayFormat: "number", locked: true },
  { address: "A3", raw: "Português", displayFormat: "text", locked: true },
  { address: "B3", raw: 7, displayFormat: "number", locked: true },
  { address: "A4", raw: "História", displayFormat: "text", locked: true },
  { address: "B4", raw: 9, displayFormat: "number", locked: true },
  { address: "A5", raw: "Ciências", displayFormat: "text", locked: true },
  { address: "B5", raw: 8, displayFormat: "number", locked: true },
  { address: "A6", raw: "Média final", displayFormat: "text", locked: true },
];

export const mediaRecipe = {
  slug: "media",
  subdomain: "excel",
  title: "Como calcular a média no Excel",
  shortDescription:
    "Calcule a média aritmética de notas, vendas ou gastos em um intervalo usando =MÉDIA(B2:B5).",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: {
    ptBR: "MÉDIA",
    enUS: "AVERAGE",
  },
  searchAliases: [
    "media",
    "média",
    "nota",
    "notas",
    "media aritmetica",
    "média aritmética",
    "average",
    "AVERAGE",
    "MÉDIA",
  ],
  explanation: {
    whenToUse:
      "Use a função MÉDIA quando quiser descobrir o valor médio de um conjunto de números — como a média escolar de 4 provas ou a média mensal de faturamento. O Excel soma todos os valores numéricos do intervalo e divide pela quantidade de números automaticamente.",
    syntax: {
      ptBR: "=MÉDIA(B2:B5)",
      enUS: "=AVERAGE(B2:B5)",
    },
    keyTakeaways: [
      "Em português, a função tem acento agudo: =MÉDIA(B2:B5) (em inglês é =AVERAGE(B2:B5)).",
      "Células vazias ou com texto dentro do intervalo são ignoradas na divisão, mas células com número 0 entram na média.",
      "Não é preciso somar tudo e dividir na mão: a função MÉDIA já faz as duas etapas juntas.",
      "Se alguma nota mudar depois, a média final se atualiza sozinha.",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 6,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "B6", raw: "", displayFormat: "number", locked: true },
    ],
    steps: [
      {
        id: "escolher-celula-media",
        captionPtBR:
          "1. Selecione a célula B6, onde você quer exibir a média das quatro notas.",
        captionEnUS:
          "1. Select cell B6, where you want the average of the four grades to appear.",
        highlightedCells: [],
        activeTargetCell: "B6",
      },
      {
        id: "abrir-media",
        captionPtBR:
          "2. Digite =MÉDIA( (ou =AVERAGE( no Excel em inglês) para iniciar o cálculo.",
        captionEnUS:
          "2. Type =AVERAGE( (or =MÉDIA( in Portuguese Excel) to begin the calculation.",
        highlightedCells: [],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=MÉDIA(",
          enUS: "=AVERAGE(",
        },
      },
      {
        id: "selecionar-notas",
        captionPtBR:
          "3. Indique o intervalo B2:B5 com todas as notas do boletim.",
        captionEnUS:
          "3. Enter the range B2:B5 covering all grades in the sheet.",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=MÉDIA(B2:B5",
          enUS: "=AVERAGE(B2:B5",
        },
      },
      {
        id: "confirmar-media",
        captionPtBR:
          "4. Feche o parêntese ) e aperte Enter. A soma 32 dividida por 4 notas resulta em 8.",
        captionEnUS:
          "4. Close the parenthesis ) and press Enter. Sum 32 divided by 4 grades equals 8.",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=MÉDIA(B2:B5)",
          enUS: "=AVERAGE(B2:B5)",
        },
        resultPreview: "8",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Boletim Escolar: calcule a média das notas de B2 até B5 na célula B6 usando a função MÉDIA (ou AVERAGE em inglês).",
    columns: ["A", "B"],
    rows: 6,
    cells: [
      ...BASE_CELLS,
      {
        address: "B6",
        raw: "",
        displayFormat: "number",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "B6",
    expectedValue: 8,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["AVERAGE"],
    hints: [
      "Comece com =MÉDIA( em português ou =AVERAGE( em inglês.",
      "Informe o intervalo das quatro notas entre parênteses: =MÉDIA(B2:B5).",
    ],
    solution: {
      ptBR: "=MÉDIA(B2:B5)",
      enUS: "=AVERAGE(B2:B5)",
    },
    mobileQuickTokensPtBR: ["=", "MÉDIA(", "B2", ":", "B5", ")"],
    mobileQuickTokensEnUS: ["=", "AVERAGE(", "B2", ":", "B5", ")"],
  },
  commonErrors: [
    {
      code: "#NOME?",
      cause:
        "No Excel desktop em português, esquecer o acento em =MEDIA(B2:B5) ou escrever =AVERAGE pode gerar #NOME?.",
      fix: "No Excel em PT-BR digite =MÉDIA(B2:B5) com acento agudo no E (no simulador aceitamos com ou sem acento).",
    },
    {
      code: "#DIV/0!",
      cause:
        "Acontece quando todas as células do intervalo estão vazias ou contêm apenas texto, não havendo nenhum número para dividir.",
      fix: "Verifique se o intervalo selecionado aponta para a coluna de números (B2:B5) e não para a coluna de textos (A2:A5).",
    },
  ],
  suggestedQuestions: [
    "A função MÉDIA conta células vazias na divisão?",
    "Qual a diferença entre célula vazia e célula com número 0 na MÉDIA?",
    "Como calcular a média apenas de algumas células específicas separadas?",
  ],
} satisfies Recipe;
