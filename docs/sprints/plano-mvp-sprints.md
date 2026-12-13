# Plano de Sprints — MVP How To (Hub + How to Excel)

**Data de criação:** 13/12/2026  
**Status:** Proposta inicial (aguardando validação do mantenedor; planejamento **não** comprova implementação nem deploy)

> **Fontes vigentes:** [PRD-how-to.md](../PRD-how-to.md) | [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | [CONTEXTO_PROJETO.md](../CONTEXTO_PROJETO.md) | [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md) | [helper-chat.md](../contracts/helper-chat.md) | [ADRs](../adr/).

---

## 1. Objetivo do MVP, Limites e Premissas

### 1.1 Objetivo da Versão (MVP v1.0)
Entregar em produção com domínio próprio o **Hub `How To`** e o subdomínio piloto completo **`How to Excel`** contendo 12 a 15 receitas interativas em PT-BR (com alternância EN), animação passo a passo das células, mini-planilha real validada no navegador (inclusive no mobile) e Helper IA contextualizado via Google Gemini API.

### 1.2 Premissas de Planejamento (Ajustáveis)
- **Equipe:** desenvolvimento individual (mantenedor + apoio de agentes IA), sem velocidade histórica medida ainda.
- **Cadência proposta:** sprints conceituais de **1 a 2 semanas** (sem datas fixas de calendário até confirmação de disponibilidade semanal do mantenedor).
- **Unidade de estimativa preliminar:** tamanhos relativos **`P`** (pequeno), **`M`** (médio) e **`G`** (grande), com grau de confiança indicado; devem ser recalibrados ao final da Sprint 1 com base no ritmo real.
- **Recorte:** cada sprint entrega um incremento executável, integrável e coberto por testes automatizados (sem empurrar testes ou integração para o final).

### 1.3 Definição de Concluído (DoD)
Um item só é considerado concluído quando:
1. Atende integralmente aos critérios de aceite, `RN-*` e contratos em `docs/contracts/` (sem violações silenciosas);
2. Possui testes automatizados escritos, executados e aprovados (Vitest / RTL / MSW / Playwright conforme camada), sem enfraquecer testes existentes;
3. Passa em `typecheck`, `lint` e `build` sem erros;
4. Atualiza `docs/CONTEXTO_PROJETO.md` e quaisquer documentos afetados caso haja mudança aprovada.

---

## 2. Backlog Priorizado do MVP

| ID | Entrega / Item | Origem | Prioridade | Esforço (Confiança) | Dependências | Critério de Aceite Principal (Observável) |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **HT-01** | Setup Next.js App Router + TS estrito + Tailwind v4 + Vitest/Playwright + limpeza das pastas vazias legadas | `ADR-0001`, `RNF-05` | P0 | P (Alta) | — | `npm run build`, `npm run lint`, Vitest e Playwright executam verdes no repo limpo |
| **HT-02** | Proxy/middleware multi-subdomínio (`hub`, `excel`, `word`, `data`) + `SubdomainConfig` + helper de URLs | `RF-01`, `UC1.1`, `RN-01`–`RN-03` | P0 | M (Alta) | HT-01 | `localhost:3000`, `excel.localhost:3000`, `word.localhost:3000`, `data.localhost:3000` e host desconhecido roteiam conforme contrato, com testes unitários |
| **HT-03** | Design System editorial (Light/Dark + tokens por subdomínio: Verde/Azul/Índigo) + Hub `How To` + páginas `EM_BREVE` (`word`, `data`) | `RF-01`, `RNF-03`, `RNF-04` | P0 | M (Alta) | HT-02 | Hub e páginas `EM_BREVE` renderizam em mobile/desktop com contraste ≥ 4,5:1 e troca de tema funcional |
| **HT-04** | Schemas Zod de `Recipe`, `PlaygroundConfig` extensível e catálogo estático + 1 receita piloto (`SOMA`) renderizada ponta a ponta | `RF-03`, `RN-04`, `RN-06`, `ADR-0002` | P0 | M (Alta) | HT-03 | Teste automatizado valida schema e unicidade de slugs; página `/receitas/soma` abre com explicação e erros comuns |
| **HT-05** | Motor de avaliação de fórmulas client-side (AST sem `eval`, PT-BR/EN, `;`/`,`, acentos opcionais, `$A$1`, erros pedagógicos, anti-hardcoding) | `RF-04`, `RN-08`–`RN-13`, `RNF-01`, `ADR-0004` | P0 | G (Média) | HT-01 | Bateria Vitest aprova todas as funções do MVP, precedência, ciclos `#REF!`, erros PT-BR, anti-hardcoding e tempo ≤ 50 ms |
| **HT-06** | Componente Mini-Planilha Interativa + barra de atalhos ao toque no mobile + dicas progressivas + botão reiniciar | `RF-04`, `UC4.1`, `RNF-03`, `RNF-04` | P0 | G (Média) | HT-04, HT-05 | Usuário conclui desafio `SOMA` em desktop e viewport `375px` usando teclado ou chips de atalho; células `locked` bloqueadas |
| **HT-07** | Player de Animação Passo a Passo das células (`Anterior`, `Play/Pause`, `Próximo`, `Reiniciar`) + suporte `prefers-reduced-motion` + seletor `PT-BR / EN` | `RF-03`, `UC3.1`, `RN-07`, `RNF-03` | P0 | M (Média) | HT-04 | Quadros destacam células corretamente, alternam fórmulas PT-BR/EN e respeitam `prefers-reduced-motion` |
| **HT-08** | Catálogo buscável e filtrável do `How to Excel` (busca sem acento/caixa, PT-BR/EN, `searchAliases`, filtros de nível e estado vazio) | `RF-02`, `UC2.1`, `RN-05` | P0 | M (Alta) | HT-04 | Busca por `"media"`, `"AVERAGE"`, `"travar"` retorna receitas certas; estado vazio exibe sugestões clicáveis |
| **HT-09** | Autoria e validação das receitas de *Primeiros Passos* (4) e *Fórmulas Básicas* (5) — total 9 receitas completas | `RF-02`, `RF-03`, `RF-04`, `RN-06` | P0 | G (Média) | HT-06, HT-07, HT-08 | 9 receitas validadas por Zod, cada uma com animação ≥ 2 passos, desafio testado e ≥ 2 erros comuns |
| **HT-10** | Autoria e validação das receitas *Intermediárias* (`SE`, `SOMASE`, `CONT.SE`, `PROCV`/`PROCX`, `CONCAT`/`&`) — total 14 receitas | `RF-02`, `RF-03`, `RF-04`, `RN-06` | P1 | G (Média) | HT-05, HT-09 | Todas as 14 receitas passam validação Zod e testes de solução PT-BR e EN no motor da mini-planilha |
| **HT-11** | Persistência local (`localStorage` — `howto:user-state:v1`): favoritos, receitas praticadas, tema e `formulaLocale` com fallback seguro | `RF-06`, `UC6.1`, `RN-18` | P1 | P (Alta) | HT-03, HT-06 | Preferências e marcadores persistem após reload; JSON corrompido ou `localStorage` bloqueado não quebram a UI |
| **HT-12** | Endpoint server-side `POST /api/chat` + `GET /api/health` + `LlmProviderAdapter` (Google Gemini Flash) + `RateLimiter` + erros RFC 7807 | `RF-05`, `RN-14`–`RN-16`, `RNF-02`, `ADR-0003` | P0 | M (Média) | HT-04 | Testes cobrem `200`, `400`, `404`, `429` (`Retry-After`), `503`, timeout 15s e ausência total de `GEMINI_API_KEY` no bundle cliente |
| **HT-13** | Painel/Drawer do Helper IA na página da receita (sugestões rápidas, contador de 600 chars, transparência de estado, resiliência em erro) | `RF-05`, `UC5.1`, `RN-17`, `RNF-06` | P0 | M (Alta) | HT-12 | Testes RTL+MSW confirmam envio contextualizado e comportamento resiliente em `429`/`503` sem mascarar falha |
| **HT-14** | SEO multi-subdomínio (Metadata dinâmica, Open Graph, `sitemap.xml`, `robots.txt` por subdomínio, bloqueio de `/s/*` direto) | `RF-01`, `RNF-01`, `contrato roteamento` | P1 | P (Alta) | HT-02, HT-10 | Cada receita gera título/descrição/OG próprios; acesso direto a `/s/excel` retorna `404` |
| **HT-15** | Auditoria de acessibilidade (`@axe-core/playwright`), suite E2E Playwright (mobile + desktop) e ajuste após teste real com iniciantes | `RNF-03`, `RNF-04`, `RNF-06` | P0 | M (Média) | HT-10, HT-11, HT-13 | Zero violações críticas/sérias axe-core; fluxos E2E verdes em `375x812` e `1280x800`; ajustes de clareza aplicados |
| **HT-16** | Deploy de produção (Vercel/Cloudflare), DNS wildcard (`*.<dominio>`), `GEMINI_API_KEY` e rate limit de produção + verificação pós-deploy | `CONTEXTO_PROJETO.md`, `ADR-0001`, `ADR-0003` | P0 | P (Média) | HT-14, HT-15 | `https://<dominio>`, `https://excel.<dominio>`, `word.<dominio>` e `data.<dominio>` no ar com SSL e `/api/chat` operacional |

---

## 3. Visão Geral das Sprints (Sequência Provisória)

| Sprint | Foco / Marco Demonstrável | Itens | Esforço Estimado | Pré-requisito Externo |
| :--- | :--- | :--- | :--- | :--- |
| **Sprint 1 (Detalhada)** | Fundação multi-subdomínio + Design System editorial + Hub + 1 receita vertical slice | `HT-01`, `HT-02`, `HT-03`, `HT-04` | `1P + 3M` | Nenhum |
| **Sprint 2 (Previsão)** | Coração interativo do `How to Excel`: motor de planilha PT-BR/EN, animações, busca e 9 receitas iniciais | `HT-05`, `HT-06`, `HT-07`, `HT-08`, `HT-09` | `3G + 2M` *(avaliar dividir `HT-09` se apertar)* | Recalibração pós-Sprint 1 |
| **Sprint 3 (Previsão)** | Receitas intermediárias (fechando 14) + Helper IA (Gemini API) + Persistência local | `HT-10`, `HT-11`, `HT-12`, `HT-13` | `1G + 2M + 1P` | `GEMINI_API_KEY` gerada no Google AI Studio |
| **Sprint 4 (Previsão)** | Hardening, SEO, Acessibilidade WCAG AA, E2E, teste real com usuários e Go-Live no domínio próprio | `HT-14`, `HT-15`, `HT-16` | `1M + 2P` | Domínio comprado + DNS + decisão de store do rate limit |

---

## 4. Plano Detalhado — Sprint 1 (Fundação & Fatia Vertical)

### Objetivo da Sprint 1
Colocar de pé a arquitetura multi-subdomínio em Next.js com identidade visual editorial, Hub funcional, páginas `EM_BREVE` (`word`, `data`), schema Zod validado e **1 receita vertical slice (`SOMA`)** abrindo em `excel.localhost:3000/receitas/soma` com testes automatizados e build verdes.

### Entrega Demonstrável ao Final da Sprint 1
- Navegar em `http://localhost:3000` (Hub `How To`) → clicar em **How to Excel** → abrir `http://excel.localhost:3000` com cor-tema verde → abrir a receita piloto `SOMA` (estrutura de 3 blocos com placeholder de playground pronto para Sprint 2) → testar `word.localhost:3000` (azul, `EM_BREVE`) e `data.localhost:3000` (índigo, `EM_BREVE`).

### Itens Selecionados na Sprint 1
1. **`HT-01`** — Setup do projeto Next.js App Router + TypeScript estrito + Tailwind CSS v4 + Vitest/RTL/Playwright + remoção das pastas vazias legadas (`data/`, `excel/`, `word/`).
2. **`HT-02`** — Proxy/middleware de subdomínios, `SubdomainConfig`, helper `buildSubdomainUrl` e testes de roteamento (incluindo redirecionamento de subdomínio desconhecido e bloqueio de `/s/*` direto).
3. **`HT-03`** — Design System editorial (tipografia, paleta Light/Dark, tokens semânticos verde/azul/índigo), layout compartilhado, página do Hub e páginas `EM_BREVE` para `word` e `data`.
4. **`HT-04`** — Schemas Zod completos de `Recipe` / `PlaygroundConfig` (com união discriminada pronta para `word`/`data`), loader estático e primeira receita piloto (`soma`) + testes de validação de schema e unicidade.

### Riscos e Mitigações da Sprint 1
- **Risco:** comportamento diferente de subdomínios `*.localhost` entre navegadores (Chrome resolve nativamente; Safari/outros podem exigir `/etc/hosts`).  
  **Mitigação:** documentar no `README.md` do projeto a opção de entrada em `/etc/hosts` se necessário e cobrir toda a lógica de resolução de `Host` com testes unitários independentes do navegador.
- **Risco:** superengenharia do Design System antes de validar a receita real.  
  **Mitigação:** construir apenas os primitivos usados pelo Hub, cabeçalho, cards e estrutura da receita.

### Critérios de Conclusão da Sprint 1
- `npm run lint`, `npm run typecheck`, `npm run build` e `npm test -- --run` executam com 100% de aprovação.
- Roteamento de `hub`, `excel`, `word`, `data` e subdomínio inválido verificado em testes.
- `docs/CONTEXTO_PROJETO.md` atualizado com o que foi realmente implementado localmente.

---

## 5. Riscos Transversais do MVP e Mitigações

| Risco | Impacto | Mitigação Planejada |
| :--- | :--- | :--- |
| **Ambiguidade de vírgula decimal PT-BR (`10,50`) vs. separador EN (`,`) no motor de fórmulas** (`HT-05`) | Alto — pode quebrar fórmulas válidas ou frustrar o iniciante | Investigação técnica (timebox curto) antes de codar o tokenizer em `HT-05`: diferenciar `,` entre dígitos de um literal numérico vs. separador entre argumentos, cobrindo com casos de teste dedicados |
| **Desconforto ao digitar fórmulas no celular** (`HT-06`) | Alto — parte do público abre links pelo WhatsApp | Barra de atalhos ao toque contextual por receita (`=`, `SOMA(`, `:`, `;`, `)`) validada em viewport `375px` já na Sprint 2 |
| **Rate limit em memória não compartilhado entre instâncias serverless** (`HT-12`, `HT-16`) | Médio — risco de consumo inesperado dos créditos da Gemini API em abertura pública | Abstrair `RateLimiter` na Sprint 3; usar memória em dev/beta fechado com amigos e plugar Upstash Redis / Cloudflare KV antes da divulgação pública |
| **Sobrecarga de escopo na Sprint 2 (`HT-05` + `HT-06` + `HT-07` + `HT-09`)** | Médio — atraso na entrega demonstrável | Se após a Sprint 1 a capacidade se mostrar menor, mover metade das receitas de `HT-09` para a Sprint 3, preservando o motor + 3 receitas completas na Sprint 2 |

---

## 6. Escopo Adiado / Pós-MVP (Não entra nestas 4 sprints)

- **Fase 2:** `How to Word` (simulador guiado de documento/formatação/ABNT) + evolução do Helper IA para ler o estado atual da mini-planilha (`spreadsheetSnapshot`).
- **Fase 3:** `How to Data` (foco técnico/estudantes de TI: `ds-visualizer` para listas, pilhas, filas, árvores, grafos, ordenação e Big-O + `sql-sandbox` com SQLite em WebAssembly).
- **Opcional futuro:** contas opcionais para sincronizar favoritos/progresso entre dispositivos.

## 7. Quando Recalibrar este Plano
Revisar estimativas e escopo das Sprints 2–4 imediatamente após o fechamento da **Sprint 1** (com base no tempo real gasto na fundação) e após a **Sprint 2** (quando o motor de fórmulas estiver medido e testado com 1–2 pessoas iniciantes).
