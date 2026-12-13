# Contexto Técnico do Projeto — How To

**Última revisão:** 13/12/2026 — estado inicial do repositório (apenas especificação documental em criação; nenhum código de aplicação implementado nem deploy realizado).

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

## 3. Estrutura Alvo do Repositório

Atualmente o diretório raiz `/home/leandro/Programas/pessoal/how-to` contém apenas as pastas vazias `data/`, `excel/` e `word/` (criadas antes da definição arquitetural) e a pasta `docs/` recém-criada. No início da Sprint 1, as pastas vazias na raiz serão substituídas pela estrutura modular do app Next.js:

```text
how-to/
├── docs/                           # Especificação viva (SSOT), contratos, ADRs e sprints
├── src/
│   ├── app/
│   │   ├── (hub)/                  # Rotas do portal raiz (How To)
│   │   ├── (subdomains)/
│   │   │   └── [subdomain]/        # Rotas reescritas pelo proxy/middleware por hostname
│   │   └── api/
│   │       ├── chat/route.ts       # Proxy server-side do Helper IA (Gemini + rate limit)
│   │       └── health/route.ts     # Verificação básica de saúde
│   ├── core/                       # Design System, roteamento multi-subdomínio, Zod schemas, localStorage, LLM adapter
│   └── modules/
│       ├── hub/                    # Conteúdo e catálogo do portal principal
│       ├── excel/                  # SubdomainConfig, motor de planilhas PT-BR/EN, animações e 12–15 receitas
│       ├── word/                   # Reservado (Fase 2 — stub/em breve)
│       └── data/                   # Reservado (Fase 3 — stub/em breve)
└── tests/                          # Testes E2E (Playwright) e utilitários compartilhados
```

## 4. Entregas Reais vs. Pendências

### 4.1 Entregas Reais (em 13/12/2026)
- Especificação inicial (PRD, Regras de Negócio, Casos de Uso, Histórias de Usuário, Contratos, OpenAPI 3.1, ADRs e Plano de Sprints) em `docs/`.
- **Nenhum código de aplicação, teste automatizado ou deploy foi executado ainda.**

### 4.2 Pendências Operacionais e Decisões em Aberto
1. **Domínio oficial:** definir e adquirir/apontar o domínio raiz (`NEXT_PUBLIC_ROOT_DOMAIN`) e configurar DNS wildcard (`*.<dominio>`) no provedor escolhido (Vercel ou Cloudflare).
2. **Chave da Gemini API:** gerar `GEMINI_API_KEY` no Google AI Studio (vinculada aos créditos do Google AI Pro ou Free Tier em dev) e configurar exclusivamente como variável de ambiente server-side (nunca prefixada com `NEXT_PUBLIC_`).
3. **Backend de rate limit distribuído em produção:** decidir na Sprint 3 entre rate limit distribuído leve (ex.: Upstash Redis / Cloudflare KV no free tier) ou limitação em memória para validação inicial fechada, dado que ambientes serverless não compartilham memória entre instâncias.
4. **Remoção das pastas vazias legadas (`data/`, `excel/`, `word/`):** executar no setup inicial do projeto Next.js (Sprint 1).
