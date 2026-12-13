import { ArrowRight, Clock, Layers } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";
import type { PublicSubdomainConfig } from "@/core/subdomains/types";

interface SubdomainCardProps {
  config: PublicSubdomainConfig;
  featured?: boolean;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function SubdomainCard({
  config,
  featured = false,
  secondaryHref,
  secondaryLabel,
}: SubdomainCardProps) {
  const isActive = config.status === "ATIVO";
  const accentAttr =
    config.accentToken === "neutral" ? undefined : config.accentToken;
  const primaryUrl = buildSubdomainUrl(config.key, "/");

  return (
    <article
      data-accent={accentAttr}
      className={`flex flex-col justify-between rounded-[var(--radius-card)] border border-border bg-surface p-6 ${
        featured ? "gap-6 sm:p-8" : "gap-5"
      }`}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-2xl font-semibold tracking-tight text-text">
            {config.brandName}
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              isActive
                ? "border-border bg-accent-soft text-accent"
                : "border-border bg-warning-soft text-warning"
            }`}
          >
            {isActive ? (
              <Layers
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            ) : (
              <Clock
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            )}
            <span>{isActive ? "Ativo no MVP" : "Em breve"}</span>
          </span>
        </div>

        <p className="text-base font-medium text-text">{config.tagline}</p>
        <p className="editorial-measure text-sm leading-relaxed text-text-muted">
          {config.description}
        </p>

        {featured && config.categories.length > 0 ? (
          <ul className="grid gap-2.5 pt-2 sm:grid-cols-3">
            {config.categories.map((category) => (
              <li
                key={category.id}
                className="rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3"
              >
                <p className="text-sm font-semibold text-text">
                  {category.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">
                  {category.description}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        {!featured && config.previewTopics && config.previewTopics.length > 0 ? (
          <ul className="space-y-1.5 border-t border-border pt-3 text-xs text-text-muted">
            {config.previewTopics.slice(0, 3).map((topic) => (
              <li key={topic.title} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                />
                <span>{topic.title}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <a
          href={primaryUrl}
          className={`transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-medium no-underline ${
            isActive
              ? "bg-accent text-accent-contrast hover:bg-accent-hover"
              : "border border-border bg-surface-elevated text-text hover:border-border-strong"
          }`}
        >
          <span>
            {isActive ? `Explorar ${config.brandName}` : "Ver roteiro previsto"}
          </span>
          <ArrowRight
            className="h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </a>

        {secondaryHref && secondaryLabel ? (
          <a
            href={secondaryHref}
            className="transition-editorial inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-accent no-underline hover:border-border-strong hover:bg-accent-soft"
          >
            {secondaryLabel}
          </a>
        ) : null}
      </div>
    </article>
  );
}
