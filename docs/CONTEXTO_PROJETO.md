# Contexto Técnico do Projeto — How To

**Última revisão:** 13/12/2026 — Sprint 1 (`HT-01` a `HT-04`) concluída localmente na branch `develop` (Pull Request aberto para `main`); ainda sem deploy em produção e sem início das Sprints 2–4.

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
│   │   ├── storage/                # Persistência versionada em localStorage (formulaLocale)
│   │   ├── theme/                  # Gerenciamento e persistência de tema Light/Dark/System
│   │   └── ui/                     # SiteHeader, SubdomainCard, SubdomainThemeSync, ComingSoonView, ThemeToggle
│   ├── modules/
│   │   ├── hub/                    # HubView (apresentação e navegação entre subdomínios)
│   │   └── excel/                  # Catálogo, receita piloto soma.ts e componentes da receita/animação
│   │       # (Sprint 2: motor de planilhas PT-BR/EN e catálogo de 12–15 receitas)
│   └── test/                       # Setup Vitest e mock de server-only para testes unitários
└── tests/
    └── e2e/
        └── sprint1.spec.ts         # Suíte Playwright multi-subdomínio + auditoria WCAG AA (@axe-core/playwright)
```

> **Previsto para Sprints 2–4 (ainda não implementado):** motor interativo de fórmulas do Excel em `src/modules/excel/` (Sprint 2), Route Handlers `src/app/api/chat/route.ts` e `src/app/api/health/route.ts` com adapter Gemini + rate limit (Sprint 3) e módulos futuros `src/modules/word/` e `src/modules/data/` (Fases 2 e 3).

## 4. Entregas Reais vs. Pendências

### 4.1 Entregas Reais (em 13/12/2026 — Sprint 1 concluída localmente)
- **Especificação inicial (pré-Sprint 1):** PRD, Regras de Negócio, Casos de Uso, Histórias de Usuário, Contratos, OpenAPI 3.1, ADRs e Plano de Sprints em `docs/`.
- **`HT-01` — Setup do projeto e remoção de pastas legadas:** aplicação Next.js 16 (`16.5.1`) + React 19 + TypeScript strict + Tailwind CSS v4 + ESLint + Vitest/React Testing Library + Playwright + `@axe-core/playwright`; pastas vazias legadas (`data/`, `excel/`, `word/`) removidas da raiz.
- **`HT-02` — Fundação multi-subdomínio e segurança de config:** `src/proxy.ts`, `resolveSubdomainRoute`, `buildSubdomainUrl`, separação entre configuração pública (`PUBLIC_SUBDOMAINS` em `src/core/subdomains/public-registry.ts`) e configuração sensível com `server-only` (`SERVER_HELPER_PROMPTS` / `getServerSubdomainConfig` em `src/core/subdomains/server-registry.ts`), além de bloqueio com `404` para acesso direto a `/s/*` e redirect `308` de `www.<dominio>` e subdomínios inválidos.
- **`HT-03` — Design System editorial, temas e páginas iniciais:** criação de `DESIGN.md`, tokens Light/Dark (padrão Light + alternância Dark/System) e acentos por subdomínio (`neutral`, `emerald`, `royal`, `indigo`), Hub central (`HubView`) e páginas `EM_BREVE` (`ComingSoonView`) para `word` e `data`.
- **`HT-04` — Schemas Zod, catálogo e receita piloto `soma`:** schemas Zod (`recipeSchema`, `playgroundConfigSchema` e subtipos), validador de catálogo (`validateRecipesCatalog`), registry de receitas e receita piloto `soma` (`src/modules/excel/recipes/soma.ts`) renderizando os 3 blocos (explicação, grade/animação passo a passo e prévia do desafio com dicas/solução), seção de erros comuns (`#NOME?`, `#VALOR!`, erro de intervalo, soma manual) e seletor de idioma de fórmulas `PT-BR` / `EN` persistido em `localStorage`.
  - **Nota de escopo da Sprint 1:** nesta etapa a grade da receita piloto é um preview/animação orientada a passos; o **motor interativo de fórmulas client-side** entra na **Sprint 2** e o **Helper IA (`POST /api/chat`)** entra na **Sprint 3**.
- **Verificação automatizada após conclusão da Sprint 1 (branch `develop`):** `npm run typecheck`, `npm run lint`, `npm test -- --run` (9 arquivos / 66 testes aprovados), `npm run build` e `npm run test:e2e` (18 testes Playwright aprovados em desktop `1280x800` e mobile `375x812`, sem violações críticas ou sérias no `@axe-core/playwright`).

### 4.2 Pendências Operacionais e Decisões em Aberto
1. **Domínio oficial e DNS:** definir e apontar o domínio raiz (`NEXT_PUBLIC_ROOT_DOMAIN`) e configurar DNS wildcard (`*.<dominio>`) no provedor de hospedagem (Vercel ou Cloudflare).
2. **Motor interativo de planilhas (Sprint 2):** implementar o parser/avaliador client-side PT-BR/EN (`=SOMA`/`=SUM`, `;`/`,`), diagnóstico de erros, validação de desafio e expansão do catálogo para 12–15 receitas no `How to Excel`.
3. **Chave da Gemini API e Helper IA (Sprint 3):** gerar `GEMINI_API_KEY` no Google AI Studio e configurar exclusivamente como variável de ambiente server-side (nunca prefixada com `NEXT_PUBLIC_`), junto aos Route Handlers `/api/chat` e `/api/health`.
4. **Backend de rate limit distribuído (Sprint 3):** decidir na Sprint 3 entre rate limit distribuído leve (ex.: Upstash Redis / Cloudflare KV no free tier) ou limitação em memória para validação inicial fechada, dado que ambientes serverless não compartilham memória entre instâncias.
5. **Deploy em produção:** realizar primeiro deploy público após conclusão das integrações previstas nas Sprints 2–4 (atualização de `develop` → `main` via PR em aberto).
