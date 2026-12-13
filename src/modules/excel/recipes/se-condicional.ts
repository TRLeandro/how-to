import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Aluno", displayFormat: "text", locked: true },
  { address: "B1", raw: "Média", displayFormat: "text", locked: true },
  { address: "C1", raw: "Situação", displayFormat: "text", locked: true },
  { address: "A2", raw: "Lucas", displayFormat: "text", locked: true },
  { address: "B2", raw: 8.5, displayFormat: "number", locked: true },
  { address: "A3", raw: "Marina", displayFormat: "text", locked: true },
  { address: "B3", raw: 5.5, displayFormat: "number", locked: true },
  { address: "C3", raw: "Reprovado", displayFormat: "text", locked: true },
  { address: "A4", raw: "Rafael", displayFormat: "text", locked: true },
  { address: "B4", raw: 7, displayFormat: "number", locked: true },
  { address: "C4", raw: "Aprovado", displayFormat: "text", locked: true },
  { address: "A5", raw: "Carla", displayFormat: "text", locked: true },
  { address: "B5", raw: 6, displayFormat: "number", locked: true },
  { address: "C5", raw: "Reprovado", displayFormat: "text", locked: true },
];

export const seCondicionalRecipe = {
  slug: "se-condicional",
  subdomain: "excel",
  title: "Como criar condição com SE no Excel",
  shortDescription:
    "Mostre um resultado diferente dependendo de uma regra (como Aprovado ou Reprovado) usando =SE(B2>=7;\"Aprovado\";\"Reprovado\").",
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: {
    ptBR: "SE",
    enUS: "IF",
  },
  searchAliases: [
    "se",
    "condicao",
    "condição",
    "teste logico",
    "teste lógico",
    "aprovado",
    "reprovado",
    "decisao",
    "decisão",
    "SE",
    "IF",
  ],
  explanation: {
    whenToUse:
      "Use a função SE quando quiser que o Excel tome uma decisão automática a partir de uma comparação — por exemplo, mostrar \"Aprovado\" se a média for maior ou igual a 7, ou \"Reprovado\" caso contrário.",
    syntax: {
      ptBR: '=SE(B2>=7;"Aprovado";"Reprovado")',
      enUS: '=IF(B2>=7,"Aprovado","Reprovado")',
    },
    keyTakeaways: [
      "A função SE tem 3 partes: (1) a condição testada (B2>=7), (2) o resultado se for verdadeira e (3) o resultado se for falsa.",
      "Textos escritos dentro da fórmula sempre precisam ficar entre aspas duplas (\"Aprovado\").",
      "Números e comparações (como 7 ou B2>=7) não levam aspas.",
      "Em planilhas configuradas em inglês, a função SE chama-se IF e os argumentos são separados por vírgula (,).",
    ],
  },
  animation: {
    columns: ["A", "B", "C"],
    rows: 5,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "C2", raw: "", displayFormat: "text", locked: true },
    ],
    steps: [
      {
        id: "selecionar-situacao",
        captionPtBR:
          "1. Selecione C2 para exibir automaticamente a situação do aluno Lucas.",
        captionEnUS:
          "1. Select C2 to display Lucas's approval status automatically.",
        highlightedCells: ["B2"],
        activeTargetCell: "C2",
      },
      {
        id: "testar-condicao",
        captionPtBR:
          "2. Escreva o teste lógico B2>=7 após =SE(. Como 8,5 é maior que 7, o teste dá verdadeiro.",
        captionEnUS:
          "2. Write the logical test B2>=7 after =IF(. Since 8.5 is at least 7, the test is true.",
        highlightedCells: ["B2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: "=SE(B2>=7;",
          enUS: "=IF(B2>=7,",
        },
      },
      {
        id: "definir-respostas",
        captionPtBR:
          '3. Informe o texto para verdadeiro ("Aprovado") e para falso ("Reprovado") entre aspas.',
        captionEnUS:
          '3. Provide the text for true ("Aprovado") and false ("Reprovado") inside quotes.',
        highlightedCells: ["B2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: '=SE(B2>=7;"Aprovado";"Reprovado")',
          enUS: '=IF(B2>=7,"Aprovado","Reprovado")',
        },
        resultPreview: "Aprovado",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      'Boletim Escolar: na célula C2, use SE (ou IF) para mostrar "Aprovado" quando a média em B2 for >= 7 e "Reprovado" caso contrário.',
    columns: ["A", "B", "C"],
    rows: 5,
    cells: [
      ...BASE_CELLS,
      {
        address: "C2",
        raw: "",
        displayFormat: "text",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "C2",
    expectedValue: "Aprovado",
    requireFormula: true,
    acceptedFunctions: ["IF"],
    hints: [
      "Comece com =SE(B2>=7; em português ou =IF(B2>=7, em inglês.",
      'Coloque os textos entre aspas duplas: =SE(B2>=7;"Aprovado";"Reprovado").',
    ],
    solution: {
      ptBR: '=SE(B2>=7;"Aprovado";"Reprovado")',
      enUS: '=IF(B2>=7,"Aprovado","Reprovado")',
    },
    mobileQuickTokensPtBR: [
      "=",
      "SE(",
      "B2",
      ">=",
      "7",
      ";",
      '"Aprovado"',
      '"Reprovado"',
      ")",
    ],
    mobileQuickTokensEnUS: [
      "=",
      "IF(",
      "B2",
      ">=",
      "7",
      ",",
      '"Aprovado"',
      '"Reprovado"',
      ")",
    ],
  },
  commonErrors: [
    {
      code: "#NOME?",
      cause:
        "Esquecer as aspas em volta das palavras Aprovado ou Reprovado faz o Excel tentar ler o texto como uma função desconhecida.",
      fix: 'Sempre envolva textos literais com aspas duplas: "Aprovado" e "Reprovado".',
    },
    {
      code: "#VALOR!",
      cause:
        "Usar vírgula (,) para separar os argumentos de =SE(...) no Excel em português ou esquecer um dos ponto e vírgulas (;).",
      fix: 'Em PT-BR separe as 3 partes com ponto e vírgula: =SE(B2>=7;"Aprovado";"Reprovado").',
    },
  ],
  suggestedQuestions: [
    "Por que os textos dentro da função SE precisam ficar entre aspas?",
    "Qual a diferença entre usar > 7 e >= 7 na condição?",
    "Como fazer uma condição SE dentro de outro SE para três resultados?",
  ],
} satisfies Recipe;
