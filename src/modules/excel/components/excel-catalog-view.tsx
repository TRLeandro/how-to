"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FolderOpen,
  Search,
  X,
} from "lucide-react";
import { LEVEL_LABELS } from "@/core/recipes/labels";
import type { Recipe } from "@/core/recipes/schema";
import {
  getServerUserStateSnapshot,
  getUserStateSnapshot,
  subscribeUserState,
  toggleRecipeFavorite,
  toRecipeStateKey,
  type LocalUserState,
} from "@/core/storage/user-state";
import type { PublicSubdomainConfig } from "@/core/subdomains/types";
import {
  filterExcelRecipes,
  type ExcelCatalogFilter,
} from "@/modules/excel/catalog/search";

interface ExcelCatalogViewProps {
  config: PublicSubdomainConfig;
  recipes: Recipe[];
}

const FILTER_OPTIONS: ReadonlyArray<{
  value: ExcelCatalogFilter;
  label: string;
}> = [
  { value: "ALL", label: "Todas" },
  { value: "PRIMEIROS_PASSOS", label: "Primeiros Passos" },
  { value: "BASICO", label: "Básicas" },
  { value: "FAVORITAS", label: "Favoritas" },
];

const SUGGESTED_SEARCH_TERMS = ["SOMA", "MÉDIA", "porcentagem", "travar"];

export function ExcelCatalogView({ config, recipes }: ExcelCatalogViewProps) {
  const userState = useSyncExternalStore<LocalUserState>(
    subscribeUserState,
    getUserStateSnapshot,
    getServerUserStateSnapshot,
  );

  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<ExcelCatalogFilter>("ALL");

  const categoryMap = new Map(
    config.categories.map((category) => [category.id, category.label]),
  );
  const categoryLabels = Object.fromEntries(categoryMap);

  const filteredRecipes = filterExcelRecipes(recipes, {
    query,
    filter: activeFilter,
    favorites: userState.favorites,
    categoryLabels,
  });

  const handleClearSearch = () => {
    setQuery("");
  };

  const handleClearFilters = () => {
    setQuery("");
    setActiveFilter("ALL");
  };

  const handleApplySuggestedTerm = (term: string) => {
    setQuery(term);
    setActiveFilter("ALL");
  };

  const isEmptyFavoritesWithoutQuery =
    filteredRecipes.length === 0 &&
    activeFilter === "FAVORITAS" &&
    query.trim() === "";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="space-y-4 pb-8">
        <h1 className="font-serif text-[clamp(1.875rem,1.4rem+1.8vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-text">
          {config.brandName}
        </h1>
        <p className="editorial-measure text-lg text-text">{config.tagline}</p>
        <p className="editorial-measure text-base text-text-muted">
          {config.description}
        </p>
      </section>

      <section
        aria-labelledby="categories-heading"
        className="border-t border-border py-8"
      >
        <div className="flex items-center gap-2.5">
          <FolderOpen
            className="h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <h2
            id="categories-heading"
            className="font-serif text-2xl font-semibold tracking-tight text-text"
          >
            Trilhas de receitas
          </h2>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {config.categories.map((category) => {
            const hasPublishedRecipes = recipes.some(
              (recipe) => recipe.categoryId === category.id,
            );

            return (
              <article
                key={category.id}
                className="rounded-[var(--radius-card)] border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-text">
                    {category.label}
                  </h3>
                  {!hasPublishedRecipes ? (
                    <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-text-muted">
                      Chega na Sprint 3
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                  {category.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="recipes-heading"
        className="space-y-6 border-t border-border pt-8"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BookOpen
              className="h-5 w-5 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2
              id="recipes-heading"
              className="font-serif text-2xl font-semibold tracking-tight text-text"
            >
              Receitas disponíveis
            </h2>
          </div>

          <span
            aria-live="polite"
            className="text-sm font-medium text-text-muted"
          >
            Mostrando {filteredRecipes.length} de {recipes.length}{" "}
            {recipes.length === 1 ? "receita" : "receitas"}
          </span>
        </div>

        {/* Busca e filtros (DESIGN.md §6.2 A & B) */}
        <div className="space-y-4 rounded-[var(--radius-card)] border border-border bg-surface p-4 sm:p-5">
          <div className="space-y-2">
            <label
              htmlFor="excel-catalog-search"
              className="block text-sm font-semibold text-text"
            >
              O que você quer fazer no Excel?
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-text-muted"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="excel-catalog-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: somar coluna, média, porcentagem, travar célula, máximo"
                className="min-h-12 w-full rounded-[var(--radius-control)] border border-border-strong bg-surface py-2.5 pl-10 pr-12 text-base text-text"
              />
              {query.length > 0 ? (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Limpar busca"
                  className="transition-editorial absolute right-1 inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-text-muted hover:text-text"
                >
                  <X
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              ) : null}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filtrar receitas"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(option.value)}
                  className={`transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium ${
                    isActive
                      ? "border-accent bg-accent text-accent-contrast"
                      : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text"
                  }`}
                >
                  {option.value === "FAVORITAS" ? (
                    <Bookmark
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.75}
                      fill={isActive ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade de receitas ou estados vazios orientativos (DESIGN.md §6.2 D) */}
        {isEmptyFavoritesWithoutQuery ? (
          <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface p-6 sm:p-8">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface-elevated text-accent">
              <Bookmark
                className="h-5 w-5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl font-semibold text-text">
                Nenhuma receita favorita ainda
              </h3>
              <p className="editorial-measure text-sm leading-relaxed text-text-muted">
                Você ainda não favoritou nenhuma receita. Abra qualquer receita e
                clique em Favoritar para encontrá-la rápido aqui.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearFilters}
              className="transition-editorial inline-flex min-h-11 cursor-pointer items-center rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
            >
              Ver todas as receitas
            </button>
          </div>
        ) : filteredRecipes.length === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface p-6 sm:p-8">
            <div className="space-y-1.5">
              <h3 className="font-serif text-xl font-semibold text-text">
                Nenhuma receita encontrada
              </h3>
              <p className="editorial-measure text-sm leading-relaxed text-text-muted">
                Não encontramos nenhuma receita para os termos e filtros atuais.
                Experimente buscar por uma tarefa ou função abaixo:
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SUGGESTED_SEARCH_TERMS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleApplySuggestedTerm(term)}
                  className="transition-editorial inline-flex min-h-11 cursor-pointer items-center rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 text-sm font-medium text-text hover:border-border-strong"
                >
                  {term}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleClearFilters}
              className="transition-editorial inline-flex min-h-11 cursor-pointer items-center rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-text-muted hover:border-border-strong hover:text-text"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredRecipes.map((recipe) => {
              const categoryLabel =
                categoryMap.get(recipe.categoryId) ?? recipe.categoryId;
              const syntaxExample =
                recipe.explanation.syntax?.ptBR ??
                (recipe.formulaName
                  ? `=${recipe.formulaName.ptBR}(...)`
                  : null);
              const stateKey = toRecipeStateKey(recipe.subdomain, recipe.slug);
              const isFavorite = userState.favorites.includes(stateKey);
              const isCompleted = userState.completedRecipes.includes(stateKey);

              return (
                <article
                  key={recipe.slug}
                  className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-border bg-surface p-6"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-border bg-accent-soft px-3 py-0.5 text-xs font-medium text-accent">
                          {categoryLabel}
                        </span>
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-success-soft px-2.5 py-0.5 text-xs font-semibold text-success">
                            <CheckCircle2
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>Praticada</span>
                          </span>
                        ) : null}
                        {isFavorite ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-medium text-accent">
                            <Bookmark
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={1.75}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            <span>Favorita</span>
                          </span>
                        ) : null}
                      </div>

                      <span className="text-xs font-medium text-text-muted">
                        {LEVEL_LABELS[recipe.level]}
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold tracking-tight text-text">
                      {recipe.title}
                    </h3>

                    {syntaxExample ? (
                      <div>
                        <code className="inline-block rounded-md border border-border bg-surface-elevated px-2.5 py-1 font-mono text-sm font-medium text-accent">
                          {syntaxExample}
                        </code>
                      </div>
                    ) : null}

                    <p className="text-sm leading-relaxed text-text-muted">
                      {recipe.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/receitas/${recipe.slug}`}
                      className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-accent-contrast no-underline hover:bg-accent-hover"
                    >
                      <span>Abrir receita</span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleRecipeFavorite(stateKey)}
                      aria-pressed={isFavorite}
                      aria-label={
                        isFavorite
                          ? `Remover "${recipe.title}" dos favoritos`
                          : `Favoritar "${recipe.title}"`
                      }
                      className={`transition-editorial inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border px-3 text-xs font-medium ${
                        isFavorite
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text"
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        fill={isFavorite ? "currentColor" : "none"}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
