import Link from "next/link";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";

export default function SubdomainNotFound() {
  const hubUrl = buildSubdomainUrl("hub", "/");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
      <section className="space-y-5 rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-10">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface-elevated text-accent">
          <FileQuestion
            className="h-5 w-5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-text">
            Receita ou página não encontrada
          </h1>
          <p className="editorial-measure text-base text-text-muted">
            Não encontramos este conteúdo neste módulo. Você pode voltar ao
            catálogo para escolher outra receita ou retornar ao Hub principal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/"
            className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-accent-contrast no-underline hover:bg-accent-hover"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Voltar ao catálogo</span>
          </Link>

          <a
            href={hubUrl}
            className="transition-editorial inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 text-sm font-medium text-text no-underline hover:border-border-strong"
          >
            Ir para o Hub How To
          </a>
        </div>
      </section>
    </main>
  );
}
