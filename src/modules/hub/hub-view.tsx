import { ArrowRight, CheckCircle2, Play, Sparkles } from "lucide-react";
import { buildSubdomainUrl } from "@/core/routing/urls";
import { PUBLIC_SUBDOMAINS } from "@/core/subdomains/public-registry";
import { SiteHeader } from "@/core/ui/site-header";
import { SubdomainCard } from "@/core/ui/subdomain-card";

const METHOD_POINTS = [
  {
    title: "Explicação direta em português",
    detail:
      "Cada receita vai direto ao ponto: quando usar a função, o que prestar atenção e quais erros evitar.",
    icon: CheckCircle2,
  },
  {
    title: "Animação passo a passo nas células",
    detail:
      "Veja o cursor clicando na célula, o intervalo sendo destacado e a fórmula acontecendo quadro a quadro.",
    icon: Play,
  },
  {
    title: "Prática guiada sem cadastro",
    detail:
      "Sem criar conta e sem medo de estragar arquivos: você testa no próprio navegador e acompanha seu ritmo.",
    icon: Sparkles,
  },
];

export function HubView() {
  const excelUrl = buildSubdomainUrl("excel", "/");
  const somaUrl = buildSubdomainUrl("excel", "/receitas/soma");

  return (
    <div className="min-h-screen bg-bg text-text">
      <SiteHeader subdomain="hub" />

      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <section className="space-y-6 pb-10 sm:pb-12">
          <h1 className="max-w-3xl font-serif text-[clamp(1.875rem,1.4rem+1.8vw,2.75rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-text">
            Aprenda ferramentas do dia a dia praticando no navegador, sem medo
            de errar
          </h1>

          <p className="editorial-measure text-base leading-relaxed text-text-muted sm:text-lg">
            O <strong className="font-semibold text-text">How To</strong>{" "}
            reúne roteiros curtos e visuais para quem quer resolver tarefas reais
            no computador — começando por planilhas no{" "}
            <strong className="font-semibold text-text">How to Excel</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={excelUrl}
              data-accent="emerald"
              className="transition-editorial inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-accent px-5 text-sm font-semibold text-accent-contrast no-underline hover:bg-accent-hover"
            >
              <span>Começar no How to Excel</span>
              <ArrowRight
                className="h-4 w-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>

            <a
              href={somaUrl}
              className="transition-editorial inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-border bg-surface px-4 text-sm font-medium text-text no-underline hover:border-border-strong hover:bg-surface-elevated"
            >
              Abrir receita piloto: SOMA
            </a>
          </div>
        </section>

        <section aria-labelledby="subdomains-heading" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-border pt-8">
            <h2
              id="subdomains-heading"
              className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold leading-tight tracking-[-0.015em] text-text"
            >
              Cadernos por disciplina
            </h2>
            <p className="text-sm text-text-muted">
              Cada subdomínio mantém cor, linguagem e exemplos próprios
            </p>
          </div>

          <div className="space-y-5">
            <SubdomainCard
              config={PUBLIC_SUBDOMAINS.excel}
              featured
              secondaryHref={somaUrl}
              secondaryLabel="Ver receita piloto: SOMA"
            />

            <div className="grid gap-5 md:grid-cols-2">
              <SubdomainCard config={PUBLIC_SUBDOMAINS.word} />
              <SubdomainCard config={PUBLIC_SUBDOMAINS.data} />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="method-heading"
          className="mt-12 rounded-[var(--radius-card)] border border-border bg-surface p-6 sm:p-8"
        >
          <h2
            id="method-heading"
            className="font-serif text-[clamp(1.375rem,1.15rem+0.8vw,1.75rem)] font-semibold leading-tight tracking-[-0.015em] text-text"
          >
            Como funciona cada receita
          </h2>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {METHOD_POINTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface-elevated text-text">
                    <Icon
                      className="h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="text-base font-semibold text-text">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-text-muted">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
