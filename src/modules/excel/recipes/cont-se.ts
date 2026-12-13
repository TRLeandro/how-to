import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Conta", displayFormat: "text", locked: true },
  { address: "B1", raw: "Status", displayFormat: "text", locked: true },
  { address: "A2", raw: "Aluguel", displayFormat: "text", locked: true },
  { address: "B2", raw: "Pago", displayFormat: "text", locked: true },
  { address: "A3", raw: "Água", displayFormat: "text", locked: true },
  { address: "B3", raw: "Pendente", displayFormat: "text", locked: true },
  { address: "A4", raw: "Luz", displayFormat: "text", locked: true },
  { address: "B4", raw: "Pago", displayFormat: "text", locked: true },
  { address: "A5", raw: "Internet", displayFormat: "text", locked: true },
  { address: "B5", raw: "Pago", displayFormat: "text", locked: true },
  { address: "A6", raw: "Gás", displayFormat: "text", locked: true },
  { address: "B6", raw: "Pendente", displayFormat: "text", locked: true },
  { address: "A7", raw: "Qtd. pagas", displayFormat: "text", locked: true },
];

export const contSeRecipe = {
  slug: "cont-se",
  subdomain: "excel",
  title: "Como contar com critério usando CONT.SE",
  shortDescription:
    "Conte quantas vezes um texto ou condição aparece em uma lista usando =CONT.SE(B2:B6;\"Pago\").",
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: {
    ptBR: "CONT.SE",
    enUS: "COUNTIF",
  },
  searchAliases: [
    "cont.se",
    "cont se",
    "contar se",
    "contar com criterio",
    "contar com critério",
    "quantos",
    "countif",
    "CONT.SE",
    "COUNTIF",
  ],
  explanation: {
    whenToUse:
      "Use CONT.SE quando precisar contar quantas linhas atendem a uma regra — por exemplo, quantas contas já estão com status \"Pago\", quantos alunos tiraram nota acima de 7 ou quantos pedidos foram entregues.",
    syntax: {
      ptBR: '=CONT.SE(B2:B6;"Pago")',
      enUS: '=COUNTIF(B2:B6,"Pago")',
    },
    keyTakeaways: [
      "Diferente da SOMASE (que soma números), a CONT.SE apenas conta quantas células combinam com o critério.",
      "Em português, CONT.SE tem ponto separando CONT e SE (=CONT.SE(...)).",
      'Textos buscados como "Pago" devem estar entre aspas duplas; critérios como ">10" também usam aspas.',
      "Em inglês, a função chama-se COUNTIF.",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 7,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "B7", raw: "", displayFormat: "number", locked: true },
    ],
    steps: [
      {
        id: "selecionar-celula-contse",
        captionPtBR:
          "1. Selecione B7 para mostrar quantas contas já foram marcadas como Pago.",
        captionEnUS:
          "1. Select B7 to show how many bills are marked as Pago.",
        highlightedCells: [],
        activeTargetCell: "B7",
      },
      {
        id: "informar-intervalo-contse",
        captionPtBR:
          "2. Digite =CONT.SE( e aponte o intervalo B2:B6 com os status das contas.",
        captionEnUS:
          "2. Type =COUNTIF( and reference the range B2:B6 with the bill statuses.",
        highlightedCells: ["B2", "B3", "B4", "B5", "B6"],
        activeTargetCell: "B7",
        formulaPreview: {
          ptBR: "=CONT.SE(B2:B6;",
          enUS: "=COUNTIF(B2:B6,",
        },
      },
      {
        id: "aplicar-criterio-pago",
        captionPtBR:
          '3. Adicione "Pago" entre aspas e feche o parêntese. O Excel conta 3 ocorrências.',
        captionEnUS:
          '3. Add "Pago" in quotes and close the parenthesis. Excel counts 3 matches.',
        highlightedCells: ["B2", "B4", "B5"],
        activeTargetCell: "B7",
        formulaPreview: {
          ptBR: '=CONT.SE(B2:B6;"Pago")',
          enUS: '=COUNTIF(B2:B6,"Pago")',
        },
        resultPreview: "3",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      'Controle de Contas: na célula B7, conte quantas contas estão com o status "Pago" no intervalo B2:B6 usando CONT.SE (ou COUNTIF).',
    columns: ["A", "B"],
    rows: 7,
    cells: [
      ...BASE_CELLS,
      {
        address: "B7",
        raw: "",
        displayFormat: "number",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "B7",
    expectedValue: 3,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["COUNTIF"],
    hints: [
      "Comece com =CONT.SE(B2:B6; em português ou =COUNTIF(B2:B6, em inglês.",
      'Escreva o critério entre aspas duplas: =CONT.SE(B2:B6;"Pago").',
    ],
    solution: {
      ptBR: '=CONT.SE(B2:B6;"Pago")',
      enUS: '=COUNTIF(B2:B6,"Pago")',
    },
    mobileQuickTokensPtBR: ["=", "CONT.SE(", "B2:B6", ";", '"Pago"', ")"],
    mobileQuickTokensEnUS: ["=", "COUNTIF(", "B2:B6", ",", '"Pago"', ")"],
  },
  commonErrors: [
    {
      code: "#NOME?",
      cause:
        "Esquecer o ponto em CONT.SE (digitando =CONTSE) ou esquecer as aspas no critério \"Pago\".",
      fix: 'Escreva com ponto entre CONT e SE e com aspas no texto: =CONT.SE(B2:B6;"Pago").',
    },
    {
      code: "Resultado 0",
      cause:
        "Selecionar a coluna errada (A2:A6 dos nomes das contas) em vez da coluna de status (B2:B6).",
      fix: "Verifique se o intervalo aponta para a coluna B (B2:B6), onde está escrito Pago ou Pendente.",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre CONT.SE, CONT.NÚM e CONT.VALORES?",
    "Como contar valores maiores que 100 com CONT.SE?",
    "A função CONT.SE diferencia letras maiúsculas de minúsculas?",
  ],
} satisfies Recipe;
