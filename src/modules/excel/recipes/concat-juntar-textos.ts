import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Nome", displayFormat: "text", locked: true },
  { address: "B1", raw: "Sobrenome", displayFormat: "text", locked: true },
  { address: "C1", raw: "Nome completo", displayFormat: "text", locked: true },
  { address: "A2", raw: "Ana", displayFormat: "text", locked: true },
  { address: "B2", raw: "Silva", displayFormat: "text", locked: true },
  { address: "A3", raw: "Bruno", displayFormat: "text", locked: true },
  { address: "B3", raw: "Costa", displayFormat: "text", locked: true },
  { address: "C3", raw: "Bruno Costa", displayFormat: "text", locked: true },
  { address: "A4", raw: "Clara", displayFormat: "text", locked: true },
  { address: "B4", raw: "Souza", displayFormat: "text", locked: true },
  { address: "C4", raw: "Clara Souza", displayFormat: "text", locked: true },
];

export const concatJuntarTextosRecipe = {
  slug: "concat-juntar-textos",
  subdomain: "excel",
  title: "Como juntar textos e colunas com CONCAT e &",
  shortDescription:
    'Combine nome e sobrenome em uma única célula colocando espaço entre eles usando =CONCAT(A2;" ";B2) ou =A2&" "&B2.',
  categoryId: "formulas-intermediarias",
  level: "INTERMEDIARIO",
  formulaName: {
    ptBR: "CONCAT / &",
    enUS: "CONCAT / &",
  },
  searchAliases: [
    "juntar colunas",
    "juntar textos",
    "unir textos",
    "unir colunas",
    "nome completo",
    "CONCAT",
    "CONCATENAR",
    "CONCATENATE",
    "&",
  ],
  explanation: {
    whenToUse:
      'Use CONCAT (ou o operador &) quando precisar juntar palavras que estão em colunas separadas — como Nome em A2 e Sobrenome em B2 — inserindo um espaço (" ") no meio para não grudar tudo em "AnaSilva".',
    syntax: {
      ptBR: '=CONCAT(A2;" ";B2)',
      enUS: '=CONCAT(A2," ",B2)',
    },
    keyTakeaways: [
      'Sem o argumento " " no meio, =CONCAT(A2;B2) juntaria as palavras sem espaço ("AnaSilva").',
      'O operador & faz a mesma união de forma curta: =A2&" "&B2 funciona igual em PT-BR e em inglês.',
      "Em versões antigas do Excel, a função chamava-se CONCATENAR (PT-BR) ou CONCATENATE (EN); todas funcionam neste simulador.",
      "Se você atualizar o nome em A2 ou B2 depois, a coluna C atualiza automaticamente.",
    ],
  },
  animation: {
    columns: ["A", "B", "C"],
    rows: 4,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "C2", raw: "", displayFormat: "text", locked: true },
    ],
    steps: [
      {
        id: "selecionar-nome-completo",
        captionPtBR:
          "1. Selecione a célula C2, onde vamos juntar o Nome (A2) e o Sobrenome (B2).",
        captionEnUS:
          "1. Select cell C2, where we will combine First Name (A2) and Last Name (B2).",
        highlightedCells: ["A2", "B2"],
        activeTargetCell: "C2",
      },
      {
        id: "inserir-espaco-entre-aspas",
        captionPtBR:
          '2. Digite =CONCAT(A2;" "; (ou =A2&" "&) para colocar um espaço em branco entre as duas palavras.',
        captionEnUS:
          '2. Type =CONCAT(A2," ", (or =A2&" "&) to place a blank space between both words.',
        highlightedCells: ["A2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: '=CONCAT(A2;" ";',
          enUS: '=CONCAT(A2," ",',
        },
      },
      {
        id: "concluir-juncao-texto",
        captionPtBR:
          '3. Acrescente B2 e feche o parêntese ). O resultado em C2 fica exatamente "Ana Silva".',
        captionEnUS:
          '3. Add B2 and close the parenthesis ). The result in C2 becomes "Ana Silva".',
        highlightedCells: ["A2", "B2"],
        activeTargetCell: "C2",
        formulaPreview: {
          ptBR: '=CONCAT(A2;" ";B2)',
          enUS: '=CONCAT(A2," ",B2)',
        },
        resultPreview: "Ana Silva",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      'Cadastro de Clientes: junte o nome em A2 e o sobrenome em B2 na célula C2 (com um espaço entre eles) usando CONCAT, CONCATENAR ou o operador &.',
    columns: ["A", "B", "C"],
    rows: 4,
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
    expectedValue: "Ana Silva",
    requireFormula: true,
    acceptedFunctions: ["CONCAT", "&"],
    hints: [
      'Lembre-se de incluir um espaço entre aspas (" ") entre A2 e B2 para as palavras não ficarem grudadas.',
      'Você pode usar =CONCAT(A2;" ";B2) ou a forma curta com & (=A2&" "&B2).',
    ],
    solution: {
      ptBR: '=CONCAT(A2;" ";B2)',
      enUS: '=CONCAT(A2," ",B2)',
    },
    mobileQuickTokensPtBR: ["=", "CONCAT(", "A2", ";", '" "', "B2", "&", ")"],
    mobileQuickTokensEnUS: ["=", "CONCAT(", "A2", ",", '" "', "B2", "&", ")"],
  },
  commonErrors: [
    {
      code: "Palavras grudadas (AnaSilva)",
      cause:
        "Passar apenas =CONCAT(A2;B2) ou =A2&B2 sem colocar um espaço entre aspas no meio.",
      fix: 'Inclua " " (aspas, espaço, aspas) entre as células: =CONCAT(A2;" ";B2) ou =A2&" "&B2.',
    },
    {
      code: "#VALOR!",
      cause:
        "Esquecer de fechar alguma aspa dupla ao digitar o espaço ou colocar espaço sem aspas.",
      fix: 'Confira se o separador de espaço está escrito exatamente como " " com as duas aspas fechadas.',
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre usar CONCAT, CONCATENAR e o símbolo &?",
    "Como juntar um texto fixo com o valor de uma célula?",
    "Por que minhas palavras ficaram grudadas sem espaço quando usei CONCAT?",
  ],
} satisfies Recipe;
