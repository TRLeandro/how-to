import type { Recipe, SpreadsheetCell } from "@/core/recipes/schema";

const BASE_CELLS: SpreadsheetCell[] = [
  { address: "A1", raw: "Data da venda", displayFormat: "text", locked: true },
  { address: "B1", raw: "Valor (R$)", displayFormat: "text", locked: true },
  { address: "C1", raw: "Comissão (%)", displayFormat: "text", locked: true },
  { address: "D1", raw: "Comissão (R$)", displayFormat: "text", locked: true },
  { address: "A2", raw: "2026-12-10", displayFormat: "date-br", locked: true },
  { address: "B2", raw: 1000, displayFormat: "currency-brl", locked: true },
  { address: "C2", raw: 0.1, displayFormat: "percent", locked: true },
  { address: "A3", raw: "2026-12-12", displayFormat: "date-br", locked: true },
  { address: "B3", raw: 500, displayFormat: "currency-brl", locked: true },
  { address: "C3", raw: 0.15, displayFormat: "percent", locked: true },
  { address: "D3", raw: 75, displayFormat: "currency-brl", locked: true },
];

export const formatarMoedaPorcentagemDataRecipe = {
  slug: "formatar-moeda-porcentagem-data",
  subdomain: "excel",
  title: "Formatar moeda, porcentagem e data",
  shortDescription:
    "Entenda como o formato visual (R$, % e dd/mm/aaaa) muda a exibição sem alterar o número real usado nas contas.",
  categoryId: "primeiros-passos",
  level: "PRIMEIROS_PASSOS",
  formulaName: {
    ptBR: "R$ / % / dd/mm",
    enUS: "R$ / % / dd/mm",
  },
  searchAliases: [
    "formatar",
    "moeda",
    "reais",
    "R$",
    "porcentagem",
    "percentual",
    "data",
    "formato",
    "numero",
    "currency",
    "percent",
    "date",
  ],
  explanation: {
    whenToUse:
      "No Excel, digitar 'R$' ou '%' na mão pode transformar um número em texto e quebrar suas contas. Em vez disso, guarde apenas o número puro (como 1000 ou 0,10) e aplique o formato de Moeda (R$), Porcentagem (%) ou Data (dd/mm/aaaa) pela barra de formatação.",
    syntax: {
      ptBR: "=B2*C2",
      enUS: "=B2*C2",
    },
    keyTakeaways: [
      "Em uma célula formatada como Porcentagem (%), o valor 10% equivale internamente ao número decimal 0,10.",
      "Nunca digite 'R$ ' dentro de uma célula numérica manualmente — use o formato Contábil/Moeda para continuar somando e multiplicando.",
      "Datas brasileiras (dd/mm/aaaa) são reconhecidas pelo Excel para ordenar por dia ou calcular prazos.",
      "Como o valor real por trás de 10% é 0,10, multiplicar =B2*C2 já entrega a comissão em reais diretamente.",
    ],
  },
  animation: {
    columns: ["A", "B", "C", "D"],
    rows: 3,
    cellsSnapshot: [
      ...BASE_CELLS,
      { address: "D2", raw: "", displayFormat: "currency-brl", locked: true },
    ],
    steps: [
      {
        id: "observar-formatos",
        captionPtBR:
          "1. Veja que A2 exibe a data (10/12/2026), B2 exibe moeda (R$ 1.000,00) e C2 exibe porcentagem (10%).",
        captionEnUS:
          "1. Notice A2 displays a date (10/12/2026), B2 shows currency (R$ 1.000,00), and C2 shows percentage (10%).",
        highlightedCells: ["A2", "B2", "C2"],
      },
      {
        id: "multiplicar-valor-e-percentual",
        captionPtBR:
          "2. Na célula D2, digite =B2*C2. O Excel multiplica 1000 por 0,10 automaticamente.",
        captionEnUS:
          "2. In cell D2, type =B2*C2. Excel multiplies 1000 by 0.10 automatically.",
        highlightedCells: ["B2", "C2"],
        activeTargetCell: "D2",
        formulaPreview: {
          ptBR: "=B2*C2",
          enUS: "=B2*C2",
        },
      },
      {
        id: "resultado-formatado-moeda",
        captionPtBR:
          "3. Ao confirmar, a célula D2 já aparece formatada em moeda: R$ 100,00.",
        captionEnUS:
          "3. After pressing Enter, cell D2 displays the formatted currency result: R$ 100,00.",
        highlightedCells: ["B2", "C2"],
        activeTargetCell: "D2",
        formulaPreview: {
          ptBR: "=B2*C2",
          enUS: "=B2*C2",
        },
        resultPreview: "R$ 100,00",
      },
    ],
  },
  playground: {
    type: "spreadsheet",
    prompt:
      "Tabela de Comissões: calcule na célula D2 o valor da comissão multiplicando o Valor (B2) pela Comissão % (C2).",
    columns: ["A", "B", "C", "D"],
    rows: 3,
    cells: [
      ...BASE_CELLS,
      {
        address: "D2",
        raw: "",
        displayFormat: "currency-brl",
        locked: false,
        editable: true,
      },
    ],
    targetCell: "D2",
    expectedValue: 100,
    numericTolerance: 0.01,
    requireFormula: true,
    hints: [
      "Não é preciso dividir por 100 porque a célula C2 (10%) já vale 0,10 internamente.",
      "Digite =B2*C2 na célula D2 e clique em Aplicar.",
    ],
    solution: {
      ptBR: "=B2*C2",
      enUS: "=B2*C2",
    },
    mobileQuickTokensPtBR: ["=", "B2", "*", "C2"],
    mobileQuickTokensEnUS: ["=", "B2", "*", "C2"],
  },
  commonErrors: [
    {
      code: "#VALOR!",
      cause:
        "Acontece quando alguém digita 'R$ 1000' como texto em vez de usar o formato de moeda, impedindo a multiplicação.",
      fix: "Digite apenas o número (1000) na célula e deixe a formatação aplicar o R$.",
    },
    {
      code: "Multiplicar 10 em vez de 10%",
      cause:
        "Escrever 10 em uma célula já formatada como porcentagem transforma o número em 1000% (10x maior).",
      fix: "Digite 10% (com o símbolo %) ou 0,10 quando a célula estiver formatada como porcentagem.",
    },
    {
      code: "Data exibida como ####",
      cause:
        "Quando a coluna está estreita demais para mostrar a data ou um valor em reais, o Excel exibe ####.",
      fix: "Alargue a coluna clicando duas vezes na divisória entre os cabeçalhos das colunas.",
    },
  ],
  suggestedQuestions: [
    "Por que 0,1 vira 10% quando aplico o formato de porcentagem?",
    "Posso digitar R$ direto na célula junto com o número?",
    "Por que às vezes aparece #### em células de data ou moeda no Excel?",
  ],
} satisfies Recipe;
