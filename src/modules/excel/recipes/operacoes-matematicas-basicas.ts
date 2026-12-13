import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Descrição", displayFormat: "text", locked: true },
  { address: "B1", raw: "Valor (R$)", displayFormat: "text", locked: true },
  { address: "A2", raw: "Salário", displayFormat: "text", locked: true },
  { address: "B2", raw: 3500, displayFormat: "currency-brl", locked: true },
  { address: "A3", raw: "Despesas do mês", displayFormat: "text", locked: true },
  { address: "B3", raw: 2350, displayFormat: "currency-brl", locked: true },
  { address: "A4", raw: "Saldo restante", displayFormat: "text", locked: true },
];

export const operacoesMatematicasBasicasRecipe = {
  slug: "operacoes-matematicas-basicas",
  subdomain: "excel",
  title: "Operações matemáticas básicas (+, -, *, /)",
  shortDescription:
    "Faça contas de somar, subtrair, multiplicar e dividir usando os operadores do Excel com referências de células.",
  categoryId: "formulas-basicas",
  level: "BASICO",
  formulaName: {
    ptBR: "+  -  *  /",
    enUS: "+  -  *  /",
  },
  searchAliases: [
    "operacoes",
    "operações",
    "matematica",
    "matemática",
    "somar",
    "subtrair",
    "multiplicar",
    "dividir",
    "saldo",
    "contas",
    "aritmetica",
  ],
  explanation: {
    whenToUse:
      "Você não precisa de uma função com nome especial para contas simples do dia a dia, como subtrair despesas do salário ou dividir uma conta entre pessoas. Basta começar com = e usar os sinais + (somar), - (subtrair), * (multiplicar) e / (dividir).",
    syntax: {
      ptBR: "=B2-B3",
      enUS: "=B2-B3",
    },
    keyTakeaways: [
      "No Excel, multiplicação usa asterisco (*) em vez de 'x', e divisão usa barra (/) em vez de '÷'.",
      "Sempre prefira apontar para as células (=B2-B3) em vez de digitar os números soltos (=3500-2350).",
      "Multiplicação (*) e divisão (/) acontecem antes de soma (+) e subtração (-), igual na matemática da escola.",
      "Use parênteses quando quiser garantir que uma soma ou subtração aconteça primeiro, como =(B2+B3)/2.",
    ],
  },
  animation: {
    columns: ["A", "B"],
    rows: 4,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "B4", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "selecionar-saldo",
        captionPtBR:
          "1. Clique na célula B4, onde queremos descobrir quanto sobrou do salário após as despesas.",
        captionEnUS:
          "1. Click cell B4, where we want to calculate the remaining balance after expenses.",
        highlightedCells: [],
        activeTargetCell: "B4",
      },
      {
        id: "montar-subtracao",
        captionPtBR:
          "2. Digite =B2-B3 para subtrair as Despesas (B3) do Salário (B2).",
        captionEnUS:
          "2. Type =B2-B3 to subtract Expenses (B3) from Salary (B2).",
        highlightedCells: ["B2", "B3"],
        activeTargetCell: "B4",
        formulaPreview: {
          ptBR: "=B2-B3",
          enUS: "=B2-B3",
        },
      },
      {
        id: "mostrar-saldo",
        captionPtBR:
          "3. Pressione Enter: o Excel calcula R$ 3.500,00 - R$ 2.350,00 e mostra R$ 1.150,00.",
        captionEnUS:
          "3. Press Enter: Excel computes R$ 3,500.00 - R$ 2,350.00 and shows R$ 1.150,00.",
        highlightedCells: ["B2", "B3"],
        activeTargetCell: "B4",
        formulaPreview: {
          ptBR: "=B2-B3",
          enUS: "=B2-B3",
        },
        resultPreview: "R$ 1.150,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Orçamento Pessoal: calcule o saldo restante na célula B4 subtraindo as Despesas (B3) do Salário (B2).",
    columns: ["A", "B"],
    rows: 4,
    cells: [
      ...BASE_CELLS,
      {
        address: "B4",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "B4",
    expectedValue: 1150,
    numericTolerance: 0.01,
    requireFormula: true,
    hints: [
      "Comece com o sinal de igual (=) e clique ou digite a célula do Salário (B2).",
      "Use o operador de subtração (-): =B2-B3.",
    ],
    solution: {
      ptBR: "=B2-B3",
      enUS: "=B2-B3",
    },
    mobileQuickTokensPtBR: ["=", "B2", "-", "B3", "+", "*", "/"],
    mobileQuickTokensEnUS: ["=", "B2", "-", "B3", "+", "*", "/"],
  },
  commonErrors: [
    {
      code: "Usar x para multiplicar",
      cause:
        "Digitar =B2xB3 faz o Excel procurar uma célula ou nome desconhecido e retorna #NOME?.",
      fix: "Para multiplicar no Excel, use sempre o asterisco (*): =B2*B3.",
    },
    {
      code: "#DIV/0!",
      cause:
        "Acontece quando você tenta dividir um número por uma célula que vale zero ou está vazia.",
      fix: "Confira se a célula usada como divisor tem um número diferente de zero.",
    },
    {
      code: "Ordem dos parênteses",
      cause:
        "Em =10+5*2, o Excel multiplica 5*2 primeiro (resultado 20) em vez de somar 10+5 antes.",
      fix: "Coloque parênteses no que deve acontecer primeiro: =(10+5)*2 resulta em 30.",
    },
  ],
  suggestedQuestions: [
    "Qual a ordem das operações matemáticas no Excel?",
    "Por que usamos * e / em vez de x e ÷ no Excel?",
    "Quando devo colocar parênteses em uma conta simples?",
  ],
} satisfies Recipe;
