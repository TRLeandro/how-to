# ADR-0003: Helper IA com Google Gemini API via Proxy Server-Side e Interface Agnóstica

- **Data:** 13/12/2026
- **Status:** Aceito (pré-implementação)
- **Requisitos / Contratos afetados:** `RF-05`, `RN-14`–`RN-17`, `RNF-02`, `RNF-06`, [helper-chat.md](../contracts/helper-chat.md), [openapi.yaml](../contracts/openapi.yaml)

## Contexto
O MVP inclui um chat Helper contextualizado na receita aberta. O mantenedor possui assinatura Google AI Pro (com créditos mensais de Gemini API) e deseja acesso aberto sem login, o que exige proteção rigorosa da chave de API e controle de custo contra abuso.

## Decisão
Expor o endpoint server-side `POST /api/chat` em Next.js Route Handler, utilizando uma interface interna agnóstica (`LlmProviderAdapter`) com implementação inicial para **Google Gemini API** (modelo Flash). O servidor é a única autoridade sobre o `systemPrompt` (montado a partir do `SubdomainConfig` e da `Recipe` validada no catálogo), aplica validação Zod, rate limit por IP/janela e retorna erros padronizados em **RFC 7807**.

## Alternativas Consideradas e Rejeitadas
- **Chamar a Gemini API direto do navegador:** rejeitada imediatamente por expor a API key ao cliente e permitir abuso ilimitado (`RNF-02`).
- **Acoplar diretamente o SDK do provedor dentro do Route Handler:** dificultaria trocar para OpenAI/Anthropic ou mockar determinística e isoladamente em testes.
- **Exigir login obrigatório só para usar o chat:** aumentaria a fricção para usuários iniciantes no MVP.

## Consequências
- **Positivas:** chave protegida no servidor, troca de provedor/modelo isolada em 1 adapter, previsibilidade de custo por rate limit, erros transparentes em RFC 7807.
- **Negativas / Trade-offs:** em hospedagem serverless, rate limit puramente em memória não compartilha contagem entre instâncias frias; para abertura pública ampla será necessário plugar um store distribuído leve (ex.: Upstash Redis / Cloudflare KV) atrás da interface `RateLimiter`.
- **Ações de acompanhamento:** abstrair `RateLimiter` desde a Sprint 3 (implementação em memória para dev + opção Redis/KV via env) e cobrir todos os status (`200`, `400`, `404`, `429`, `503`) em testes automatizados.
