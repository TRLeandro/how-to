# Caso de Uso Expandido

### [UC2.1] — Buscar e Filtrar Receitas no Catálogo do How to Excel

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC2.1 |
| **Requisito de origem** | `RF-02` |
| **Autorização** | Acesso público (sem autenticação) |
| **Ator Principal** | Aluno Iniciante |
| **Atores Secundários / Interessados** | — |
| **Pré-condições** | 1. Usuário encontra-se na página inicial do `How to Excel` (`excel.<dominio>`). |
| **Pós-condições (Sucesso)** | 1. Lista de receitas visíveis reflete o termo pesquisado e os filtros ativos, permitindo abrir qualquer receita em 1 clique. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Visualiza a barra de busca em destaque e os filtros de categoria/nível (`Primeiros Passos`, `Básicas`, `Intermediárias`, `Favoritas`). | O sistema exibe todas as 12–15 receitas publicadas organizadas por categoria, indicando badges de "Praticada" ou "Favorita" conforme `localStorage`. |
| **2** | Digita um termo na busca (ex.: `"somar"`, `"VLOOKUP"`, `"procv"`, `"travar"`). | O sistema normaliza acentos e caixa alta/baixa e filtra instantaneamente por título, fórmula PT-BR/EN, `searchAliases` e categoria (`RN-05`). |
| **3** | Seleciona opcionalmente um filtro de nível ou categoria. | O sistema combina a busca textual com o filtro selecionado e atualiza a contagem de resultados. |
| **4** | Clica no card da receita desejada. | O sistema abre a página da receita (`/receitas/<slug>`). |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **2a** | Usuário limpa o campo de busca ou clica em "Limpar filtros". | O sistema restaura imediatamente a exibição completa do catálogo. |
| **3a** | Usuário ativa o filtro `Favoritas` sem ter favoritado nenhuma receita ainda. | O sistema informa que ainda não há receitas favoritas e oferece botão para voltar a todas as receitas. |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **2b** | Nenhuma receita corresponde ao termo digitado. | O sistema exibe estado vazio orientativo com sugestão de termos populares (ex.: `SOMA`, `PROCV`, `SE`, `porcentagem`) e botão para limpar a busca. |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-05** | Regra de Negócio | Busca sem distinção de acentos/maiúsculas cobrindo PT-BR, EN e sinônimos cotidianos. |
| **RNF-03** | Requisito Não Funcional | Campo de busca, filtros e cards navegáveis por teclado com foco visível e `aria-live` anunciando a quantidade de resultados. |
