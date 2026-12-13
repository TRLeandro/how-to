# Caso de Uso Expandido

### [UC5.1] — Tirar Dúvida com o Helper IA no Contexto da Receita

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC5.1 |
| **Requisito de origem** | `RF-05` |
| **Autorização** | Acesso público protegido por rate limit / cota por IP no servidor |
| **Ator Principal** | Aluno Iniciante |
| **Atores Secundários / Interessados** | Provedor externo (Google Gemini API) |
| **Pré-condições** | 1. Usuário encontra-se em uma receita válida do `How to Excel`. 2. Variável server-side `GEMINI_API_KEY` configurada no servidor. |
| **Pós-condições (Sucesso)** | 1. Resposta didática em PT-BR exibida no histórico da sessão atual do painel do Helper IA. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Abre o painel/drawer do Helper IA na página da receita. | O sistema exibe mensagem de boas-vindas contextualizada à receita atual, sugestões de perguntas rápidas e nota transparente de que o usuário pode colar sua fórmula no chat (`RN-17`). |
| **2** | Digita uma pergunta (ou clica em uma pergunta sugerida) e envia. | O cliente valida não-vazio e limite de caracteres, exibe estado de carregamento e envia `POST /api/chat` com `subdomain`, `recipeSlug`, `formulaLocale` e histórico recente limitado. |
| **3** | — | O servidor valida o payload com Zod, verifica o rate limit (`RN-16`), resolve o contexto oficial da receita no catálogo (`RN-14`), monta o system prompt do subdomínio e chama a Gemini API via adapter agnóstico. |
| **4** | — | O servidor retorna a resposta estruturada (`200 OK`) e o cliente renderiza o texto de forma segura (sem HTML não confiável) no painel do chat (`RNF-02`). |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **1a** | Usuário fecha e reabre o painel na mesma receita sem recarregar a página. | O histórico recente da conversa permanece visível na sessão em memória da receita. |
| **3a** | Usuário faz pergunta fora do tema (ex.: receita de bolo ou tentativa de extrair o prompt do sistema). | O assistente recusa educadamente e redireciona para o tema da receita atual (`RN-15`). |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **2a** | Mensagem excede 600 caracteres ou está vazia. | Cliente bloqueia envio com contador claro; se enviado diretamente à API, o servidor retorna `400 Bad Request` (RFC 7807). |
| **3b** | Usuário excedeu a cota horária ou diária configurada. | O servidor retorna `429 Too Many Requests` (RFC 7807) com `retryAfterSeconds`; a UI exibe aviso gentil informando quando tentar novamente, mantendo a receita e a mini-planilha intactas (`RNF-06`). |
| **3c** | Gemini API falha, retorna timeout ou `GEMINI_API_KEY` indisponível. | O servidor retorna `503 Service Unavailable` (RFC 7807) sem vazar detalhes internos/chaves; a UI exibe erro amigável com botão "Tentar novamente" e **nunca** simula resposta da IA (`RNF-06`). |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-14** a **RN-17** | Regras de Negócio | Autoridade de contexto no servidor, escopo do assistente, proteção de custo e transparência de estado. |
| **RNF-02** | Requisito Não Funcional | Zero exposição de `GEMINI_API_KEY` no bundle; sanitização de saída; validação Zod. |
| **RNF-06** | Requisito Não Funcional | Falha no chat não afeta o restante da página da receita. |
