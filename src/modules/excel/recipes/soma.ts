import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Item", displayFormat: "text", locked: true },
  { address: "B1", raw: "Valor (R$)", displayFormat: "text", locked: true },
  { address: "A2", raw: "Mercado", displayFormat: "text", locked: true },
  { address: "B2", raw: 480, displayFormat: "currency-brl", locked: true },
  {
    address: "A3",
    raw: "Energia elétrica",
    displayFormat: "text",
    locked: true,
  },
  { address: "B3", raw: 195, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Internet", displayFormat: "text", locked: true },
  { address: "B4", raw: 110, displayFormat: "currency-brl", locked: true },
  { address: "A5", raw: "Transporte", displayFormat: "text", locked: true },
  { address: "B5", raw: 215, displayFormat: "currency-brl", locked: true },
  { address: "A6", raw: "Total do mês", displayFormat: "text", locked: true },
];

export const somaRecipe = {
  slug: "soma",
  subdomain: "excel",
  title: "Como somar uma coluna no Excel",
  shortDescription:
    "Some vários valores de uma coluna de uma vez só usando =SOMA(B2:B5) para atualizar o total automaticamente.",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: {
    ptBR: "SOMA",
    enUS: "SUM",
  },
  searchAliases: [
    "soma",
    "somar",
    "somar coluna",
    "total",
    "adição",
    "gastos",
    "SUM",
    "SOMA",
  ],
  explanation: {
    whenToUse:
      "Use a função SOMA sempre que precisar somar uma lista de números — como gastos do mês, notas ou vendas — sem precisar digitar =B2+B3+B4+B5 célula por célula. Se você mudar qualquer valor da lista depois, o total se recalcula sozinho.",
    syntax: {
      ptBR: "=SOMA(B2:B5)",
      enUS: "=SUM(B2:B5)",
    },
    keyTakeaways: [
      "Toda fórmula no Excel começa obrigatoriamente com o sinal de igual (=).",
      "Os dois-pontos (:) em B2:B5 indicam um intervalo contínuo: da célula B2 até a célula B5.",
      "Em planilhas configuradas em inglês, o nome da função muda de SOMA para SUM.",
      "Se algum valor em B2:B5 for alterado, o resultado da fórmula atualiza na hora.",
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
        id: "selecionar-destino",
        captionPtBR:
          "1. Clique na célula B6, onde você quer que o total dos gastos apareça.",
        captionEnUS:
          "1. Click cell B6, where you want the monthly total to appear.",
        highlightedCells: [],
        activeTargetCell: "B6",
      },
      {
        id: "abrir-funcao",
        captionPtBR:
          "2. Digite =SOMA( para avisar ao Excel que você vai fazer uma soma.",
        captionEnUS:
          "2. Type =SUM( to tell Excel that you are starting a sum formula.",
        highlightedCells: [],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=SOMA(",
          enUS: "=SUM(",
        },
      },
      {
        id: "selecionar-intervalo",
        captionPtBR:
          "3. Informe o intervalo B2:B5 para incluir todos os valores do Mercado até o Transporte.",
        captionEnUS:
          "3. Enter the range B2:B5 to include every expense from Mercado to Transporte.",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=SOMA(B2:B5",
          enUS: "=SUM(B2:B5",
        },
      },
      {
        id: "fechar-e-confirmar",
        captionPtBR:
          "4. Feche o parêntese ) e aperte Enter. O Excel soma tudo e mostra R$ 1.000,00.",
        captionEnUS:
          "4. Close the parenthesis ) and press Enter. Excel sums the range and shows R$ 1.000,00.",
        highlightedCells: ["B2", "B3", "B4", "B5"],
        activeTargetCell: "B6",
        formulaPreview: {
          ptBR: "=SOMA(B2:B5)",
          enUS: "=SUM(B2:B5)",
        },
        resultPreview: "R$ 1.000,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Controle de Gastos do Mês: calcule o total das despesas na célula B6 usando uma fórmula de soma para o intervalo B2:B5.",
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
    expectedValue: 1000,
    numericTolerance: 0.01,
    requireFormula: true,
    acceptedFunctions: ["SUM"],
    hints: [
      "Comece digitando o sinal = seguido do nome da função e abra parênteses: =SOMA(",
      "Dentro dos parênteses, informe a primeira e a última célula separadas por dois-pontos: =SOMA(B2:B5)",
    ],
    solution: {
      ptBR: "=SOMA(B2:B5)",
      enUS: "=SUM(B2:B5)",
    },
    mobileQuickTokensPtBR: ["=", "SOMA(", "B2", ":", "B5", ")"],
    mobileQuickTokensEnUS: ["=", "SUM(", "B2", ":", "B5", ")"],
  },
  commonErrors: [
    {
      code: "#NOME?",
      cause:
        "Acontece quando o nome da função foi digitado errado (por exemplo, =SOMAR) ou quando você usou =SUM em um Excel configurado em português.",
      fix: "Confira a ortografia exata: use =SOMA(B2:B5) no Excel em português ou =SUM(B2:B5) no Excel em inglês.",
    },
    {
      code: "Esquecer o =",
      cause:
        "Se você digitar apenas SOMA(B2:B5) sem o sinal de igual na frente, o Excel entende que é um texto comum e não faz nenhuma conta.",
      fix: "Sempre comece a fórmula com = antes do nome da função: =SOMA(B2:B5).",
    },
    {
      code: "Usar ; em vez de :",
      cause:
        "Escrever =SOMA(B2;B5) soma apenas duas células soltas (B2 e B5), deixando B3 e B4 de fora do total.",
      fix: "Para pegar toda a sequência de B2 até B5, use dois-pontos (:): =SOMA(B2:B5).",
    },
  ],
  suggestedQuestions: [
    "Qual a diferença entre dois-pontos (:) e ponto e vírgula (;) na fórmula SOMA?",
    "Por que apareceu #NOME? quando eu digitei =SUM(B2:B5)?",
    "Como somar apenas células específicas que não estão uma embaixo da outra?",
  ],
} satisfies Recipe;
