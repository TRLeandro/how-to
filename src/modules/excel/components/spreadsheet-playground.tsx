"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  Lock,
  RotateCcw,
} from "lucide-react";
import type { SpreadsheetCell, SpreadsheetChallenge } from "@/core/recipes/schema";
import {
  markRecipeCompleted,
  type FormulaLocale,
} from "@/core/storage/user-state";
import {
  evaluateSpreadsheet,
  type EvaluateSpreadsheetResult,
} from "@/modules/excel/engine";
import {
  formatEvaluatedCellValue,
  isNumericCell,
} from "./cell-format";

interface SpreadsheetPlaygroundProps {
  recipeKey: string;
  challenge: SpreadsheetChallenge;
  locale: FormulaLocale;
}

function buildInitialEditableGrid(
  cells: readonly SpreadsheetCell[],
): Record<string, string | number> {
  const initial: Record<string, string | number> = {};
  for (const cell of cells) {
    if (cell.editable === true && !cell.locked) {
      initial[cell.address] = cell.raw;
    }
  }
  return initial;
}

export function SpreadsheetPlayground({
  recipeKey,
  challenge,
  locale,
}: SpreadsheetPlaygroundProps) {
  const editableCells = challenge.cells.filter(
    (cell) => cell.editable === true && !cell.locked,
  );
  const editableAddresses = editableCells.map((cell) => cell.address);
  const editableSet = new Set(editableAddresses);
  const cellMap = new Map(challenge.cells.map((cell) => [cell.address, cell]));

  const initialGrid = buildInitialEditableGrid(challenge.cells);

  const [gridValues, setGridValues] =
    useState<Record<string, string | number>>(initialGrid);
  const [selectedCell, setSelectedCell] = useState<string>(challenge.targetCell);
  const [formulaInput, setFormulaInput] = useState<string>(
    String(initialGrid[challenge.targetCell] ?? ""),
  );
  const [evaluation, setEvaluation] = useState<EvaluateSpreadsheetResult>(() =>
    evaluateSpreadsheet(initialGrid, editableAddresses, challenge),
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [visibleHintsCount, setVisibleHintsCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const quickTokens =
    locale === "pt-BR"
      ? challenge.mobileQuickTokensPtBR
      : challenge.mobileQuickTokensEnUS;

  const solutionText =
    locale === "pt-BR" ? challenge.solution.ptBR : challenge.solution.enUS;

  const applyFormula = (rawText: string) => {
    const targetAddr = editableSet.has(selectedCell)
      ? selectedCell
      : challenge.targetCell;

    const nextGrid: Record<string, string | number> = {
      ...gridValues,
      [targetAddr]: rawText,
    };

    const result = evaluateSpreadsheet(nextGrid, editableAddresses, challenge);
    setGridValues(nextGrid);
    setEvaluation(result);
    setHasSubmitted(true);
    setLockedNotice(null);

    if (result.challengeStatus === "COMPLETED") {
      markRecipeCompleted(recipeKey);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyFormula(formulaInput);
  };

  const handleSelectEditableCell = (address: string) => {
    setSelectedCell(address);
    setFormulaInput(String(gridValues[address] ?? ""));
    setLockedNotice(null);
    inputRef.current?.focus();
  };

  const handleClickLockedCell = (address: string) => {
    setLockedNotice(
      `Célula ${address} protegida. Use a célula ${challenge.targetCell} para digitar sua fórmula.`,
    );
  };

  const handleInsertQuickToken = (token: string) => {
    const input = inputRef.current;
    if (!input) {
      setFormulaInput((prev) => `${prev}${token}`);
      return;
    }

    const start = input.selectionStart ?? formulaInput.length;
    const end = input.selectionEnd ?? formulaInput.length;
    const nextValue =
      formulaInput.slice(0, start) + token + formulaInput.slice(end);
    const nextCursor = start + token.length;

    setFormulaInput(nextValue);

    window.requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(nextCursor, nextCursor);
      }
    });
  };

  const handleResetSpreadsheet = () => {
    const resetGrid = buildInitialEditableGrid(challenge.cells);
    setGridValues(resetGrid);
    setSelectedCell(challenge.targetCell);
    setFormulaInput(String(resetGrid[challenge.targetCell] ?? ""));
    setEvaluation(
      evaluateSpreadsheet(resetGrid, editableAddresses, challenge),
    );
    setHasSubmitted(false);
    setLockedNotice(null);
    inputRef.current?.focus();
  };

  const targetEval = evaluation.evaluatedCells[challenge.targetCell];
  const showStatusBanner =
    hasSubmitted && evaluation.challengeStatus !== "IDLE";

  return (
    <section
      aria-labelledby="playground-heading"
      className="space-y-5 border-b border-border py-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="playground-heading"
          className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold tracking-[-0.015em] text-text"
        >
          Mini-planilha do desafio
        </h2>
        <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 font-mono text-xs font-medium text-text-muted">
          Modo {locale === "pt-BR" ? "PT-BR" : "EN"}
        </span>
      </div>

      <p className="editorial-measure text-base text-text">
        {challenge.prompt}
      </p>

      <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface">
        {/* Barra de fórmulas (DESIGN.md §6.1 A) */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-elevated p-3 sm:flex-nowrap sm:px-4"
        >
          <div className="flex items-center gap-2">
            <span className="inline-flex min-h-9 min-w-10 items-center justify-center rounded-[8px] border border-border-strong bg-surface px-2.5 font-mono text-xs font-semibold text-text">
              <span className="sr-only">Célula ativa </span>
              {selectedCell}
            </span>
            <span
              aria-hidden="true"
              className="font-mono text-xs font-semibold text-text-muted"
            >
              fx
            </span>
          </div>

          <input
            ref={inputRef}
            type="text"
            aria-label="Barra de fórmulas"
            value={formulaInput}
            onChange={(event) => setFormulaInput(event.target.value)}
            placeholder={`Digite a fórmula, ex.: ${solutionText}`}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="min-h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3 font-mono text-sm text-text sm:text-base"
          />

          <button
            type="submit"
            className="transition-editorial inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover sm:w-auto"
          >
            Aplicar
          </button>
        </form>

        {/* Grade interativa (DESIGN.md §6.1 B) */}
        <div className="overflow-x-auto border-b border-border">
          <table
            aria-label="Grade interativa da mini-planilha"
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
                {challenge.columns.map((column) => (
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
              {Array.from({ length: challenge.rows }, (_, rowZeroIndex) => {
                const rowNumber = rowZeroIndex + 1;
                return (
                  <tr key={rowNumber}>
                    <th
                      scope="row"
                      className="border-b border-r border-border bg-surface-elevated px-2 py-2.5 text-center font-mono text-xs font-medium text-text-muted"
                    >
                      {rowNumber}
                    </th>
                    {challenge.columns.map((column) => {
                      const address = `${column}${rowNumber}`;
                      const cell = cellMap.get(address);
                      const isEditable = editableSet.has(address);
                      const isSelected = selectedCell === address;
                      const isTarget = challenge.targetCell === address;
                      const evaluated = evaluation.evaluatedCells[address];
                      const displayValue = formatEvaluatedCellValue(
                        evaluated,
                        cell,
                      );
                      const numericAlign = isNumericCell(cell);

                      if (isEditable) {
                        const hasError = Boolean(evaluated?.errorCode);
                        const isCompleted =
                          isTarget &&
                          hasSubmitted &&
                          evaluation.challengeStatus === "COMPLETED";

                        const cellToneClass = hasError
                          ? "bg-danger-soft text-danger ring-2 ring-[var(--danger)] ring-inset font-mono font-semibold"
                          : isCompleted
                            ? "bg-success-soft text-text ring-2 ring-[var(--success)] ring-inset font-semibold"
                            : isSelected
                              ? "bg-accent-soft/60 text-text ring-2 ring-[var(--cell-target)] ring-inset"
                              : "bg-surface text-text";

                        return (
                          <td
                            key={address}
                            className={`border-b border-r border-border p-0 last:border-r-0 ${cellToneClass}`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectEditableCell(address)}
                              aria-label={`Editar célula ${address}${
                                displayValue
                                  ? `, valor atual ${displayValue}`
                                  : " (vazia)"
                              }`}
                              className={`flex min-h-11 w-full cursor-pointer items-center px-3 py-2 text-sm ${
                                numericAlign && displayValue && !hasError
                                  ? "justify-end tabular-nums"
                                  : "justify-start"
                              }`}
                            >
                              {displayValue ? (
                                <span>{displayValue}</span>
                              ) : (
                                <span className="font-mono text-xs font-medium text-accent">
                                  Célula {address} (alvo)
                                </span>
                              )}
                            </button>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={address}
                          className="border-b border-r border-border bg-surface p-0 last:border-r-0"
                        >
                          <button
                            type="button"
                            onClick={() => handleClickLockedCell(address)}
                            aria-label={`Célula ${address} protegida${
                              displayValue ? `: ${displayValue}` : ""
                            }`}
                            className={`flex min-h-11 w-full cursor-default items-center gap-1.5 px-3 py-2 text-sm text-text ${
                              numericAlign
                                ? "justify-between tabular-nums"
                                : "justify-start"
                            }`}
                          >
                            <Lock
                              className="h-3 w-3 shrink-0 text-text-muted/60"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>{displayValue}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Controles internos, atalhos ao toque e feedback */}
        <div className="space-y-4 p-4 sm:p-5">
          {lockedNotice ? (
            <p
              aria-live="polite"
              className="rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 py-2.5 text-sm text-text"
            >
              {lockedNotice}
            </p>
          ) : null}

          {showStatusBanner ? (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start gap-2.5 rounded-[var(--radius-control)] border border-border p-4 text-sm text-text ${
                evaluation.challengeStatus === "COMPLETED"
                  ? "bg-success-soft"
                  : evaluation.challengeStatus === "ERROR"
                    ? "bg-danger-soft"
                    : "bg-warning-soft"
              }`}
            >
              {evaluation.challengeStatus === "COMPLETED" ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-success"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : evaluation.challengeStatus === "ERROR" ? (
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : evaluation.challengeStatus === "HARDCODED_VALUE" ? (
                <AlertTriangle
                  className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <HelpCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-warning"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}

              <div className="space-y-1">
                {evaluation.challengeStatus === "ERROR" &&
                targetEval?.errorCode ? (
                  <p className="font-semibold text-danger">
                    Erro{" "}
                    <code className="font-mono font-semibold">
                      {targetEval.errorCode}
                    </code>
                  </p>
                ) : evaluation.challengeStatus === "COMPLETED" ? (
                  <p className="font-semibold text-success">
                    Desafio concluído
                  </p>
                ) : evaluation.challengeStatus === "HARDCODED_VALUE" ? (
                  <p className="font-semibold text-warning">
                    Use uma fórmula em vez de digitar o resultado
                  </p>
                ) : (
                  <p className="font-semibold text-warning">
                    Quase lá — revise sua fórmula
                  </p>
                )}

                <p className="leading-relaxed text-text">
                  {evaluation.challengeStatus === "ERROR"
                    ? (targetEval?.errorHintPtBR ?? evaluation.feedbackMessage)
                    : evaluation.feedbackMessage}
                </p>

                {evaluation.challengeStatus === "COMPLETED" ? (
                  <p className="text-xs font-medium text-success">
                    Receita marcada como praticada no seu navegador.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Barra de atalhos ao toque (DESIGN.md §6.1 C) */}
          <div>
            <p className="text-xs font-medium text-text-muted">
              Atalhos rápidos ({locale === "pt-BR" ? "PT-BR" : "EN"}):
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {quickTokens.map((token, index) => (
                <button
                  key={`${token}-${index}`}
                  type="button"
                  onClick={() => handleInsertQuickToken(token)}
                  className="transition-editorial inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3 font-mono text-xs font-semibold text-text hover:border-border-strong active:bg-accent-soft sm:text-sm"
                >
                  {token}
                </button>
              ))}
            </div>
          </div>

          {/* Dicas, Gabarito e Reiniciar planilha separados (DESIGN.md §6.1 D) */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setVisibleHintsCount((prev) =>
                    prev < challenge.hints.length ? prev + 1 : 0,
                  )
                }
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 text-sm font-medium text-text hover:border-border-strong"
              >
                <Lightbulb
                  className="h-4 w-4 text-warning"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {visibleHintsCount === 0
                    ? "Ver dica"
                    : visibleHintsCount < challenge.hints.length
                      ? "Próxima dica"
                      : "Ocultar dicas"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowSolution((prev) => !prev)}
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface px-3.5 text-sm font-medium text-text-muted hover:border-border-strong hover:text-text"
              >
                <Eye
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>
                  {showSolution ? "Ocultar gabarito" : "Ver gabarito"}
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetSpreadsheet}
              className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface px-3.5 text-sm font-medium text-text-muted hover:border-border-strong hover:text-text"
            >
              <RotateCcw
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Reiniciar planilha</span>
            </button>
          </div>

          {visibleHintsCount > 0 ? (
            <ul className="space-y-2 rounded-[var(--radius-control)] border border-border bg-warning-soft p-4 text-sm text-text">
              {challenge.hints.slice(0, visibleHintsCount).map((hint, idx) => (
                <li key={hint}>
                  <strong className="font-semibold text-warning">
                    Dica {idx + 1}:
                  </strong>{" "}
                  {hint}
                </li>
              ))}
            </ul>
          ) : null}

          {showSolution ? (
            <div className="rounded-[var(--radius-control)] border border-border bg-success-soft p-4 text-sm text-text">
              <span className="font-semibold text-success">
                Fórmula esperada ({locale === "pt-BR" ? "PT-BR" : "EN"}):{" "}
              </span>
              <code className="font-mono font-semibold text-text">
                {solutionText}
              </code>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
