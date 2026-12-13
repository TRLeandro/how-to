# Caso de Uso Expandido

### [UC4.1] — Praticar Fórmula na Mini-Planilha Interativa

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC4.1 |
| **Requisito de origem** | `RF-04` |
| **Autorização** | Acesso público (sem autenticação) |
| **Ator Principal** | Aluno Iniciante |
| **Atores Secundários / Interessados** | — |
| **Pré-condições** | 1. Usuário encontra-se em uma receita com bloco `PlaygroundConfig` de tipo `spreadsheet`. |
| **Pós-condições (Sucesso)** | 1. Fórmula avaliada com sucesso, desafio validado, feedback positivo exibido e receita registrada como praticada em `LocalUserState`. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Lê o enunciado curto do desafio da mini-planilha e seleciona a célula-alvo destacada (editável). | O sistema destaca a célula ativa, exibe seu endereço (ex.: `B6`) na barra de fórmulas e mantém células de dados protegidas contra edição acidental (`RN-10`). |
| **2** | Digita a fórmula (ex.: `=SOMA(B2:B5)` ou `=SUM(B2:B5)`) e confirma com `Enter` (ou botão "Aplicar"). | O motor avalia a fórmula client-side em ≤ 50 ms (`RNF-01`), aceitando PT-BR ou EN, acentos opcionais e separadores `;` ou `,` (`RN-08`, `RN-09`). |
| **3** | — | O sistema exibe o valor calculado na célula, valida se o desafio foi cumprido (valor + uso de fórmula exigida) e apresenta feedback de conclusão, marcando a receita como praticada em `localStorage`. |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **2a** | Usuário acessa em dispositivo móvel (viewport estreita). | O sistema exibe barra de atalhos ao toque com chips contextuais (ex.: `=`, `SOMA(`, `:`, `;`, `)`) que inserem o token diretamente na posição atual da barra de fórmulas. |
| **2b** | Usuário clica em "Ver dica". | O sistema revela dica progressiva (1º: estrutura da fórmula; 2º: exemplo comentado) sem preencher automaticamente, exceto se o usuário pedir explicitamente "Ver solução". |
| **3a** | Usuário clica em "Reiniciar planilha". | O sistema restaura todas as células editáveis ao estado inicial do desafio (`RN-13`). |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **1a** | Usuário tenta editar uma célula bloqueada (`locked: true`). | O sistema impede a edição e exibe aviso sutil apontando qual célula está liberada para o exercício (`RN-10`). |
| **2c** | Usuário digita diretamente o número final correto sem usar fórmula (ex.: `150` em vez de `=SOMA(B2:B5)`). | O sistema exibe o número, mas não conclui o desafio; apresenta orientação construtiva explicando que o valor bate, porém precisa ser calculado por fórmula (`RN-11`). |
| **2d** | Fórmula contém erro de sintaxe, nome inválido, divisão por zero ou referência inválida (`#NOME?`, `#VALOR!`, `#DIV/0!`, `#REF!`, `#N/D`). | O sistema exibe o código de erro na célula e um diagnóstico curto em português explicando a causa provável e como corrigir (`RN-12`). |
| **2e** | Usuário utiliza uma função do Excel fora do conjunto suportado pelo simulador no MVP. | O sistema informa que a função não está disponível no simulador e sugere as funções válidas para aquele exercício. |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-08** a **RN-13** | Regras de Negócio | Sintaxe dual PT-BR/EN, normalização, proteção de células, validação anti-hardcoding, diagnóstico pedagógico e reinício seguro. |
| **RNF-01** | Requisito Não Funcional | Avaliação client-side em ≤ 50 ms. |
| **RNF-04** | Requisito Não Funcional | Operável em viewports de `360px` a `1440px+`. |
