import { Lock } from "lucide-react";
import type { SpreadsheetCell } from "@/core/recipes/schema";

interface SpreadsheetGridPreviewProps {
  columns: string[];
  rows: number;
  cells: SpreadsheetCell[];
  highlightedCells?: string[];
  activeTargetCell?: string;
  formulaPreview?: string | null;
  resultPreview?: string;
  mode: "animation" | "challenge";
}

function formatCellValue(cell: SpreadsheetCell): string {
  if (cell.raw === "") {
    return "";
  }

  if (typeof cell.raw === "number") {
    switch (cell.displayFormat) {
      case "currency-brl":
        return new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(cell.raw);
      case "percent":
        return `${(cell.raw * 100).toLocaleString("pt-BR")}%`;
      default:
        return cell.raw.toLocaleString("pt-BR");
    }
  }

  return String(cell.raw);
}

function isNumericCell(cell: SpreadsheetCell | undefined): boolean {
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

export function SpreadsheetGridPreview({
  columns,
  rows,
  cells,
  highlightedCells = [],
  activeTargetCell,
  formulaPreview = null,
  resultPreview,
  mode,
}: SpreadsheetGridPreviewProps) {
  const cellMap = new Map(cells.map((cell) => [cell.address, cell]));

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[300px] border-collapse text-sm">
        <thead>
          <tr className="bg-surface-elevated text-text-muted">
            <th
              scope="col"
              className="w-11 border-b border-r border-border px-2 py-2 text-center font-mono text-xs font-medium"
            >
              #
            </th>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="border-b border-r border-border px-3 py-2 text-center font-mono text-xs font-semibold last:border-r-0"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, rowZeroIndex) => {
            const rowNumber = rowZeroIndex + 1;
            return (
              <tr key={rowNumber}>
                <th
                  scope="row"
                  className="border-b border-r border-border bg-surface-elevated px-2 py-2.5 text-center font-mono text-xs font-medium text-text-muted"
                >
                  {rowNumber}
                </th>
                {columns.map((column) => {
                  const address = `${column}${rowNumber}`;
                  const cell = cellMap.get(address);
                  const isHighlighted = highlightedCells.includes(address);
                  const isTarget = activeTargetCell === address;

                  if (mode === "challenge") {
                    const isLocked = cell?.locked ?? true;
                    return (
                      <td
                        key={address}
                        className={`border-b border-r border-border px-3 py-2.5 last:border-r-0 ${
                          isTarget
                            ? "bg-accent-soft/70 ring-2 ring-[var(--cell-target)] ring-inset"
                            : "bg-surface"
                        } ${
                          isNumericCell(cell)
                            ? "tabular-nums text-right"
                            : "text-left"
                        }`}
                      >
                        {isTarget ? (
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent">
                            <span>Célula {address} (alvo)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-text">
                            {isLocked ? (
                              <Lock
                                className="h-3 w-3 shrink-0 text-text-muted/60"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            ) : null}
                            <span>{cell ? formatCellValue(cell) : ""}</span>
                          </span>
                        )}
                      </td>
                    );
                  }

                  let displayValue = cell ? formatCellValue(cell) : "";
                  if (isTarget) {
                    if (resultPreview) {
                      displayValue = resultPreview;
                    } else if (formulaPreview) {
                      displayValue = formulaPreview;
                    }
                  }

                  const showingFormula =
                    isTarget && Boolean(formulaPreview) && !resultPreview;
                  const alignRight = isNumericCell(cell) && !showingFormula;

                  return (
                    <td
                      key={address}
                      className={`transition-cell border-b border-r border-border px-3 py-2.5 last:border-r-0 ${
                        alignRight ? "tabular-nums text-right" : "text-left"
                      } ${
                        isTarget
                          ? "bg-surface font-semibold text-accent ring-2 ring-[var(--cell-target)] ring-inset"
                          : isHighlighted
                            ? "bg-cell-highlight font-medium text-text"
                            : "bg-surface text-text"
                      } ${showingFormula ? "font-mono text-xs sm:text-sm" : ""}`}
                    >
                      {displayValue || (
                        <span className="text-text-muted/60">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
