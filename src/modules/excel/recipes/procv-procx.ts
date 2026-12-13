import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Código", displayFormat: "text", locked: true },
  { address: "B1", raw: "Produto", displayFormat: "text", locked: true },
  { address: "C1", raw: "Preço", displayFormat: "text", locked: true },
  { address: "D1", raw: "", displayFormat: "text", locked: true },
  { address: "E1", raw: "Consulta", displayFormat: "text", locked: true },
  { address: "A2", raw: "P-101", displayFormat: "text", locked: true },
  { address: "B2", raw: "Teclado", displayFormat: "text", locked: true },
  { address: "C2", raw: 120, displayFormat: "currency-brl", locked: true },
  { address: "D2", raw: "Código", displayFormat: "text", locked: true },
  { address: "E2", raw: "P-103", displayFormat: "text", locked: true },
  { address: "A3", raw: "P-102", displayFormat: "text", locked: true },
  { address: "B3", raw: "Mouse", displayFormat: "text", locked: true },
  { address: "C3", raw: 65, displayFormat: "currency-brl", locked: true },
  { address: "D3", raw: "Preço", displayFormat: "text", locked: true },
  { address: "A4", raw: "P-103", displayFormat: "text", locked: true },
  { address: "B4", raw: "Monitor", displayFormat: "text", locked: true },
  { address: "C4", raw: 890, displayFormat: "currency-brl", locked: true },
  { address: "D4", raw: "", displayFormat: "text", locked: true },
  { address: "E4", raw: "", displayFormat: "text", locked: true },
  { address: "A5", raw: "P-104", displayFormat: "text", locked: true },
  { address: "B5", raw: "Webcam", displayFormat: "text", locked: true },
  { address: "C5", raw: 210, displayFormat: "currency-brl", locked: true },
  { address: "D5", raw: "", displayFormat: "text", locked: true },
  { address: "E5", raw: "", displayFormat: "text", locked: true },
];

export const procvProcxRecipe = {
  slug: "procv-procx",
  subdomain: "excel",
  title: "Como buscar valores na tabela com PROCV e PROCX",
  shortDescription:
    "Encontre o preço ou informação de um código em outra tabela usando =PROCV(E2;A2:C5;3;FALSO) ou =PROCX(E2;A2:A5;C2:C5).",
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: {
    ptBR: "PROCV / PROCX",
    enUS: "VLOOKUP / XLOOKUP",
  },
  searchAliases: [
    "procv",
    "procx",
    "procurar valor",
    "buscar na tabela",
    "cruzar tabelas",
    "codigo",
    "código",
    "vlookup",
    "xlookup",
    "PROCV",
    "PROCX",
    "VLOOKUP",
    "XLOOKUP",
  ],
  explanation: {
    whenToUse:
      "Use PROCV (ou o moderno PROCX) quando tiver um código, CPF ou nome de produto e quiser puxar automaticamente um dado correspondente da tabela — como o preço na 3ª coluna.",
    syntax: {
      ptBR: "=PROCV(E2;A2:C5;3;FALSO)",
      enUS: "=VLOOKUP(E2,A2:C5,3,FALSE)",
    },
    keyTakeaways: [
      "No PROCV, o valor procurado (E2) precisa existir na 1ª coluna da tabela selecionada (coluna A em A2:C5).",
      "O número 3 indica que queremos o resultado da 3ª coluna da tabela (coluna C: Preço).",
      "Use FALSO (ou 0) no último argumento do PROCV para exigir correspondência exata do código.",
      "No PROCX (=PROCX(E2;A2:A5;C2:C5)), você aponta direto a coluna de busca (A2:A5) e a coluna de retorno (C2:C5), sem contar colunas.",
    ],
  },
  animation: {
    columns: ["A", "B", "C", "D", "E"],
    rows: 5,
    cellsSnapshot: [
      ...BASE_CELLS,
      {
        address: "E3",
        raw: "",
        displayFormat: "currency-brl",
        locked: true,
      },
    ],
    steps: [
      {
        id: "identificar-codigo-busca",
        captionPtBR:
          "1. O código buscado está em E2 (P-103) e queremos mostrar o preço dele em E3.",
        captionEnUS:
          "1. The lookup code is in E2 (P-103) and we want its price displayed in E3.",
        highlightedCells: ["E2"],
        activeTargetCell: "E3",
      },
      {
        id: "varrer-tabela-procv",
        captionPtBR:
          "2. Em =PROCV(E2;A2:C5;3;FALSO), o Excel procura P-103 na 1ª coluna da tabela (A2:A5) e encontra na linha 4.",
        captionEnUS:
          "2. In =VLOOKUP(E2,A2:C5,3,FALSE), Excel searches P-103 in the first column (A2:A5) and finds row 4.",
        highlightedCells: ["E2", "A2", "A3", "A4", "A5"],
        activeTargetCell: "E3",
        formulaPreview: {
          ptBR: "=PROCV(E2;A2:C5;",
          enUS: "=VLOOKUP(E2,A2:C5,",
        },
      },
      {
        id: "retornar-terceira-coluna",
        captionPtBR:
          "3. Ao informar a coluna 3 e FALSO (busca exata), o Excel retorna R$ 890,00 (ou use =PROCX(E2;A2:A5;C2:C5)).",
        captionEnUS:
          "3. Specifying column 3 and FALSE (exact match) returns R$ 890,00 (or use =XLOOKUP(E2,A2:A5,C2:C5)).",
        highlightedCells: ["E2", "A4", "B4", "C4"],
        activeTargetCell: "E3",
        formulaPreview: {
          ptBR: "=PROCV(E2;A2:C5;3;FALSO)",
          enUS: "=VLOOKUP(E2,A2:C5,3,FALSE)",
        },
        resultPreview: "R$ 890,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Consulta de Preço: na célula E3, busque o preço do código digitado em E2 (P-103) na tabela A2:C5 usando PROCV/VLOOKUP ou PROCX/XLOOKUP.",
    columns: ["A", "B", "C", "D", "E"],
    rows: 5,
    cells: [
      ...BASE_CELLS,
      {
        address: "E3",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "E3",
    expectedValue: 890,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["VLOOKUP", "XLOOKUP"],
    hints: [
      "Com PROCV: informe o código em E2, a tabela A2:C5, o número da coluna do Preço (3) e FALSO para busca exata.",
      "Você também pode usar PROCX: =PROCX(E2;A2:A5;C2:C5) (ou =XLOOKUP(E2,A2:A5,C2:C5) em inglês).",
    ],
    solution: {
      ptBR: "=PROCV(E2;A2:C5;3;FALSO)",
      enUS: "=VLOOKUP(E2,A2:C5,3,FALSE)",
    },
    mobileQuickTokensPtBR: [
      "=",
      "PROCV(",
      "E2",
      "A2:C5",
      ";",
      "3",
      "FALSO",
      "PROCX(",
      ")",
    ],
    mobileQuickTokensEnUS: [
      "=",
      "VLOOKUP(",
      "E2",
      "A2:C5",
      ",",
      "3",
      "FALSE",
      "XLOOKUP(",
      ")",
    ],
  },
  commonErrors: [
    {
      code: "#N/D",
      cause:
        "O valor procurado não existe na 1ª coluna da tabela (ou tem um espaço sobrando no final do código).",
      fix: "Confirme se a 1ª coluna do intervalo selecionado é a coluna Código (A2:C5) e se o código em E2 é idêntico.",
    },
    {
      code: "#REF!",
      cause:
        "No PROCV, pedir uma coluna maior do que a tabela selecionada (ex.: pedir coluna 4 em uma tabela A2:C5 que só tem 3 colunas).",
      fix: "Conte as colunas começando do 1 na primeira coluna do intervalo (A=1, B=2, C=3).",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre PROCV e PROCX?",
    "Por que devo colocar FALSO (ou 0) no final do PROCV?",
    "O que significa o erro #N/D quando uso PROCV?",
  ],
} satisfies Recipe;
