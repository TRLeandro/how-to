# Caso de Uso Expandido

### [UC6.1] — Gerenciar Preferências Locais, Favoritos e Receitas Praticadas

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC6.1 |
| **Requisito de origem** | `RF-06` |
| **Autorização** | Acesso público local (sem conta; dados restritos ao navegador do usuário) |
| **Ator Principal** | Aluno Iniciante |
| **Atores Secundários / Interessados** | — |
| **Pré-condições** | 1. Usuário navega no Hub ou em qualquer página do `How to Excel`. |
| **Pós-condições (Sucesso)** | 1. Preferências e marcadores atualizados na interface e persistidos em `localStorage` sob schema versionado. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Marca ou desmarca uma receita como favorita (no card do catálogo ou no cabeçalho da receita). | O sistema atualiza o ícone visual imediatamente e grava `favorites[]` em `LocalUserState`. |
| **2** | Alterna o tema visual (`Claro` / `Escuro`) ou o idioma de fórmulas (`PT-BR` / `EN`). | O sistema aplica a alteração imediatamente em toda a interface e persiste a escolha em `LocalUserState`. |
| **3** | Fecha e reabre o site posteriormente no mesmo navegador. | O sistema lê e valida `LocalUserState`, restaurando tema, idioma de fórmulas, favoritos e receitas praticadas sem flicker brusco de tema. |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **1a** | Usuário conclui o desafio de uma mini-planilha (`UC4.1`). | O sistema adiciona automaticamente o `slug` a `completedRecipes[]` em `LocalUserState`. |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **3a** | `localStorage` está bloqueado, cheio ou contém JSON inválido/corrompido. | O sistema ignora o payload inválido, inicializa estado padrão em memória (`light`, `pt-BR`, listas vazias) e mantém a aplicação 100% funcional (`RN-18`). |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-07** | Regra de Negócio | Persistência da preferência `formulaLocale` entre visitas. |
| **RN-18** | Regra de Negócio | Fallback seguro em caso de falha ou corrupção do `localStorage`. |
| **RNF-02** | Requisito Não Funcional | Nenhum dado pessoal identificável gravado ou enviado a servidor. |
