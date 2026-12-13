# Caso de Uso Expandido

### [UC3.1] — Explorar Receita Interativa e Animação Passo a Passo

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC3.1 |
| **Requisito de origem** | `RF-03` |
| **Autorização** | Acesso público (sem autenticação) |
| **Ator Principal** | Aluno Iniciante |
| **Atores Secundários / Interessados** | — |
| **Pré-condições** | 1. Receita com `<slug>` existente e válida no catálogo do `How to Excel`. |
| **Pós-condições (Sucesso)** | 1. Aluno visualiza a explicação, controla os passos da animação das células, consulta erros comuns e alterna idioma PT-BR/EN conforme preferência. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Abre `/receitas/<slug>`. | O sistema renderiza a receita nos blocos definidos (`RN-06`): cabeçalho com seletor `PT-BR / EN` e botão de favorito, explicação direta, player de animação das células, mini-planilha interativa e seção de erros comuns. |
| **2** | Clica em "Reproduzir" ou "Próximo passo" no player de animação. | O sistema avança o quadro da animação, destacando visualmente as células lidas, a fórmula montada e o resultado na célula de destino, acompanhado de legenda explicativa curta. |
| **3** | Alterna o seletor de idioma de fórmula para `EN` (ou retorna para `PT-BR`). | O sistema atualiza os exemplos de fórmula, legendas da animação e sintaxe de referência para o idioma escolhido e salva em `LocalUserState` (`RN-07`). |
| **4** | Consulta a seção "Erros comuns". | O sistema exibe os erros frequentes (ex.: `#NOME?`, `;` vs `,`) com causa em português simples e como corrigir. |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **2a** | Usuário tem `prefers-reduced-motion: reduce` ativo no sistema operacional. | O player desativa transições de deslocamento/escala e realiza trocas de estado instantâneas com destaque visual claro (`RNF-03`), mantendo controle manual passo a passo. |
| **2b** | Usuário clica em "Passo anterior" ou "Reiniciar". | O player volta ao quadro anterior ou ao estado inicial da cena. |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **1a** | Usuário acessa um `<slug>` inexistente em `/receitas/<slug>`. | O sistema retorna HTTP `404` com página de receita não encontrada e link direto para o catálogo do `How to Excel`. |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-06** | Regra de Negócio | Presença obrigatória dos 3 blocos + erros comuns em toda receita publicada. |
| **RN-07** | Regra de Negócio | Sincronização da visualização de fórmulas com o idioma selecionado (`pt-BR` \| `en-US`). |
| **RNF-03** | Requisito Não Funcional | Controles de animação operáveis por teclado e compatíveis com `prefers-reduced-motion`. |
