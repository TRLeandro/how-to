import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Categoria", displayFormat: "text", locked: true },
  { address: "B1", raw: "Valor (R$)", displayFormat: "text", locked: true },
  { address: "A2", raw: "Mercado", displayFormat: "text", locked: true },
  { address: "B2", raw: 240, displayFormat: "currency-brl", locked: true },
  { address: "A3", raw: "Transporte", displayFormat: "text", locked: true },
  { address: "B3", raw: 90, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Mercado", displayFormat: "text", locked: true },
  { address: "B4", raw: 160, displayFormat: "currency-brl", locked: true },
  { address: "A5", raw: "Farmácia", displayFormat: "text", locked: true },
  { address: "B5", raw: 75, displayFormat: "currency-brl", locked: true },
  { address: "A6", raw: "Total Mercado", displayFormat: "text", locked: true },
];

export const somaseRecipe = {
  slug: "somase",
  subdomain: "excel",
  title: "Como somar com critério usando SOMASE",
  shortDescription:
    "Some apenas os valores de uma categoria específica (como Mercado) usando =SOMASE(A2:A5;\"Mercado\";B2:B5).",
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: {
    ptBR: "SOMASE",
    enUS: "SUMIF",
  },
  searchAliases: [
    "somase",
    "soma se",
    "somar se",
    "somar com criterio",
    "somar com critério",
    "somar categoria",
    "sumif",
    "SOMASE",
    "SUMIF",
  ],
  explanation: {
    whenToUse:
      "Use a função SOMASE quando tiver uma lista de gastos ou vendas misturados e quiser somar somente as linhas que combinam com um critério — como todos os lançamentos da categoria \"Mercado\".",
    syntax: {
      ptBR: '=SOMASE(A2:A5;"Mercado";B2:B5)',
      enUS: '=SUMIF(A2:A5,"Mercado",B2:B5)',
    },
    keyTakeaways: [
      "O 1º argumento (A2:A5) é a coluna onde o Excel procura o critério.",
      'O 2º argumento ("Mercado") é o critério buscado, sempre entre aspas quando for texto.',
      "O 3º argumento (B2:B5) é a coluna com os números que serão somados nas linhas encontradas.",
      "Em inglês, a função chama-se SUMIF e os argumentos são separados por vírgula (,).",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 6,
    cellsSnapshot: [
      ...BASE_CELLS,
      {
        address: "B6",
        raw: "",
        displayFormat: "currency-brl",
        locked: true,
      },
    ],
    steps: [
      {
        id: "definir-destino-somase",
        captionPtBR:
          "1. Selecione B6 para exibir a soma apenas dos gastos na categoria Mercado.",
        captionEnUS:
          "1. Select B6 to show the total spent only in the Mercado category.",
        highlightedCells: [],
        activeTargetCell: "B6",
      },
      {
        id: "indicar-criterio",
        captionPtBR:
          '2. Informe o intervalo das categorias (A2:A5) e o critério "Mercado" entre aspas.',
        captionEnUS:
          '2. Pass the categories range (A2:A5) and the "Mercado" criteria in quotes.',
        highlightedCells: ["A2", "A4"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: '=SOMASE(A2:A5;"Mercado";',
          enUS: '=SUMIF(A2:A5,"Mercado",',
        },
      },
      {
        id: "indicar-soma",
        captionPtBR:
          "3. Informe o intervalo de valores B2:B5 e confirme. R$ 240,00 + R$ 160,00 resulta em R$ 400,00.",
        captionEnUS:
          "3. Add the sum range B2:B5 and confirm. R$ 240.00 + R$ 160.00 equals R$ 400.00.",
        highlightedCells: ["A2", "B2", "A4", "B4"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: '=SOMASE(A2:A5;"Mercado";B2:B5)',
          enUS: '=SUMIF(A2:A5,"Mercado",B2:B5)',
        },
        resultPreview: "R$ 400,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      'Extrato por Categoria: na célula B6, some apenas os valores da categoria "Mercado" usando SOMASE (ou SUMIF).',
    columns: ["A", "B"],
    rows: 6,
    cells: [
      ...BASE_CELLS,
      {
        address: "B6",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "B6",
    expectedValue: 400,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["SUMIF"],
    hints: [
      'Use =SOMASE(intervalo_categorias; "Mercado"; intervalo_valores) ou =SUMIF(...) em inglês.',
      'Os intervalos têm a mesma altura (linha 2 até 5): =SOMASE(A2:A5;"Mercado";B2:B5).',
    ],
    solution: {
      ptBR: '=SOMASE(A2:A5;"Mercado";B2:B5)',
      enUS: '=SUMIF(A2:A5,"Mercado",B2:B5)',
    },
    mobileQuickTokensPtBR: [
      "=",
      "SOMASE(",
      "A2:A5",
      ";",
      '"Mercado"',
      "B2:B5",
      ")",
    ],
    mobileQuickTokensEnUS: [
      "=",
      "SUMIF(",
      "A2:A5",
      ",",
      '"Mercado"',
      "B2:B5",
      ")",
    ],
  },
  commonErrors: [
    {
      code: "Retorna R$ 0,00",
      cause:
        "Inverter a ordem dos intervalos (colocar B2:B5 primeiro) ou digitar o critério diferente do texto da tabela.",
      fix: "Coloque sempre a coluna do texto primeiro (A2:A5) e a coluna dos números por último (B2:B5).",
    },
    {
      code: "#NOME?",
      cause:
        'Esquecer as aspas em "Mercado" ou digitar =SOMA.SE com ponto no meio.',
      fix: 'O nome correto em português não tem ponto: =SOMASE(A2:A5;"Mercado";B2:B5).',
    },
  ],
  suggestedQuestions: [
    "Qual a ordem dos três argumentos da função SOMASE?",
    "Posso usar uma célula (como D1) no lugar do texto \"Mercado\" no critério?",
    "Como somar valores maiores que 100 usando SOMASE?",
  ],
} satisfies Recipe;
