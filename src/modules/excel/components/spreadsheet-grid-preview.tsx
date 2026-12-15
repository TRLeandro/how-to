import type { SpreadsheetCell } from "@/core/recipes/schema";
import { formatCellValue, isNumericCell } from "./cell-format";

interface SpreadsheetGridPreviewProps {
  columns: string[];
  rows: number;
  cells: SpreadsheetCell[];
  highlightedCells?: string[];
  activeTargetCell?: string;
  formulaPreview?: string | null;
  resultPreview?: string;
}

export function SpreadsheetGridPreview({
  columns,
  rows,
  cells,
  highlightedCells = [],
  activeTargetCell,
  formulaPreview = null,
  resultPreview,
}: SpreadsheetGridPreviewProps) {
  const cellMap = new Map(cells.map((cell) => [cell.address, cell]));

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Prévia animada da planilha"
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)]"
    >
      <table
        aria-label="Prévia animada da planilha"
        className="w-full min-w-[300px] border-collapse text-sm"
      >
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
