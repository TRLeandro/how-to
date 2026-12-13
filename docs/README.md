# Documentação do Projeto How To

> **Última revisão:** 13/12/2026 — especificação inicial (pré-implementação; nenhum código de aplicação ou deploy existe nesta data).

Cada assunto possui **uma única fonte da verdade (SSOT)**. Os documentos resumidos apontam por link para a referência principal; não duplique listas de regras, payloads ou modelos de domínio em múltiplos arquivos.

## Índice Mestre (SSOT)

| Pergunta | Referência Principal | Escopo de Manutenção |
| :--- | :--- | :--- |
| Qual é a visão técnica, a stack e o estado real do repositório? | [CONTEXTO_PROJETO.md](CONTEXTO_PROJETO.md) | Stack, arquitetura multi-subdomínio, entregas reais e pendências operacionais |
| Qual problema o produto resolve, qual é o escopo do MVP e quais são os RFs/RNFs? | [PRD-how-to.md](PRD-how-to.md) | Problema, stakeholders, jornadas, escopo positivo/negativo e catálogo `RF`/`RNF`/`UC` |
| Quais são as entidades, enumerações, regras de negócio (`RN-*`) e limites atuais? | [REGRAS_NEGOCIO.md](REGRAS_NEGOCIO.md) | Entidades de domínio, regras transversais, convenções PT-BR/EN e limites atuais |
| O que cada ator faz passo a passo (fluxos principais, alternativos e exceções)? | [Casos de Uso](casos-de-uso/) | Casos de uso expandidos (`UC1.1` a `UC6.1`) |
| Quais são as histórias de usuário e critérios de aceite do MVP? | [Histórias de Usuário](historias-de-usuario/) | Histórias INVEST e critérios verificáveis por `RF` |
| Quais são os contratos de roteamento, receitas, mini-planilha e API de IA? | [Contratos](contracts/) | [roteamento-e-receitas.md](contracts/roteamento-e-receitas.md), [helper-chat.md](contracts/helper-chat.md) e [openapi.yaml](contracts/openapi.yaml) |
| Quais decisões arquiteturais foram tomadas e por quê? | [ADRs](adr/) | Contexto, decisão, alternativas rejeitadas e consequências |
| Como o MVP será entregue por sprint? | [Plano de Sprints](sprints/plano-mvp-sprints.md) | Backlog priorizado, sequência de sprints, riscos e critérios de conclusão |

## Vigente vs. Histórico

- **Documentação vigente:** `CONTEXTO_PROJETO.md`, `PRD-how-to.md`, `REGRAS_NEGOCIO.md`, `casos-de-uso/`, `contracts/` e `adr/` descrevem o alvo aprovado ou o comportamento vigente do sistema.
- **Documentação histórica / planejamento:** arquivos em `docs/sprints/` e `docs/historias-de-usuario/` orientam execução e preservam decisões de planejamento; **nunca** comprovam implementação concluída nem deploy em produção.
- **Imutabilidade:** requisitos (`RF-*`, `RNF-*`), regras (`RN-*`) e contratos vigentes não podem ser violados ou alterados silenciosamente durante o desenvolvimento. Qualquer conflito exige parada, análise de impacto e autorização explícita do mantenedor.

## Matriz de Atualização Coordenada

| Mudança | Arquivos a atualizar na mesma tarefa |
| :--- | :--- |
| Regra de negócio, fórmula suportada, limite de cota ou validação | `docs/REGRAS_NEGOCIO.md` + contrato afetado (`docs/contracts/`) + testes automatizados |
| Rota HTTP, payload, rate limit ou erro RFC 7807 | `docs/contracts/helper-chat.md` + `docs/contracts/openapi.yaml` + API + cliente + testes |
| Schema de receita, `SubdomainConfig` ou armazenamento local | `docs/contracts/roteamento-e-receitas.md` + `docs/REGRAS_NEGOCIO.md` + schemas Zod + testes |
| Fluxo de tela, pré-condição ou exceção de uso | `docs/casos-de-uso/rf-X/caso_de_uso_ucX.Y.md` + testes de componente/E2E |
| Decisão arquitetural estrutural | Novo ADR em `docs/adr/NNNN-*.md` + `docs/CONTEXTO_PROJETO.md` |
| Entrega concluída, nova dependência ou pendência operacional | `docs/CONTEXTO_PROJETO.md` |
