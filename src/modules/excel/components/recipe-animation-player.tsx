"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import type { Recipe } from "@/core/recipes/schema";
import type { FormulaLocale } from "@/core/storage/user-state";
import { SpreadsheetGridPreview } from "./spreadsheet-grid-preview";

interface RecipeAnimationPlayerProps {
  animation: Recipe["animation"];
  locale: FormulaLocale;
}

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function RecipeAnimationPlayer({
  animation,
  locale,
}: RecipeAnimationPlayerProps) {
  const prefersReducedMotion = useSyncExternalStore<boolean>(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false,
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const steps = animation.steps;
  const activeStep = steps[stepIndex] ?? steps[0];

  useEffect(() => {
    if (!isPlaying || steps.length <= 1 || stepIndex >= steps.length - 1) {
      return;
    }

    const delayMs = prefersReducedMotion ? 2200 : 1800;
    const timer = window.setTimeout(() => {
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      if (nextIndex >= steps.length - 1) {
        setIsPlaying(false);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, prefersReducedMotion, steps.length]);

  const handlePrevStep = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextStep = () => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleResetAnimation = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  };

  const activeFormulaText = activeStep?.formulaPreview
    ? locale === "pt-BR"
      ? activeStep.formulaPreview.ptBR
      : activeStep.formulaPreview.enUS
    : null;

  const activeCaption = activeStep
    ? locale === "pt-BR"
      ? activeStep.captionPtBR
      : activeStep.captionEnUS
    : "";

  return (
    <section
      aria-labelledby="animation-heading"
      className="space-y-5 border-b border-border py-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="animation-heading"
          className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold tracking-[-0.015em] text-text"
        >
          Animação passo a passo nas células
        </h2>
        <span className="text-sm font-medium text-text-muted">
          Passo {stepIndex + 1} de {steps.length}
        </span>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface">
        <div className="flex items-center gap-3 border-b border-border bg-surface-elevated px-4 py-2.5">
          <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-xs font-semibold text-text-muted">
            fx
          </span>
          <code className="min-w-0 flex-1 truncate font-mono text-sm text-text">
            {activeFormulaText ??
              (activeStep?.activeTargetCell
                ? `Aguardando fórmula na célula ${activeStep.activeTargetCell}...`
                : "Observe as células destacadas abaixo")}
          </code>
        </div>

        <SpreadsheetGridPreview
          mode="animation"
          columns={animation.columns}
          rows={animation.rows}
          cells={animation.cellsSnapshot}
          highlightedCells={activeStep?.highlightedCells ?? []}
          activeTargetCell={activeStep?.activeTargetCell}
          formulaPreview={activeFormulaText}
          resultPreview={activeStep?.resultPreview}
        />

        <div className="space-y-4 border-t border-border bg-surface p-4 sm:p-5">
          <p
            aria-live="polite"
            className="editorial-measure text-sm font-medium leading-relaxed text-text sm:text-base"
          >
            {activeCaption}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={stepIndex === 0}
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3 text-sm font-medium text-text hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Anterior</span>
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
              >
                {isPlaying ? (
                  <>
                    <Pause
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Pausar</span>
                  </>
                ) : (
                  <>
                    <Play
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Reproduzir</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                disabled={stepIndex >= steps.length - 1}
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3 text-sm font-medium text-text hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span>Próximo</span>
                <ChevronRight
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={handleResetAnimation}
                className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface px-3 text-sm font-medium text-text-muted hover:border-border-strong hover:text-text"
              >
                <RotateCcw
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Reiniciar</span>
              </button>
            </div>

            <div
              className="flex items-center gap-1.5"
              aria-label="Etapas da animação"
            >
              {steps.map((step, index) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(index);
                  }}
                  aria-label={`Ir para o passo ${index + 1}`}
                  aria-current={index === stepIndex ? "step" : undefined}
                  className={`transition-editorial min-h-11 min-w-11 cursor-pointer rounded-[var(--radius-control)] border text-xs font-semibold ${
                    index === stepIndex
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-surface text-text-muted hover:border-border-strong"
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
