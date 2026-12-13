import { ArrowUpRight, BookOpen } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";
import { getPublicSubdomainConfig } from "@/core/subdomains/public-registry";
import type { SubdomainKey } from "@/core/subdomains/types";
import { ThemeToggle } from "./theme-toggle";

interface SiteHeaderProps {
  subdomain: SubdomainKey;
}

export function SiteHeader({ subdomain }: SiteHeaderProps) {
  const config = getPublicSubdomainConfig(subdomain);
  const hubUrl = buildSubdomainUrl("hub", "/");
  const excelUrl = buildSubdomainUrl("excel", "/");

  return (
    <header className="border-b border-border bg-surface/90">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <a
            href={hubUrl}
            className="inline-flex min-h-11 items-center gap-2 font-serif text-xl font-semibold tracking-tight text-text no-underline hover:text-accent"
          >
            <BookOpen
              className="h-5 w-5 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>How To</span>
          </a>

          {subdomain !== "hub" ? (
            <div className="flex items-center gap-2 border-l border-border pl-3">
              <a
                href={buildSubdomainUrl(subdomain, "/")}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-accent no-underline hover:underline"
              >
                {config.brandName}
              </a>
              {config.status === "EM_BREVE" ? (
                <span className="rounded-full border border-border bg-warning-soft px-2.5 py-0.5 text-xs font-medium text-warning">
                  Em breve
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex items-center gap-2 sm:gap-3"
        >
          {subdomain === "hub" ? (
            <a
              href={excelUrl}
              className="transition-editorial inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 text-sm font-medium text-text no-underline hover:border-border-strong"
            >
              <span>How to Excel</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          ) : (
            <>
              <a
                href={hubUrl}
                className="transition-editorial inline-flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm font-medium text-text-muted no-underline hover:bg-surface-elevated hover:text-text"
              >
                Hub
              </a>
              {subdomain !== "excel" ? (
                <a
                  href={excelUrl}
                  className="transition-editorial inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3.5 text-sm font-medium text-text no-underline hover:border-border-strong"
                >
                  <span>How to Excel</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </a>
              ) : null}
            </>
          )}

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
