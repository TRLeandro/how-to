import { ArrowLeft, ArrowRight, Clock, Compass } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";
import type { PublicSubdomainConfig } from "@/core/subdomains/types";

interface ComingSoonViewProps {
  config: PublicSubdomainConfig;
}

export function ComingSoonView({ config }: ComingSoonViewProps) {
  const hubUrl = buildSubdomainUrl("hub", "/");
  const excelUrl = buildSubdomainUrl("excel", "/");
  const isTechnical = config.audienceProfile === "tecnico-ti";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="space-y-6 rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-warning-soft px-3 py-1 text-xs font-semibold text-warning">
            <Clock
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Em breve — em preparação</span>
          </span>
          <span className="rounded-full border border-border bg-accent-soft px-3 py-1 text-xs font-medium text-accent">
            {isTechnical
              ? "Público técnico (TI e dados)"
              : "Informática do dia a dia"}
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {config.brandName}
          </h1>
          <p className="editorial-measure text-lg text-text">{config.tagline}</p>
          <p className="editorial-measure text-base text-text-muted">
            {config.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
          <a
            href={excelUrl}
            className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-medium text-accent-contrast no-underline hover:bg-accent-hover"
          >
            <span>Praticar no How to Excel (já disponível)</span>
            <ArrowRight
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>

          <a
            href={hubUrl}
            className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-4 text-sm font-medium text-text no-underline hover:border-border-strong"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Voltar ao Hub How To</span>
          </a>
        </div>
      </section>

      {config.previewTopics && config.previewTopics.length > 0 ? (
        <section
          aria-labelledby="future-topics-heading"
          className="mt-10 space-y-5"
        >
          <div className="flex items-center gap-2.5">
            <Compass
              className="h-5 w-5 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h2
              id="future-topics-heading"
              className="font-serif text-2xl font-semibold tracking-tight text-text"
            >
              O que estamos preparando para este módulo
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {config.previewTopics.map((topic) => (
              <article
                key={topic.title}
                className="space-y-2 rounded-[var(--radius-card)] border border-border bg-surface p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-text">
                    {topic.title}
                  </h3>
                  {topic.tag ? (
                    <span className="rounded-md border border-border bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">
                      {topic.tag}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm leading-relaxed text-text-muted">
                  {topic.summary}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
