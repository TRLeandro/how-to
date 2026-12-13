"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
} from "lucide-react";
import { LEVEL_LABELS } from "@/core/recipes/labels";
import type { Recipe } from "@/core/recipes/schema";
import {
  getServerUserStateSnapshot,
  getUserStateSnapshot,
  subscribeUserState,
  toggleRecipeFavorite,
  toRecipeStateKey,
  writeStoredFormulaLocale,
  type FormulaLocale,
  type LocalUserState,
} from "@/core/storage/user-state";
import { RecipeAnimationPlayer } from "./recipe-animation-player";
import { RecipeCommonErrors } from "./recipe-common-errors";
import { SpreadsheetPlayground } from "./spreadsheet-playground";

interface RecipeViewProps {
  recipe: Recipe;
  categoryLabel: string;
}

export function RecipeView({ recipe, categoryLabel }: RecipeViewProps) {
  const userState = useSyncExternalStore<LocalUserState>(
    subscribeUserState,
    getUserStateSnapshot,
    getServerUserStateSnapshot,
  );

  const locale = userState.formulaLocale;
  const recipeKey = toRecipeStateKey(recipe.subdomain, recipe.slug);
  const isFavorite = userState.favorites.includes(recipeKey);
  const isCompleted = userState.completedRecipes.includes(recipeKey);

  const handleSelectLocale = (nextLocale: FormulaLocale) => {
    writeStoredFormulaLocale(nextLocale);
  };

  const handleToggleFavorite = () => {
    toggleRecipeFavorite(recipeKey);
  };

  const syntaxText = recipe.explanation.syntax
    ? locale === "pt-BR"
      ? recipe.explanation.syntax.ptBR
      : recipe.explanation.syntax.enUS
    : null;

  const spreadsheetPlayground =
    recipe.playground.type === "spreadsheet" ? recipe.playground : null;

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
            {isCompleted ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-success-soft px-3 py-1 text-xs font-semibold text-success">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Praticada</span>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-pressed={isFavorite}
              className={`transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] border px-3.5 text-xs font-semibold ${
                isFavorite
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text"
              }`}
            >
              <Bookmark
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                fill={isFavorite ? "currentColor" : "none"}
                aria-hidden="true"
              />
              <span>
                {isFavorite ? "Remover dos favoritos" : "Favoritar receita"}
              </span>
            </button>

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

      {/* Bloco 3 — Mini-Planilha Interativa */}
      {spreadsheetPlayground ? (
        <SpreadsheetPlayground
          key={recipeKey}
          recipeKey={recipeKey}
          challenge={spreadsheetPlayground}
          locale={locale}
        />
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
