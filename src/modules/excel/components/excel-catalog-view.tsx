import Link from "next/link";
import { ArrowRight, BookOpen, FolderOpen, Sparkles } from "lucide-react";
import { LEVEL_LABELS } from "@/core/recipes/labels";
import type { Recipe } from "@/core/recipes/schema";
import type { PublicSubdomainConfig } from "@/core/subdomains/types";

interface ExcelCatalogViewProps {
  config: PublicSubdomainConfig;
  recipes: Recipe[];
}

export function ExcelCatalogView({ config, recipes }: ExcelCatalogViewProps) {
  const categoryMap = new Map(
    config.categories.map((category) => [category.id, category.label]),
  );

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
          {config.categories.map((category) => (
            <article
              key={category.id}
              className="rounded-[var(--radius-card)] border border-border bg-surface p-5"
            >
              <h3 className="text-base font-semibold text-text">
                {category.label}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-text-muted">
                {category.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="recipes-heading"
        className="border-t border-border pt-8"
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
          <span className="text-sm text-text-muted">
            {recipes.length}{" "}
            {recipes.length === 1
              ? "receita piloto publicada"
              : "receitas publicadas"}
          </span>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {recipes.map((recipe) => {
            const categoryLabel =
              categoryMap.get(recipe.categoryId) ?? recipe.categoryId;
            const syntaxExample =
              recipe.explanation.syntax?.ptBR ??
              (recipe.formulaName ? `=${recipe.formulaName.ptBR}(...)` : null);

            return (
              <article
                key={recipe.slug}
                className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-border bg-surface p-6"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-border bg-accent-soft px-3 py-0.5 text-xs font-medium text-accent">
                      {categoryLabel}
                    </span>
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

                <div>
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
                </div>
              </article>
            );
          })}

          <aside className="flex flex-col justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-border-strong bg-surface-elevated/60 p-6">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-accent">
              <Sparkles
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>
            <h3 className="text-base font-semibold text-text">
              Catálogo em expansão na próxima etapa
            </h3>
            <p className="text-sm leading-relaxed text-text-muted">
              A receita piloto <strong>SOMA</strong> já valida a estrutura
              completa do projeto. Na Sprint 2 chegam a busca instantânea
              PT-BR/EN, o motor interativo da mini-planilha e as próximas 12 a
              15 receitas (MÉDIA, SE, SOMASE, CONT.SE e PROCV/PROCX).
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}
