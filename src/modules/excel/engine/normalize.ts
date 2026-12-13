import { ExcelEvalError } from "./types";

export type CanonicalFunctionName =
  | "SUM"
  | "AVERAGE"
  | "MAX"
  | "MIN"
  | "COUNT"
  | "COUNTA"
  | "IF"
  | "SUMIF"
  | "COUNTIF"
  | "VLOOKUP"
  | "XLOOKUP"
  | "CONCAT";

const FUNCTION_ALIAS_MAP: Record<string, CanonicalFunctionName> = {
  SOMA: "SUM",
  SUM: "SUM",

  MEDIA: "AVERAGE",
  AVERAGE: "AVERAGE",

  MAXIMO: "MAX",
  MAX: "MAX",

  MINIMO: "MIN",
  MIN: "MIN",

  "CONT.NUM": "COUNT",
  COUNT: "COUNT",

  "CONT.VALORES": "COUNTA",
  COUNTA: "COUNTA",

  SE: "IF",
  IF: "IF",

  SOMASE: "SUMIF",
  SUMIF: "SUMIF",

  "CONT.SE": "COUNTIF",
  COUNTIF: "COUNTIF",

  PROCV: "VLOOKUP",
  VLOOKUP: "VLOOKUP",

  PROCX: "XLOOKUP",
  XLOOKUP: "XLOOKUP",

  CONCAT: "CONCAT",
  CONCATENAR: "CONCAT",
  CONCATENATE: "CONCAT",
};

const STRICT_ENGLISH_FUNCTION_NAMES = new Set<string>([
  "SUM",
  "AVERAGE",
  "MAX",
  "MIN",
  "COUNT",
  "COUNTA",
  "IF",
  "SUMIF",
  "COUNTIF",
  "VLOOKUP",
  "XLOOKUP",
  "CONCATENATE",
]);

const UNSUPPORTED_EXCEL_FUNCTIONS = new Set<string>([
  "INDIRETO",
  "INDIRECT",
  "HOJE",
  "TODAY",
  "AGORA",
  "NOW",
  "INDICE",
  "INDEX",
  "CORRESP",
  "MATCH",
  "PROCH",
  "HLOOKUP",
  "ESQUERDA",
  "LEFT",
  "DIREITA",
  "RIGHT",
  "EXT.TEXTO",
  "MID",
  "ARRUMAR",
  "TRIM",
  "MAIUSCULA",
  "UPPER",
  "MINUSCULA",
  "LOWER",
  "NUM.CARACT",
  "LEN",
  "DATA",
  "DATE",
  "ANO",
  "YEAR",
  "MES",
  "MONTH",
  "DIA",
  "DAY",
  "ARRED",
  "ROUND",
  "SEERRO",
  "IFERROR",
  "E",
  "AND",
  "OU",
  "OR",
  "NAO",
  "NOT",
  "SOMASES",
  "SUMIFS",
  "CONT.SES",
  "COUNTIFS",
  "DESLOC",
  "OFFSET",
  "TRANSPOR",
  "TRANSPOSE",
  "UNICO",
  "UNIQUE",
  "FILTRO",
  "FILTER",
]);

const CELL_REF_REGEX = /^\$?([A-Za-z]+)\$?([1-9][0-9]*)$/;
const NUMERIC_TEXT_REGEX = /^[+-]?\d+(?:[.,]\d+)?$/;
const MAX_RANGE_CELLS = 2500;

export function parseNumericText(raw: string): number | null {
  const trimmed = raw.trim();
  if (!NUMERIC_TEXT_REGEX.test(trimmed)) {
    return null;
  }
  const parsed = Number.parseFloat(trimmed.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

export function stripAccentsUpper(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
}

export function isStrictEnglishFunctionName(rawName: string): boolean {
  return STRICT_ENGLISH_FUNCTION_NAMES.has(stripAccentsUpper(rawName));
}

export function resolveFunctionName(rawName: string): CanonicalFunctionName {
  const normalized = stripAccentsUpper(rawName);
  const canonical = FUNCTION_ALIAS_MAP[normalized];
  if (canonical) {
    return canonical;
  }

  if (UNSUPPORTED_EXCEL_FUNCTIONS.has(normalized)) {
    throw new ExcelEvalError(
      "#NOME?",
      `A função "${rawName.toUpperCase()}" existe no Excel, mas não está disponível neste simulador. Use uma das funções suportadas pela receita.`,
    );
  }

  throw new ExcelEvalError(
    "#NOME?",
    `Função "${rawName}" não reconhecida. Confira a ortografia em PT-BR (ex.: SOMA, MÉDIA, SE) ou EN (ex.: SUM, AVERAGE, IF).`,
  );
}

export function parseBooleanLiteral(rawName: string): boolean | null {
  const normalized = stripAccentsUpper(rawName);
  if (normalized === "VERDADEIRO" || normalized === "TRUE") {
    return true;
  }
  if (normalized === "FALSO" || normalized === "FALSE") {
    return false;
  }
  return null;
}

export function hasAbsoluteMarker(ref: string): boolean {
  return ref.includes("$");
}

export function normalizeCellAddress(ref: string): string {
  const match = CELL_REF_REGEX.exec(ref.trim());
  if (!match) {
    throw new ExcelEvalError(
      "#REF!",
      `Referência de célula inválida: "${ref}". Use coluna em letras e linha numérica a partir de 1 (ex.: B2).`,
    );
  }
  const col = match[1]!.toUpperCase();
  const row = match[2]!;
  return `${col}${row}`;
}

export function columnToNumber(col: string): number {
  let result = 0;
  const upper = col.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64);
  }
  return result;
}

export function numberToColumn(num: number): string {
  let current = num;
  let col = "";
  while (current > 0) {
    const remainder = (current - 1) % 26;
    col = String.fromCharCode(65 + remainder) + col;
    current = Math.floor((current - 1) / 26);
  }
  return col;
}

export function parseCellCoords(ref: string): {
  col: number;
  row: number;
  address: string;
} {
  const address = normalizeCellAddress(ref);
  const match = /^([A-Z]+)([1-9][0-9]*)$/.exec(address);
  if (!match) {
    throw new ExcelEvalError("#REF!", `Endereço de célula inválido: "${ref}".`);
  }
  return {
    col: columnToNumber(match[1]!),
    row: Number.parseInt(match[2]!, 10),
    address,
  };
}

export function expandRangeMatrix(startRef: string, endRef: string): string[][] {
  const start = parseCellCoords(startRef);
  const end = parseCellCoords(endRef);

  const minRow = Math.min(start.row, end.row);
  const maxRow = Math.max(start.row, end.row);
  const minCol = Math.min(start.col, end.col);
  const maxCol = Math.max(start.col, end.col);

  const totalCells = (maxRow - minRow + 1) * (maxCol - minCol + 1);
  if (totalCells > MAX_RANGE_CELLS) {
    throw new ExcelEvalError(
      "#REF!",
      "O intervalo selecionado é grande demais para a mini-planilha.",
    );
  }

  const matrix: string[][] = [];
  for (let r = minRow; r <= maxRow; r++) {
    const rowAddresses: string[] = [];
    for (let c = minCol; c <= maxCol; c++) {
      rowAddresses.push(`${numberToColumn(c)}${r}`);
    }
    matrix.push(rowAddresses);
  }
  return matrix;
}

export function expandRange(startRef: string, endRef: string): string[] {
  return expandRangeMatrix(startRef, endRef).flat();
}
