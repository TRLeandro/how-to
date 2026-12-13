import type { CellDisplayFormat, SpreadsheetCell } from "@/core/recipes/schema";
import type { EvaluatedCell } from "@/modules/excel/engine";

function formatDateBr(raw: string | number): string {
  if (typeof raw === "string") {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
    if (isoMatch) {
      return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
    }
    return raw;
  }

  if (typeof raw === "number" && Number.isFinite(raw)) {
    const baseMs = Date.UTC(1899, 11, 30);
    const date = new Date(baseMs + Math.round(raw) * 86_400_000);
    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const year = date.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }

  return String(raw);
}

export function formatSpreadsheetNumber(
  num: number,
  displayFormat?: CellDisplayFormat,
): string {
  switch (displayFormat) {
    case "currency-brl":
      return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      })
        .format(num)
        .replace(/\u00a0/g, " ");
    case "percent":
      return `${(num * 100).toLocaleString("pt-BR")}%`;
    case "date-br":
      return formatDateBr(num);
    default:
      return num.toLocaleString("pt-BR");
  }
}

export function formatCellValue(cell: SpreadsheetCell): string {
  if (cell.raw === "") {
    return "";
  }

  if (cell.displayFormat === "date-br") {
    return formatDateBr(cell.raw);
  }

  if (typeof cell.raw === "number") {
    return formatSpreadsheetNumber(cell.raw, cell.displayFormat);
  }

  return String(cell.raw);
}

export function formatEvaluatedCellValue(
  evaluated: EvaluatedCell | undefined,
  cell: SpreadsheetCell | undefined,
): string {
  if (!evaluated) {
    return cell ? formatCellValue(cell) : "";
  }
  if (evaluated.errorCode) {
    return evaluated.errorCode;
  }
  if (cell?.displayFormat === "date-br" && evaluated.displayValue !== "") {
    return formatDateBr(evaluated.numericValue ?? evaluated.displayValue);
  }
  if (evaluated.numericValue !== undefined) {
    return formatSpreadsheetNumber(evaluated.numericValue, cell?.displayFormat);
  }
  return evaluated.displayValue;
}

export function isNumericCell(cell: SpreadsheetCell | undefined): boolean {
  if (!cell) {
    return false;
  }
  return (
    typeof cell.raw === "number" ||
    cell.displayFormat === "currency-brl" ||
    cell.displayFormat === "number" ||
    cell.displayFormat === "percent"
  );
}
