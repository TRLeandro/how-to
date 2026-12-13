# Contexto Técnico do Projeto — How To

**Última revisão:** 13/12/2026 — Sprint 2 (`HT-05` a `HT-09`) concluída localmente na branch `develop` (Pull Request aberto para `main`); ainda sem Sprints 3–4 nem deploy em produção.

> Requisitos e escopo em [PRD-how-to.md](PRD-how-to.md); regras de domínio em [REGRAS_NEGOCIO.md](REGRAS_NEGOCIO.md); decisões detalhadas em [docs/adr/](adr/).

---

## 1. Visão Técnica Geral

O **How To** é uma plataforma educacional interativa estruturada como **aplicação web única multi-subdomínio**, modularizada por tópico:

- **Raiz (`<dominio>`)** — Hub central **How To** (apresentação, busca transversal futura e acesso rápido aos subdomínios).
- **`excel.<dominio>`** — **How to Excel** (subdomínio piloto do MVP, foco em informática básica e uso cotidiano de planilhas em PT-BR).
- **`word.<dominio>`** — **How to Word** (Fase 2, informática básica e edição de documentos).
- **`data.<dominio>`** — **How to Data** (Fase 3, foco técnico / estudantes de TI: animações de estruturas de dados e algoritmos + sandbox SQL no navegador).

Cada subdomínio é registrado via `SubdomainConfig` (cor-tema, metadados SEO, categorias, persona/system prompt do Helper IA e blocos interativos plugáveis), evitando duplicação de Design System, roteamento ou infraestrutura de IA.

## 2. Stack Aprovada para o MVP

| Camada | Tecnologia | Papel | ADR |
| :--- | :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js (App Router) + React 19+ + TypeScript estrito | SSR/SSG para SEO das receitas, roteamento por subdomínio e Route Handlers server-side | [ADR-0001](adr/0001-app-unico-multi-subdominio-nextjs.md) |
| **Estilização & UI** | Tailwind CSS v4 + Design System próprio (tokens semânticos por subdomínio) | Visual editorial claro/acolhedor (Light padrão + Dark opcional), acessível (WCAG AA) | [ADR-0001](adr/0001-app-unico-multi-subdominio-nextjs.md) |
| **Conteúdo & Validação** | Arquivos TypeScript/JSON versionados no Git + Zod | Zero banco de dados no MVP; validação estrita de receitas em build/teste | [ADR-0002](adr/0002-conteudo-versionado-git-zod-sem-banco-mvp.md) |
| **Motor de Planilha (`Excel`)** | Engine de fórmulas client-side em TypeScript (PT-BR e EN) | Avaliação real de fórmulas no navegador, aceitação de `;`/`,`, validação de desafio e diagnóstico de erros | [ADR-0004](adr/0004-motor-planilha-client-side-ptbr-en.md) |
| **Animações Interativas** | CSS Transitions + Framer Motion / GSAP (conforme necessidade da cena) | Animação passo a passo das células com respeito a `prefers-reduced-motion` | — |
| **Helper IA (Server-side)** | Route Handler `POST /api/chat` + Adapter agnóstico → **Google Gemini API** (Flash) | Proteção da API key no servidor, contexto da receita aberta e rate limiting | [ADR-0003](adr/0003-helper-llm-gemini-com-proxy-server-side.md) |
| **Persistência do Usuário** | `localStorage` do navegador (schema versionado) | Favoritos, receitas concluídas, tema claro/escuro e idioma preferido das fórmulas sem exigir login | [ADR-0002](adr/0002-conteudo-versionado-git-zod-sem-banco-mvp.md) |
| **Testes** | Vitest + React Testing Library + MSW + Playwright + `@axe-core/playwright` | Testes unitários do motor de fórmulas, componentes, API `/api/chat`, fluxos E2E e acessibilidade | — |
| **Hospedagem & DNS** | Vercel ou Cloudflare + domínio próprio com wildcard DNS (`*.<dominio>`) | Subdomínios reais em produção; desenvolvimento local via `excel.localhost:3000` | [ADR-0001](adr/0001-app-unico-multi-subdominio-nextjs.md) |

## 3. Estrutura Implementada e Evolução Planejada

As pastas vazias legadas (`data/`, `excel/`, `word/`) foram removidas no setup da Sprint 1 (`HT-01`). O repositório segue a estrutura modular abaixo (com Next.js 16 utilizando `src/proxy.ts` para roteamento multi-subdomínio):

```text
how-to/
├── DESIGN.md                       # Sistema de Design Editorial e tokens WCAG AA
├── README.md                       # Guia de setup local, subdomínios e scripts
├── docs/                           # Especificação viva (SSOT), contratos, ADRs e sprints
├── src/
│   ├── proxy.ts                    # Roteamento multi-subdomínio (rewrite para /s/[subdomain], redirects e bloqueio de /s/*)
│   ├── app/
│   │   ├── globals.css             # Tokens Light/Dark e escopos por subdomínio (neutral, emerald, royal, indigo)
│   │   ├── layout.tsx              # Fontes (Source Serif 4, Atkinson Hyperlegible Next, JetBrains Mono) e ThemeProvider
│   │   ├── not-found.tsx           # Fallback 404 do portal
│   │   ├── (hub)/page.tsx          # Portal raiz (How To)
│   │   └── s/[subdomain]/          # Rotas internas reescritas pelo proxy por hostname (acesso direto bloqueado com 404)
│   │       ├── layout.tsx
│   │       ├── page.tsx            # Catálogo do subdomínio ativo (excel) ou página EM_BREVE (word, data)
│   │       ├── not-found.tsx
│   │       └── receitas/[slug]/page.tsx
│   ├── core/
│   │   ├── subdomains/             # SubdomainConfig público (public-registry.ts) vs server-only (server-registry.ts)
│   │   ├── routing/                # resolveSubdomainRoute, buildSubdomainUrl, config de rootDomain/porta
│   │   ├── recipes/                # Schemas Zod (Recipe, PlaygroundConfig), validator, registry e rótulos
│   │   ├── storage/                # Persistência versionada em localStorage (theme, formulaLocale, favorites, completedRecipes, toRecipeStateKey)
│   │   ├── theme/                  # Gerenciamento e persistência de tema Light/Dark/System
│   │   └── ui/                     # SiteHeader, SubdomainCard, SubdomainThemeSync, ComingSoonView, ThemeToggle
│   ├── modules/
│   │   ├── hub/                    # HubView (apresentação e navegação entre subdomínios)
│   │   └── excel/
│   │       ├── engine/             # Motor puro de fórmulas PT-BR/EN sem eval (tokenizer, parser, normalize, functions, evaluator)
│   │       ├── catalog/            # Busca e filtros do catálogo (search.ts)
│   │       ├── recipes/            # 9 receitas iniciais (Primeiros Passos + Fórmulas Básicas) e registry validado por Zod
│   │       └── components/         # SpreadsheetPlayground, cell-format.ts, ExcelCatalogView, RecipeView e animação passo a passo
│   └── test/                       # Setup Vitest e mock de server-only para testes unitários
└── tests/
    └── e2e/
        ├── sprint1.spec.ts         # Suíte Playwright multi-subdomínio + auditoria WCAG AA (Sprint 1)
        └── sprint2.spec.ts         # Suíte Playwright da Sprint 2 (mini-planilha, busca, progresso local, 9 receitas e WCAG AA)
```

> **Previsto para Sprints 3–4 (ainda não implementado):** 5 receitas intermediárias do Excel (`HT-10`), Route Handlers `src/app/api/chat/route.ts` e `src/app/api/health/route.ts` com adapter Gemini + rate limit (Sprint 3), SEO (`sitemap.xml`/`robots.txt`/OG na Sprint 4) e módulos futuros `src/modules/word/` e `src/modules/data/` (Fases 2 e 3).

## 4. Entregas Reais vs. Pendências

### 4.1 Entregas Reais (em 13/12/2026 — Sprints 1 e 2 concluídas localmente)
- **Especificação inicial (pré-Sprint 1):** PRD, Regras de Negócio, Casos de Uso, Histórias de Usuário, Contratos, OpenAPI 3.1, ADRs e Plano de Sprints em `docs/`.
- **Sprint 1 (`HT-01` a `HT-04`):**
  - **`HT-01`:** setup Next.js 16 (`16.5.1`) + React 19 + TypeScript strict + Tailwind CSS v4 + ESLint + Vitest/RTL + Playwright + `@axe-core/playwright`; remoção das pastas vazias legadas (`data/`, `excel/`, `word/`).
  - **`HT-02`:** `src/proxy.ts`, `resolveSubdomainRoute`, `buildSubdomainUrl`, separação `public-registry.ts` vs `server-registry.ts` (`server-only`), bloqueio `404` de `/s/*` e redirect `308` de `www.<dominio>`/subdomínios inválidos.
  - **`HT-03`:** `DESIGN.md`, tokens Light/Dark e acentos por subdomínio (`neutral`, `emerald`, `royal`, `indigo`), `HubView` e `ComingSoonView` para `word` e `data`.
  - **`HT-04`:** schemas Zod (`recipeSchema`, `playgroundConfigSchema`), validador de catálogo (`validateRecipesCatalog`), receita piloto `soma` e seletor `PT-BR` / `EN` persistido em `localStorage`.
- **Sprint 2 (`HT-05` a `HT-09` + adiantamento de persistência local de `HT-11`):**
  - **`HT-05` — Motor de fórmulas client-side PT-BR/EN sem `eval`:** engine pura em `src/modules/excel/engine/` (`tokenizer.ts`, `parser.ts`, `normalize.ts`, `functions.ts`, `evaluator.ts`, `types.ts`, `index.ts`) com aliases PT-BR/EN, separadores `;`/`,`, expansão de intervalos (`B2:B5`) e travamento (`$B$1`), diagnóstico pedagógico (`#NOME?`, `#VALOR!`, `#DIV/0!`, `#REF!`, `#N/D`, `#ERRO!`), detecção de valor digitado sem fórmula (`HARDCODED_VALUE`) e validação do desafio (`IDLE`, `WRONG_RESULT`, `COMPLETED`).
  - **`HT-06` — Mini-planilha interativa (`SpreadsheetPlayground`):** componente `src/modules/excel/components/spreadsheet-playground.tsx` e formatadores `cell-format.ts` com barra de fórmulas (`fx`), envio por `Enter` ou `Aplicar`, proteção de células `locked`, dicas progressivas, gabarito sob demanda, `Reiniciar planilha` e barra de atalhos ao toque (`mobileQuickTokens`) no mobile.
  - **`HT-07` / `HT-11` (adiantamento de persistência local) — Favoritos e receitas concluídas:** expansão de `src/core/storage/user-state.ts` (`howto:user-state:v1`) com `favorites`, `completedRecipes`, `toRecipeStateKey`, `toggleRecipeFavorite` e `markRecipeCompleted` (com fallback seguro em memória quando `localStorage` está indisponível).
  - **`HT-08` — Busca e filtros do catálogo:** módulo `src/modules/excel/catalog/search.ts` integrado ao `ExcelCatalogView` com busca normalizada (sem acentos/case) por título, aliases (`=SOMA`, `SUM`, `media`) e categoria, além de filtros por nível (`INICIANTE`, `INTERMEDIARIO`) e `FAVORITAS`.
  - **`HT-09` — 9 receitas iniciais (*Primeiros Passos* + *Fórmulas Básicas*):** além de `soma.ts`, adição de `celulas-e-intervalos.ts`, `formatar-moeda-porcentagem-data.ts`, `travar-celula-cifrao.ts`, `alca-preenchimento-e-atalhos.ts`, `operacoes-matematicas-basicas.ts`, `calcular-porcentagem.ts`, `media.ts` e `maximo-minimo-cont-valores.ts`, com validação de schema e verificação automatizada das soluções PT-BR/EN.
- **Verificação automatizada após conclusão da Sprint 2 (branch `develop`):**
  - `npm run typecheck`: exit 0
  - `npm run lint`: exit 0
  - `npm test -- --run`: 15 arquivos / 130 testes aprovados (`src/modules/excel/engine`: 42 testes; `src/core/recipes`: 10 testes)
  - `npm run build`: exit 0
  - `npm run test:e2e`: 28 testes Playwright aprovados (`desktop-chromium` `1280x800` e `mobile-chromium` `375x812`, 0 violações críticas ou sérias no `@axe-core/playwright`)

### 4.2 Pendências Operacionais e Decisões em Aberto
1. **Catálogo intermediário do Excel (`HT-10`, Sprint 3):** adicionar as 5 receitas intermediárias (`SE`, `CONT.SE`/`SOMASE`, `PROCV`/`PROCX`, `SEERRO` e `Limpar e organizar textos`).
2. **Chave da Gemini API e Helper IA (`HT-12` / `HT-13`, Sprint 3):** gerar `GEMINI_API_KEY` no Google AI Studio e configurar exclusivamente como variável de ambiente server-side (nunca prefixada com `NEXT_PUBLIC_`), junto aos Route Handlers `/api/chat` e `/api/health`.
3. **Backend de rate limit distribuído (Sprint 3):** decidir na Sprint 3 entre rate limit distribuído leve (ex.: Upstash Redis / Cloudflare KV no free tier) ou limitação em memória para validação inicial fechada, dado que ambientes serverless não compartilham memória entre instâncias.
4. **SEO e indexação (`HT-14`, Sprint 4):** configurar `sitemap.xml`, `robots.txt` e metadados Open Graph por subdomínio/receita.
5. **Domínio oficial, DNS e deploy em produção (`HT-16`, Sprint 4):** definir e apontar o domínio raiz (`NEXT_PUBLIC_ROOT_DOMAIN`), configurar DNS wildcard (`*.<dominio>`) no provedor de hospedagem (Vercel ou Cloudflare) e realizar o primeiro deploy público.
