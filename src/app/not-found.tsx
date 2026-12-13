import { ArrowLeft, ArrowRight, FileQuestion } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";
import { SiteHeader } from "@/core/ui/site-header";

export default function RootNotFound() {
  const hubUrl = buildSubdomainUrl("hub", "/");
  const excelUrl = buildSubdomainUrl("excel", "/");

  return (
    <div className="min-h-screen bg-bg text-text">
      <SiteHeader subdomain="hub" />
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
              Página não encontrada
            </h1>
            <p className="editorial-measure text-base text-text-muted">
              O endereço que você tentou abrir não existe ou não está disponível
              diretamente por este caminho.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={hubUrl}
              className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-accent-contrast no-underline hover:bg-accent-hover"
            >
              <ArrowLeft
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Ir para o Hub How To</span>
            </a>

            <a
              href={excelUrl}
              className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 text-sm font-medium text-text no-underline hover:border-border-strong"
            >
              <span>Abrir How to Excel</span>
              <ArrowRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
