"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  MessageSquare,
} from "lucide-react";
import { LEVEL_LABELS } from "@/core/recipes/labels";
import type { Recipe } from "@/core/recipes/schema";
import {
  getStoredFormulaLocale,
  subscribeUserState,
  writeStoredFormulaLocale,
  type FormulaLocale,
} from "@/core/storage/user-state";
import { RecipeAnimationPlayer } from "./recipe-animation-player";
import { RecipeCommonErrors } from "./recipe-common-errors";
import { SpreadsheetGridPreview } from "./spreadsheet-grid-preview";

interface RecipeViewProps {
  recipe: Recipe;
  categoryLabel: string;
}

export function RecipeView({ recipe, categoryLabel }: RecipeViewProps) {
  const locale = useSyncExternalStore<FormulaLocale>(
    subscribeUserState,
    getStoredFormulaLocale,
    () => "pt-BR",
  );

  const [visibleHintsCount, setVisibleHintsCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const handleSelectLocale = (nextLocale: FormulaLocale) => {
    writeStoredFormulaLocale(nextLocale);
  };

  const syntaxText = recipe.explanation.syntax
    ? locale === "pt-BR"
      ? recipe.explanation.syntax.ptBR
      : recipe.explanation.syntax.enUS
    : null;

  const spreadsheetPlayground =
    recipe.playground.type === "spreadsheet" ? recipe.playground : null;

  const quickTokens = spreadsheetPlayground
    ? locale === "pt-BR"
      ? spreadsheetPlayground.mobileQuickTokensPtBR
      : spreadsheetPlayground.mobileQuickTokensEnUS
    : [];

  const solutionText = spreadsheetPlayground
    ? locale === "pt-BR"
      ? spreadsheetPlayground.solution.ptBR
      : spreadsheetPlayground.solution.enUS
    : "";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Trilha e cabeçalho */}
      <nav
        aria-label="Trilha da receita"
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-muted"
      >
        <Link
          href="/"
          className="transition-editorial inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] pr-2 font-medium text-accent no-underline hover:underline"
        >
          <ArrowLeft
            className="h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Catálogo How to Excel</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span>{categoryLabel}</span>
      </nav>

      <header className="space-y-5 border-b border-border pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
              {categoryLabel}
            </span>
            <span className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs font-medium text-text-muted">
              {LEVEL_LABELS[recipe.level]}
            </span>
          </div>

          <div
            role="group"
            aria-label="Idioma da fórmula"
            className="inline-flex rounded-[var(--radius-control)] border border-border bg-surface-elevated p-1"
          >
            <button
              type="button"
              onClick={() => handleSelectLocale("pt-BR")}
              aria-pressed={locale === "pt-BR"}
              className={`transition-editorial min-h-11 min-w-14 cursor-pointer rounded-[8px] px-3 text-xs font-semibold ${
                locale === "pt-BR"
                  ? "bg-accent text-accent-contrast"
                  : "text-text-muted hover:text-text"
              }`}
            >
              PT-BR
            </button>
            <button
              type="button"
              onClick={() => handleSelectLocale("en-US")}
              aria-pressed={locale === "en-US"}
              className={`transition-editorial min-h-11 min-w-14 cursor-pointer rounded-[8px] px-3 text-xs font-semibold ${
                locale === "en-US"
                  ? "bg-accent text-accent-contrast"
                  : "text-text-muted hover:text-text"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="font-serif text-[clamp(1.875rem,1.4rem+1.8vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-text">
            {recipe.title}
          </h1>
          <p className="editorial-measure text-base leading-relaxed text-text-muted sm:text-lg">
            {recipe.shortDescription}
          </p>
        </div>

        {syntaxText ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-text-muted">
            <span>
              Fórmula no idioma {locale === "pt-BR" ? "PT-BR" : "EN"}:
            </span>
            <code className="rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-sm font-semibold text-accent">
              {syntaxText}
            </code>
          </div>
        ) : null}
      </header>

      {/* Bloco 1 — Explicação Direta */}
      <section
        aria-labelledby="explanation-heading"
        className="space-y-5 border-b border-border py-8"
      >
        <h2
          id="explanation-heading"
          className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold tracking-[-0.015em] text-text"
        >
          Quando usar e o que lembrar
        </h2>

        <p className="editorial-measure text-base leading-relaxed text-text">
          {recipe.explanation.whenToUse}
        </p>

        {syntaxText ? (
          <div className="rounded-[var(--radius-card)] border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Sintaxe (
              {locale === "pt-BR" ? "Excel em Português" : "Excel in English"})
            </p>
            <p className="mt-2">
              <code className="inline-block rounded-md border border-border bg-surface-elevated px-3 py-1.5 font-mono text-base font-semibold text-accent">
                {syntaxText}
              </code>
            </p>
            <p className="mt-2.5 text-sm text-text-muted">
              {locale === "pt-BR"
                ? "No Excel em português, use dois-pontos (:) para intervalos contínuos e ponto e vírgula (;) quando precisar separar argumentos."
                : "In English Excel, use colon (:) for continuous ranges and comma (,) when separating multiple arguments."}
            </p>
          </div>
        ) : null}

        <ul className="space-y-2.5 pt-1">
          {recipe.explanation.keyTakeaways.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 text-sm text-text"
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="editorial-measure leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Bloco 2 — Animação Passo a Passo das Células */}
      <RecipeAnimationPlayer animation={recipe.animation} locale={locale} />

      {/* Bloco 3 — Prévia Estruturada da Mini-Planilha (Sprint 2) */}
      {spreadsheetPlayground ? (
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
            <span className="rounded-full border border-border bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
              Motor interativo na Sprint 2
            </span>
          </div>

          <p className="editorial-measure text-base text-text">
            {spreadsheetPlayground.prompt}
          </p>

          <div className="rounded-[var(--radius-card)] border border-border bg-surface p-4 sm:p-5">
            <div className="overflow-hidden rounded-[var(--radius-control)] border border-border">
              <SpreadsheetGridPreview
                mode="challenge"
                columns={spreadsheetPlayground.columns}
                rows={spreadsheetPlayground.rows}
                cells={spreadsheetPlayground.cells}
                activeTargetCell={spreadsheetPlayground.targetCell}
              />
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <p className="text-xs font-medium text-text-muted">
                  Atalhos rápidos previstos no celular (
                  {locale === "pt-BR" ? "PT-BR" : "EN"}):
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {quickTokens.map((token) => (
                    <span
                      key={token}
                      className="inline-flex min-h-9 items-center rounded-md border border-border bg-surface-elevated px-2.5 font-mono text-xs font-semibold text-text"
                    >
                      {token}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleHintsCount((prev) =>
                      prev < spreadsheetPlayground.hints.length ? prev + 1 : 0,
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
                      : visibleHintsCount < spreadsheetPlayground.hints.length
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

              {visibleHintsCount > 0 ? (
                <ul className="space-y-2 rounded-[var(--radius-control)] border border-border bg-warning-soft p-4 text-sm text-text">
                  {spreadsheetPlayground.hints
                    .slice(0, visibleHintsCount)
                    .map((hint, idx) => (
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

              <p className="rounded-[var(--radius-control)] border border-border bg-accent-soft px-4 py-3 text-sm text-text">
                <strong>Aviso transparente:</strong> na Sprint 1 esta grade
                mostra a estrutura protegida do desafio (células bloqueadas vs.
                célula-alvo{" "}
                <code className="font-mono">
                  {spreadsheetPlayground.targetCell}
                </code>
                ). A digitação direta na célula com avaliação automática
                PT-BR/EN entra na Sprint 2.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Erros comuns (RN-06) */}
      <RecipeCommonErrors commonErrors={recipe.commonErrors} />

      {/* Perguntas sugeridas para o futuro Helper IA */}
      <section aria-labelledby="questions-heading" className="space-y-4 pt-8">
        <div className="flex items-center gap-2.5">
          <MessageSquare
            className="h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <h2
            id="questions-heading"
            className="font-serif text-xl font-semibold tracking-tight text-text"
          >
            Dúvidas frequentes sobre esta receita
          </h2>
        </div>

        <p className="text-sm text-text-muted">
          Perguntas preparadas para o Helper IA contextual que será conectado na
          Sprint 3:
        </p>

        <ul className="grid gap-2.5 sm:grid-cols-2">
          {recipe.suggestedQuestions.map((question) => (
            <li
              key={question}
              className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface p-3.5 text-sm text-text"
            >
              <HelpCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{question}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
