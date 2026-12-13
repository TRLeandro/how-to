import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Vendedor", displayFormat: "text", locked: true },
  { address: "B1", raw: "Vendas (R$)", displayFormat: "text", locked: true },
  { address: "A2", raw: "Ana", displayFormat: "text", locked: true },
  { address: "B2", raw: 1200, displayFormat: "currency-brl", locked: true },
  { address: "A3", raw: "Bruno", displayFormat: "text", locked: true },
  { address: "B3", raw: 2450, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Carla", displayFormat: "text", locked: true },
  { address: "B4", raw: 1890, displayFormat: "currency-brl", locked: true },
  { address: "A5", raw: "Diego", displayFormat: "text", locked: true },
  { address: "B5", raw: 980, displayFormat: "currency-brl", locked: true },
  { address: "A6", raw: "Maior venda", displayFormat: "text", locked: true },
];

export const maximoMinimoContValoresRecipe = {
  slug: "maximo-minimo-cont-valores",
  subdomain: "excel",
  title: "Maior, menor e contagem (MÁXIMO, MÍNIMO e CONT.VALORES)",
  shortDescription:
    "Descubra o maior número com MÁXIMO, o menor com MÍNIMO e quantas células estão preenchidas com CONT.VALORES.",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: {
    ptBR: "MÁXIMO / MÍNIMO / CONT.VALORES",
    enUS: "MAX / MIN / COUNTA",
  },
  searchAliases: [
    "maximo",
    "máximo",
    "minimo",
    "mínimo",
    "cont.valores",
    "cont valores",
    "contar",
    "maior",
    "menor",
    "MAX",
    "MIN",
    "COUNTA",
    "COUNT",
  ],
  explanation: {
    whenToUse:
      "Quando você olha uma tabela grande e quer responder rápido 'qual foi o maior valor?', 'qual foi o menor?' ou 'quantos itens foram preenchidos?', use MÁXIMO(intervalo), MÍNIMO(intervalo) e CONT.VALORES(intervalo). Todas funcionam com a mesma estrutura simples de intervalo.",
    syntax: {
      ptBR: "=MÁXIMO(B2:B5)",
      enUS: "=MAX(B2:B5)",
    },
    keyTakeaways: [
      "=MÁXIMO(B2:B5) (em inglês =MAX) encontra o maior número da lista; =MÍNIMO(B2:B5) (em inglês =MIN) encontra o menor.",
      "=CONT.VALORES(A2:A5) (em inglês =COUNTA) conta quantas células não estão vazias, funcionando tanto para textos quanto para números.",
      "Já =CONT.NÚM(B2:B5) (=COUNT) conta apenas células que possuem números, ignorando textos.",
      "Todas ignoram células em branco e atualizam na hora se você alterar algum valor da tabela.",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 6,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "B6", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "observar-vendas",
        captionPtBR:
          "1. Na lista B2:B5 temos quatro vendas. Queremos destacar a maior venda na célula B6.",
        captionEnUS:
          "1. Range B2:B5 holds four sales figures. Let's find the highest sale in cell B6.",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
      },
      {
        id: "escrever-maximo",
        captionPtBR:
          "2. Digite =MÁXIMO(B2:B5) (para o menor seria =MÍNIMO(B2:B5), e para contar vendedores seria =CONT.VALORES(A2:A5)).",
        captionEnUS:
          "2. Type =MAX(B2:B5) (for lowest use =MIN(B2:B5), and to count filled cells use =COUNTA(A2:A5)).",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=MÁXIMO(B2:B5)",
          enUS: "=MAX(B2:B5)",
        },
      },
      {
        id: "resultado-maior-venda",
        captionPtBR:
          "3. O Excel compara os quatro valores e mostra a maior venda (Bruno): R$ 2.450,00.",
        captionEnUS:
          "3. Excel compares all four numbers and displays the highest sale (Bruno): R$ 2.450,00.",
        highlightedCells: ["B3"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=MÁXIMO(B2:B5)",
          enUS: "=MAX(B2:B5)",
        },
        resultPreview: "R$ 2.450,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Ranking de Vendas: use a função MÁXIMO (ou MAX em inglês) na célula B6 para encontrar a maior venda do intervalo B2:B5.",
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
    expectedValue: 2450,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["MAX"],
    hints: [
      "Comece com =MÁXIMO( em português ou =MAX( em inglês.",
      "Informe o intervalo das vendas dentro dos parênteses: =MÁXIMO(B2:B5).",
    ],
    solution: {
      ptBR: "=MÁXIMO(B2:B5)",
      enUS: "=MAX(B2:B5)",
    },
    mobileQuickTokensPtBR: ["=", "MÁXIMO(", "B2", ":", "B5", ")"],
    mobileQuickTokensEnUS: ["=", "MAX(", "B2", ":", "B5", ")"],
  },
  commonErrors: [
    {
      code: "#NOME? em CONT.VALORES",
      cause:
        "Esquecer o ponto entre CONT e VALORES (ou entre CONT e NÚM) faz o Excel não reconhecer a função.",
      fix: "Escreva exatamente com o ponto: =CONT.VALORES(A2:A5) ou =CONT.NÚM(B2:B5).",
    },
    {
      code: "Confundir CONT.NÚM com CONT.VALORES",
      cause:
        "Usar =CONT.NÚM em uma coluna de nomes (A2:A5) retorna 0 porque ela só conta números.",
      fix: "Para contar células com nomes ou textos, use =CONT.VALORES(A2:A5).",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre CONT.NÚM e CONT.VALORES?",
    "Posso usar MÍNIMO para descobrir o menor preço em uma lista de compras?",
    "Se uma célula tiver um espaço em branco digitado, o CONT.VALORES conta?",
  ],
} satisfies Recipe;
