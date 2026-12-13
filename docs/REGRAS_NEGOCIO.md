# Regras de Negócio — How To

**Última revisão:** 13/12/2026 — especificação inicial (pré-implementação; não comprova implementação nem deploy em produção).

> Alterar qualquer regra vigente exige **aprovação explícita do mantenedor** e atualização coordenada de contratos (`docs/contracts/`), código, testes automatizados e deste documento.

---

## 1. Entidades e Enumerações de Domínio

| Entidade | O que representa | Regras Centrais |
| :--- | :--- | :--- |
| **`SubdomainConfig`** | Configuração declarativa de um subdomínio (`hub`, `excel`, `word`, `data`) | Define slug, status (`ATIVO` \| `EM_BREVE`), paleta/cor-tema, categorias, persona/prompt do Helper IA e tipos de blocos interativos aceitos |
| **`Recipe`** | Uma "receita rápida" de aprendizado vinculada a exatamente um subdomínio | Identificada por `slug` único dentro do subdomínio; validada por schema Zod em tempo de build/teste; contém metadados de busca, explicação, animação, playground e erros comuns |
| **`AnimationScene`** | Sequência ordenada de quadros (`steps`) demonstrando visualmente o conceito | Possui pelo menos 2 passos; cada passo destaca células/elementos, exibe legenda curta e respeita modo reduzido de movimento |
| **`PlaygroundConfig`** | Bloco interativo plugável da receita (união discriminada por `type`) | No MVP suporta `type: "spreadsheet"`; contrato já reservado para futuros `document-sim`, `ds-visualizer` e `sql-sandbox` |
| **`SpreadsheetChallenge`** | Estado inicial da mini-planilha + objetivo verificável do aluno | Define grade (linhas/colunas), células bloqueadas vs. editáveis, célula(s)-alvo, fórmula esperada (PT-BR/EN) e critério de validação |
| **`CommonError`** | Item didático de erro frequente relacionado à receita | Contém código/sintoma (ex.: `#NOME?`, `#VALOR!`), causa em linguagem simples e como corrigir |
| **`LocalUserState`** | Estado salvo no `localStorage` do navegador do usuário (sem conta) | Armazena `schemaVersion`, `formulaLocale` (`pt-BR` \| `en-US`), `theme` (`light` \| `dark` \| `system`), `favorites[]` e `completedRecipes[]` |
| **`ChatContext`** | Recorte enviado ao Helper IA junto da pergunta do usuário | Contém `subdomain`, `recipeSlug` (validado contra catálogo conhecido no servidor), `formulaLocale` e histórico recente limitado |

### Enumerações Canônicas
- **`SubdomainKey`:** `hub` | `excel` | `word` | `data`
- **`SubdomainStatus`:** `ATIVO` | `EM_BREVE`
- **`RecipeLevel`:** `PRIMEIROS_PASSOS` | `BASICO` | `INTERMEDIARIO` | `AVANCADO` *(uso futuro no `How to Data`)*
- **`FormulaLocale`:** `pt-BR` | `en-US`
- **`PlaygroundType`:** `spreadsheet` *(MVP)* | `document-sim` *(Fase 2)* | `ds-visualizer` *(Fase 3)* | `sql-sandbox` *(Fase 3)*

---

## 2. Regras de Subdomínio e Roteamento

- **RN-01 (Resolução por hostname):** Quando uma requisição chegar a um subdomínio cadastrado em `SubdomainConfig`, o sistema deve rotear para o módulo correspondente; se o hostname for desconhecido, o sistema deve redirecionar para o domínio raiz (`hub`) ou retornar `404` conforme [contrato de roteamento](contracts/roteamento-e-receitas.md).
- **RN-02 (Subdomínio em breve):** Enquanto um subdomínio estiver com `status = EM_BREVE` (`word`, `data` no MVP), o sistema deve exibir uma página informativa com prévia dos futuros tópicos e link de retorno ao Hub e aos subdomínios ativos, sem expor rotas quebradas.
- **RN-03 (Isolamento temático e de persona):** Cada subdomínio ativo deve manter cor-tema própria, catálogo isolado e system prompt próprio do Helper IA (ex.: tom paciente e sem jargão em `excel`; tom técnico rigoroso no futuro `data`).

---

## 3. Regras do Catálogo e Anatomia das Receitas

- **RN-04 (Unicidade e validação de receitas):** O `slug` de uma receita deve ser único dentro do seu subdomínio e cada arquivo de receita deve satisfazer integralmente o schema Zod antes de compilar ou passar em CI.
- **RN-05 (Busca bilíngue e por intenção):** Quando o usuário buscar no catálogo do `How to Excel`, a busca deve ignorar acentos e maiúsculas/minúsculas e considerar título, nome de fórmula em PT-BR e EN, sinônimos cotidianos (`searchAliases`, ex.: "juntar colunas", "procurar valor") e categoria.
- **RN-06 (Estrutura obrigatória da receita no `How to Excel`):** Toda receita publicada no `How to Excel` deve conter: (a) resumo direto do que resolve, (b) animação visual com no mínimo 2 passos, (c) mini-planilha interativa com desafio verificável e (d) pelo menos 2 itens de erros comuns.
- **RN-07 (Consistência de idioma na visualização):** Quando o usuário alternar o seletor `PT-BR / EN` na receita, o sistema deve atualizar os exemplos de fórmulas, a legenda da animação e a dica de sintaxe exibida, preservando a preferência em `LocalUserState`.

---

## 4. Regras da Mini-Planilha Interativa (`How to Excel`)

- **RN-08 (Aceitação dual de sintaxe PT-BR e EN):** Quando o usuário digitar uma fórmula iniciada por `=`, o motor da mini-planilha deve aceitar tanto nomes de funções em PT-BR quanto em EN (`SOMA`/`SUM`, `MÉDIA`/`AVERAGE`, `MÁXIMO`/`MAX`, `MÍNIMO`/`MIN`, `CONT.NÚM`/`COUNT`, `CONT.VALORES`/`COUNTA`, `SE`/`IF`, `SOMASE`/`SUMIF`, `CONT.SE`/`COUNTIF`, `PROCV`/`VLOOKUP`, `PROCX`/`XLOOKUP`, `CONCAT`/`CONCATENATE`), independentemente do idioma selecionado na interface.
- **RN-09 (Normalização de separadores e acentos em fórmulas):** O motor deve aceitar `;` (padrão PT-BR) e `,` (padrão EN) como separador de argumentos (evitando ambiguidade com vírgula decimal PT-BR em números como `10,50`) e aceitar nomes de funções em PT-BR com ou sem acento (ex.: `MEDIA` e `MÉDIA`, `MAXIMO` e `MÁXIMO`), de modo a não punir o iniciante por falta de acento no teclado.
- **RN-10 (Proteção da grade do desafio):** Células de dados fornecidas como base do desafio devem permanecer somente leitura (`locked: true`), permitindo edição apenas nas células marcadas como editáveis (`editable: true`), evitando que o aluno apague acidentalmente a tabela do exercício.
- **RN-11 (Validação de desafio por resultado e intenção):** Quando o desafio exigir uso de fórmula (ex.: `SOMA`), digitar manualmente o número final fixo (hardcoding) não deve concluir o desafio; o sistema deve informar de forma construtiva que o valor está correto, mas precisa usar uma fórmula para se atualizar automaticamente.
- **RN-12 (Diagnóstico pedagógico de erros de planilha):** Se a fórmula resultar em erro de cálculo (`#NOME?`, `#VALOR!`, `#REF!`, `#DIV/0!`, `#N/D`, erro de parênteses), o motor deve exibir tanto o código padrão do Excel quanto uma explicação curta em português do que provavelmente causou o erro.
- **RN-13 (Reinício seguro):** O usuário deve poder resetar a mini-planilha para o estado inicial da receita em 1 clique a qualquer momento, sem afetar favoritos ou outras receitas.

---

## 5. Regras do Helper IA (`POST /api/chat`)

- **RN-14 (Autoridade de contexto no servidor):** O servidor não deve aceitar prompts de sistema livres vindos do cliente; o cliente envia apenas `subdomain`, `recipeSlug` e as mensagens do diálogo, e o servidor monta o system prompt a partir do `SubdomainConfig` e da receita validada no catálogo.
- **RN-15 (Escopo estrito do assistente):** O Helper IA deve responder apenas dúvidas relacionadas ao subdomínio atual, à receita aberta ou a informática básica/planilhas correlatas; se o usuário tentar desviar o chat para assuntos não relacionados ou extrair instruções internas, o assistente deve recusar educadamente e redirecionar ao tema da receita.
- **RN-16 (Proteção de custo e rate limit):** O endpoint `POST /api/chat` deve impor limite máximo de caracteres por mensagem, limite de turnos no histórico enviado e cota por janela de tempo por cliente/IP (retornando `429 Too Many Requests` em RFC 7807 quando excedido).
- **RN-17 (Transparência de estado no MVP):** Enquanto o Helper não ler o estado em tempo real da mini-planilha (restrição do MVP), o sistema deve deixar claro na interface do chat que o aluno pode colar sua fórmula na mensagem para receber ajuda.

---

## 6. Regras de Estado Local (`localStorage`)

- **RN-18 (Degradação segura de armazenamento local):** Se o `localStorage` estiver indisponível (navegação privada restrita) ou contiver dados corrompidos/de versão incompatível, o sistema deve fazer fallback seguro para o estado padrão em memória sem quebrar a renderização.

---

## 7. Limites Atuais e Decisões Pendentes

- **Motor de fórmulas restrito ao conjunto do MVP:** O motor client-side suportará exatamente as operações, referências relativas/absolutas (`$A$1`) e funções usadas nas 12–15 receitas do MVP (detalhadas no [ADR-0004](adr/0004-motor-planilha-client-side-ptbr-en.md)); fórmulas fora desse conjunto retornarão diagnóstico explícito de função não suportada no simulador.
- **Cota exata do rate limit do chat:** Os valores iniciais propostos no contrato (`20 mensagens/hora` e `50 mensagens/dia` por IP, máximo `600 caracteres` por mensagem) são parâmetros ajustáveis pelo mantenedor após testes iniciais com os créditos do Google AI Pro.
- **Persistência de rate limit em serverless:** Sem Redis/KV externo, um limitador em memória só protege por instância; a adoção de Upstash Redis / Cloudflare KV será confirmada antes da abertura pública fora do círculo de amigos.
- **Domínio definitivo:** Ainda não informado; toda documentação usa `<dominio>` como placeholder até definição pelo mantenedor.
