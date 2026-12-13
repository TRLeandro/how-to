# ADR-0001: Aplicação Única Multi-Subdomínio em Next.js App Router

- **Data:** 13/12/2026
- **Status:** Aceito (pré-implementação)
- **Requisitos / Contratos afetados:** `RF-01`, `RNF-01`, `RNF-05`, [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

## Contexto
O projeto **How To** organiza cada tema em um subdomínio próprio (`excel.<dominio>`, `word.<dominio>`, `data.<dominio>` e domínio raiz para o Hub). Precisamos de excelente SEO para buscas tipo "como fazer PROCV no Excel", design system unificado, compartilhamento do Helper IA e baixo custo operacional para um mantenedor individual.

## Decisão
Adotar uma **aplicação única modular em Next.js (App Router) + TypeScript + Tailwind CSS v4**, com roteamento multi-subdomínio via proxy/middleware resolvendo o `Host` para módulos isolados (`src/modules/hub`, `src/modules/excel`, `src/modules/word`, `src/modules/data`) registrados via `SubdomainConfig`.

## Alternativas Consideradas e Rejeitadas
- **Monorepo com apps independentes (Turborepo/pnpm):** aumenta configuração de build, CI e múltiplos deploys antes de haver necessidade de times separados ou ciclos independentes de release.
- **Projetos isolados em pastas separadas (`excel/`, `word/`, `data/`):** duplicaria Design System, lógica do Helper IA, tokens de acessibilidade e infraestrutura de testes.
- **React + Vite (SPA) + Backend separado em Java/Quarkus:** adicionaria manutenção de dois deploys e pioraria SEO orgânico das receitas sem necessidade de banco transacional complexo no MVP.

## Consequências
- **Positivas:** deploy único com wildcard DNS (`*.<dominio>`), SEO nativo (SSG/SSR), zero duplicação de UI/chat, adição rápida de novos subdomínios.
- **Negativas / Trade-offs:** todos os subdomínios compartilham o mesmo ciclo de deploy; módulos pesados futuros (ex.: SQLite WASM em `How to Data`) deverão usar *code splitting* / `dynamic import` para não inflar o bundle do `How to Excel`.
- **Ações de acompanhamento:** remover as pastas vazias legadas (`data/`, `excel/`, `word/`) na raiz ao iniciar o setup Next.js na Sprint 1 e configurar testes de roteamento multi-subdomínio.
