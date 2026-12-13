# How To

Plataforma educacional interativa estruturada como **aplicação web única multi-subdomínio**, voltada a ensinar ferramentas cotidianas de escritório e fundamentos técnicos com explicação direta, visualização passo a passo e prática no navegador — sem exigir cadastro.

## Arquitetura Multi-Subdomínio

- **`http://localhost:3000` (Hub — `How To`)**: portal central de apresentação e navegação entre os subdomínios.
- **`http://excel.localhost:3000` (`How to Excel`)**: subdomínio ativo piloto do MVP, com motor de planilhas client-side em PT-BR/EN sem `eval` (incluindo operador `&`), mini-planilha interativa (com barra de atalhos ao toque no mobile), catálogo buscável/filtrável, **Helper IA contextual** (`POST /api/chat`) e **14 receitas** (4 *Primeiros Passos*, 5 *Básicas* e 5 *Intermediárias*: `se-condicional`, `somase`, `cont-se`, `procv-procx`, `concat-juntar-textos`).
- **`http://word.localhost:3000` (`How to Word`)**: página *Em breve* (reservado para a Fase 2).
- **`http://data.localhost:3000` (`How to Data`)**: página *Em breve* (reservado para a Fase 3).

O roteamento por subdomínio é resolvido em [`src/proxy.ts`](src/proxy.ts) via `resolveSubdomainRoute`, que reescreve internamente os subdomínios válidos para `/s/[subdomain]`, bloqueia o acesso direto a `/s/*` com `404` e redireciona `www.<dominio>` ou subdomínios desconhecidos para o Hub.

## Stack Principal

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript (`strict`)
- **Estilização:** Tailwind CSS v4 + Design System editorial próprio (tokens Light/Dark e acentos por subdomínio)
- **Validação & Schemas:** Zod v4
- **Motor de Planilhas (`Excel`):** avaliador puro de fórmulas client-side em TypeScript sem `eval` (suporte a `PT-BR` e `EN`, separadores `;`/`,`, intervalos, travamento `$`, operador `&` e diagnóstico pedagógico de erros)
- **Helper IA (Server-side):** Route Handler `POST /api/chat` com validação Zod `.strict()`, `OriginGuard`, `InMemoryRateLimiter` (`20/h` e `50/dia` por hash HMAC de IP), `GeminiLlmAdapter` (`server-only`, timeout de 15s) e respostas de erro RFC 7807 + `GET /api/health`
- **Ícones & Fontes:** `lucide-react` + `next/font/google` (`Source Serif 4`, `Atkinson Hyperlegible Next`, `JetBrains Mono`)
- **Testes Unitários e de Componentes:** Vitest + React Testing Library + `jsdom` + MSW (`msw/node`)
- **Testes E2E e Acessibilidade:** Playwright + `@axe-core/playwright` (WCAG 2.1 AA)

## Como Rodar Localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. *(Opcional)* Configure as variáveis de ambiente locais a partir do template [`.env.example`](.env.example):

   ```bash
   cp .env.example .env.local
   ```

   | Variável | Padrão (`.env.example`) | Papel |
   | :--- | :--- | :--- |
   | `NEXT_PUBLIC_ROOT_DOMAIN` | `localhost` | Domínio raiz utilizado no roteamento multi-subdomínio e validação de origem |
   | `GEMINI_API_KEY` | *(vazio)* | Chave server-side da Google Gemini API (**nunca** usar prefixo `NEXT_PUBLIC_`) |
   | `GEMINI_MODEL` | `gemini-2.5-flash` | Modelo Gemini utilizado pelo `GeminiLlmAdapter` |
   | `CHAT_RATE_LIMIT_HOURLY` | `20` | Limite máximo de perguntas por hora por cliente no `POST /api/chat` |
   | `CHAT_RATE_LIMIT_DAILY` | `50` | Limite máximo de perguntas por dia por cliente no `POST /api/chat` |

   > Sem `GEMINI_API_KEY` configurada, toda a plataforma (catálogo, animações e mini-planilha interativa) funciona normalmente e o Helper IA responde com degradação controlada `503` (RFC 7807), sem vazar segredos nem travar a receita.

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   > O script `dev` executa `next dev -H 0.0.0.0` na porta `3000` para garantir que redirecionamentos e links multi-subdomínio em `*.localhost:3000` funcionem corretamente no ambiente local.

4. Acesse no navegador:

   - **Hub:** `http://localhost:3000`
   - **How to Excel:** `http://excel.localhost:3000`
   - **Receita piloto (`soma`):** `http://excel.localhost:3000/receitas/soma`
   - **How to Word (Em breve):** `http://word.localhost:3000`
   - **How to Data (Em breve):** `http://data.localhost:3000`
   - **Healthcheck da API:** `http://excel.localhost:3000/api/health`

## Helper IA e Endpoints de API

- **`GET /api/health`**: retorna `200 OK` com `{ "status": "ok", "timestamp": "<ISO-8601>" }` e `Cache-Control: no-store`, sem expor variáveis de ambiente ou segredos.
- **`POST /api/chat`**: recebe `{ subdomain, recipeSlug, formulaLocale, messages }` (validado com Zod `.strict()`, máximo de 10 mensagens no histórico e 600 caracteres por mensagem), valida origem (`OriginGuard`), aplica cota em memória por hash HMAC de IP (`20/h` e `50/dia`), monta o `systemPrompt` no servidor com o contexto da receita e consulta a Google Gemini API via `GeminiLlmAdapter` (`server-only`, timeout de 15s).
- **Respostas de erro padronizadas (RFC 7807 `application/problem+json`):** `400` (`validation-error`), `404` (`recipe-not-found`), `429` (`rate-limit-exceeded` com `retryAfterSeconds`) e `503` (`assistant-unavailable`).
- **Interface (`RecipeHelperChat`):** drawer/sheet acessível integrado à seção de dúvidas da receita, com nota transparente sobre o escopo do MVP (o Helper ainda não enxerga a mini-planilha ao vivo), renderização segura de Markdown via `SafeMarkdown` (sem `dangerouslySetInnerHTML`) e botão *"Tentar novamente"* em falhas `503`.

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

# Testes unitários, de componentes e de API (Vitest + RTL + MSW)
npm test -- --run

# Testes unitários focados no motor de fórmulas do Excel
npm test -- --run src/modules/excel/engine

# Testes do Helper IA e endpoints (/api/chat, /api/health, RateLimiter, OriginGuard e MSW)
npm test -- --run src/core/chat src/app/api

# Build de produção Next.js
npm run build

# Testes E2E (desktop + mobile) e auditoria WCAG AA (Playwright + axe-core)
npm run test:e2e
```

## Documentação e Design

- **Índice Mestre (SSOT):** [`docs/README.md`](docs/README.md)
- **Contexto Técnico e Estado Atual:** [`docs/CONTEXTO_PROJETO.md`](docs/CONTEXTO_PROJETO.md)
- **PRD e Regras de Negócio:** [`docs/PRD-how-to.md`](docs/PRD-how-to.md) e [`docs/REGRAS_NEGOCIO.md`](docs/REGRAS_NEGOCIO.md)
- **Contratos e ADRs:** [`docs/contracts/`](docs/contracts/) e [`docs/adr/`](docs/adr/)
- **Direção Visual e Tokens:** [`DESIGN.md`](DESIGN.md)
