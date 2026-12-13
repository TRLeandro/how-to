# Contrato — API do Helper IA e Saúde (`/api/chat` e `/api/health`)

> **Status:** Proposto (aguardando aprovação do mantenedor — nenhum código implementado em 13/12/2026).  
> **Fontes:** [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md#5-regras-do-helper-ia-post-apichat) | [openapi.yaml](openapi.yaml) | [ADR-0003](../adr/0003-helper-llm-gemini-com-proxy-server-side.md) | Requisitos: `RF-05`, `UC5.1`, `RN-14`–`RN-17`, `RNF-02`, `RNF-06`.

---

## 1. Autenticação, Proteção e Escopo

- **Autenticação de usuário:** Nenhuma (acesso aberto no MVP).
- **Proteção server-side:**
  - A credencial `GEMINI_API_KEY` existe exclusivamente no servidor (Next.js Route Handler).
  - Controle de abuso por IP/janela de tempo (rate limit): parâmetros iniciais **20 mensagens/hora** e **50 mensagens/dia** por IP (ajustáveis via variáveis de ambiente `CHAT_RATE_LIMIT_HOURLY` e `CHAT_RATE_LIMIT_DAILY`).
  - Validação estrita de origem (`Origin`/`Referer` compatível com o domínio configurado quando presente) e validação de schema Zod no corpo JSON.
  - O servidor **nunca** aceita `systemPrompt` ou instruções de sistema no payload do cliente (`RN-14`).

---

## 2. Rotas e Payloads

| Método e Rota | Permissão / Proteção | Entrada | Resposta de Sucesso | Regras e Status HTTP |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/chat` | Público + Rate Limit por IP | `ChatRequestDTO` | `ChatResponseDTO` | `200 OK`; `400` payload inválido; `404` receita desconhecida; `429` cota excedida; `503` provedor indisponível |
| `GET /api/health` | Público | — | `{ status: "ok", timestamp }` | `200 OK`; não expõe segredos nem variáveis de ambiente |

### Formatos JSON

#### `ChatRequestDTO` (Entrada de `POST /api/chat`)
```json
{
  "subdomain": "excel",
  "recipeSlug": "soma",
  "formulaLocale": "pt-BR",
  "messages": [
    { "role": "user", "content": "Posso usar SOMA para células que não estão juntas?" }
  ]
}
```
- `subdomain`: obrigatório, enum `"excel" | "word" | "data"` (no MVP, apenas subdomínio com `status = ATIVO` é aceito; caso contrário retorna `404`).
- `recipeSlug`: obrigatório, string `1..100` caracteres, deve existir no catálogo oficial do subdomínio.
- `formulaLocale`: obrigatório, enum `"pt-BR" | "en-US"`.
- `messages`: obrigatório, array com `1..10` mensagens (histórico recente limitado pelo cliente e validado no servidor); última mensagem deve ter `role: "user"`; cada `content` entre `1` e `600` caracteres (após `trim()`).

#### `ChatResponseDTO` (Resposta `200 OK`)
```json
{
  "reply": "Sim! Você pode separar células que não estão juntas usando ponto e vírgula, por exemplo: =SOMA(B2; B5; D1).",
  "remainingHourly": 19,
  "remainingDaily": 49
}
```
- `reply`: texto simples / Markdown seguro (sem HTML bruto) pronto para renderização segura no cliente.
- `remainingHourly` e `remainingDaily`: inteiros `>= 0` para transparência de cota na UI (opcional exibir aviso apenas quando estiver baixo).

---

## 3. Estados e Invariantes (*Design by Contract*)

- **Pré-condição:** `recipeSlug` deve existir no catálogo estático carregado pelo servidor; caso contrário a LLM **não** é invocada (evita gasto de tokens em requisições inválidas).
- **Montagem de prompt:** o servidor combina `SubdomainConfig.helperSystemPrompt` + resumo factual da `Recipe` (título, sintaxe PT-BR/EN, erros comuns) + `formulaLocale` preferido + regras de recusa fora de escopo (`RN-15`).
- **Timeout:** chamada à Gemini API abortada após `15 s` (`AbortSignal.timeout(15000)`), convertida em `503 Service Unavailable`.
- **Logs sem PII:** o servidor registra apenas metadados técnicos (status HTTP, latência, `subdomain`, `recipeSlug`, código de erro do provedor), sem persistir conteúdo de mensagens nem endereços IP em texto claro em logs permanentes.

---

## 4. Erros Estruturados (RFC 7807 — `application/problem+json`)

Todos os erros retornam `Content-Type: application/problem+json` no formato `ProblemDetails`:

| Status | `type` (URI) | Quando ocorre | Campos extras | Comportamento obrigatório do consumidor (UI) |
| :---: | :--- | :--- | :--- | :--- |
| `400` | `https://howto.app/errors/validation-error` | JSON malformado, mensagem vazia, > 600 chars ou > 10 mensagens | `errors: [{ field, message }]` | Exibir aviso de validação próximo ao campo; manter texto digitado para edição |
| `404` | `https://howto.app/errors/recipe-not-found` | `subdomain` inativo ou `recipeSlug` inexistente | — | Exibir aviso de contexto inválido sem travar a página |
| `429` | `https://howto.app/errors/rate-limit-exceeded` | Cota horária ou diária excedida (`RN-16`) | `retryAfterSeconds` + header `Retry-After` | Desabilitar temporariamente envio com mensagem amigável informando quando tentar de novo |
| `503` | `https://howto.app/errors/assistant-unavailable` | Falha de rede, timeout da Gemini API ou `GEMINI_API_KEY` ausente | — | Exibir erro claro + botão "Tentar novamente"; manter receita e mini-planilha intactas |

> **Regra de resiliência do consumidor (`RNF-06`):** falha HTTP (`4xx`/`5xx`/rede) **nunca** deve renderizar uma resposta falsa/mock como se fosse da IA nem ocultar o erro silenciosamente.

---

## 5. Efeitos Colaterais, Transição e Evolução

- **Efeitos colaterais:** nenhum dado de usuário é persistido em banco de dados no MVP; apenas incremento de contador efêmero de rate limit.
- **Evolução prevista (Fase 2 — aditiva e retrocompatível):** inclusão opcional de campo `spreadsheetSnapshot?` no `ChatRequestDTO` para permitir que o Helper inspecione a fórmula atual digitada na mini-planilha sem quebrar clientes existentes.

---

## 6. Verificação do Contrato (a criar na Sprint 3)

- Route Handler `/api/chat` (validação, RFC 7807, rate limit, timeout, mock do adapter Gemini): `npm test -- --run src/app/api/chat`
- Componente do Helper IA (MSW cobrindo `200`, `400`, `429`, `503`): `npm test -- --run src/core/chat`
- E2E Playwright (fluxo completo com interceptação determinística): `npx playwright test tests/e2e/helper-chat.spec.ts`
