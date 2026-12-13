import { AlertTriangle } from "lucide-react";
import type { CommonErrorItem } from "@/core/recipes/schema";

interface RecipeCommonErrorsProps {
  commonErrors: CommonErrorItem[];
}

export function RecipeCommonErrors({ commonErrors }: RecipeCommonErrorsProps) {
  return (
    <section
      aria-labelledby="errors-heading"
      className="space-y-5 border-b border-border py-8"
    >
      <div className="flex items-center gap-2.5">
        <AlertTriangle
          className="h-5 w-5 shrink-0 text-danger"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h2
          id="errors-heading"
          className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold tracking-[-0.015em] text-text"
        >
          Erros comuns e como corrigir
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {commonErrors.map((item) => (
          <article
            key={item.code}
            className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-5"
          >
            <h3 className="m-0">
              <code className="inline-block rounded-md border border-border bg-danger-soft px-2.5 py-1 font-mono text-xs font-semibold text-danger">
                {item.code}
              </code>
            </h3>

            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-text">
                Por que acontece
              </h4>
              <p className="text-sm leading-relaxed text-text-muted">
                {item.cause}
              </p>
            </div>

            <div className="space-y-1 border-t border-border pt-3">
              <h4 className="text-sm font-semibold text-text">
                Como corrigir
              </h4>
              <p className="text-sm leading-relaxed text-text">{item.fix}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
