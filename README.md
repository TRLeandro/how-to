# How To

Plataforma educacional interativa estruturada como **aplicação web única multi-subdomínio**, voltada a ensinar ferramentas cotidianas de escritório e fundamentos técnicos com explicação direta, visualização passo a passo e prática no navegador — sem exigir cadastro.

## Arquitetura Multi-Subdomínio

- **`http://localhost:3000` (Hub — `How To`)**: portal central de apresentação e navegação entre os subdomínios.
- **`http://excel.localhost:3000` (`How to Excel`)**: subdomínio ativo piloto do MVP, com motor de planilhas client-side em PT-BR/EN sem `eval`, mini-planilha interativa (com barra de atalhos ao toque no mobile), catálogo buscável/filtrável e **9 receitas iniciais** (*Primeiros Passos* e *Fórmulas Básicas*).
- **`http://word.localhost:3000` (`How to Word`)**: página *Em breve* (reservado para a Fase 2).
- **`http://data.localhost:3000` (`How to Data`)**: página *Em breve* (reservado para a Fase 3).

O roteamento por subdomínio é resolvido em [`src/proxy.ts`](src/proxy.ts) via `resolveSubdomainRoute`, que reescreve internamente os subdomínios válidos para `/s/[subdomain]`, bloqueia o acesso direto a `/s/*` com `404` e redireciona `www.<dominio>` ou subdomínios desconhecidos para o Hub.

## Stack Principal

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (`strict`)
- **Estilização:** Tailwind CSS v4 + Design System editorial próprio (tokens Light/Dark e acentos por subdomínio)
- **Validação & Schemas:** Zod v4
- **Motor de Planilhas (`Excel`):** avaliador puro de fórmulas client-side em TypeScript sem `eval` (suporte a `PT-BR` e `EN`, separadores `;`/`,`, intervalos e diagnóstico pedagógico de erros)
- **Ícones & Fontes:** `lucide-react` + `next/font/google` (`Source Serif 4`, `Atkinson Hyperlegible Next`, `JetBrains Mono`)
- **Testes Unitários e de Componentes:** Vitest + React Testing Library + `jsdom`
- **Testes E2E e Acessibilidade:** Playwright + `@axe-core/playwright` (WCAG 2.1 AA)

## Como Rodar Localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   > O script `dev` executa `next dev -H 0.0.0.0` na porta `3000` para garantir que redirecionamentos e links multi-subdomínio em `*.localhost:3000` funcionem corretamente no ambiente local.

3. Acesse no navegador:

   - **Hub:** `http://localhost:3000`
   - **How to Excel:** `http://excel.localhost:3000`
   - **Receita piloto (`soma`):** `http://excel.localhost:3000/receitas/soma`
   - **How to Word (Em breve):** `http://word.localhost:3000`
   - **How to Data (Em breve):** `http://data.localhost:3000`

### Nota sobre subdomínios `*.localhost` e `/etc/hosts`

Navegadores baseados em Chromium (Chrome, Edge, Brave) e o próprio Playwright do projeto resolvem `*.localhost` para `127.0.0.1` nativamente. Caso utilize outro navegador ou sistema operacional que não resolva subdomínios `.localhost` automaticamente, adicione ao `/etc/hosts` (Linux/macOS) ou `C:\Windows\System32\drivers\etc\hosts` (Windows):

```text
127.0.0.1 excel.localhost word.localhost data.localhost
```

## Scripts de Verificação e Build

```bash
# Checagem de tipos TypeScript
npm run typecheck

# Lint com ESLint
npm run lint

# Testes unitários e de componentes (Vitest)
npm test -- --run

# Testes unitários focados no motor de fórmulas do Excel
npm test -- --run src/modules/excel/engine

# Build de produção Next.js
npm run build

# Testes E2E e auditoria de acessibilidade WCAG AA (Playwright + axe-core)
npm run test:e2e
```

## Documentação e Design

- **Índice Mestre (SSOT):** [`docs/README.md`](docs/README.md)
- **Contexto Técnico e Estado Atual:** [`docs/CONTEXTO_PROJETO.md`](docs/CONTEXTO_PROJETO.md)
- **PRD e Regras de Negócio:** [`docs/PRD-how-to.md`](docs/PRD-how-to.md) e [`docs/REGRAS_NEGOCIO.md`](docs/REGRAS_NEGOCIO.md)
- **Contratos e ADRs:** [`docs/contracts/`](docs/contracts/) e [`docs/adr/`](docs/adr/)
- **Direção Visual e Tokens:** [`DESIGN.md`](DESIGN.md)
