# Caso de Uso Expandido

### [UC1.1] — Acessar Hub ou Subdomínio do How To

#### Informações Gerais
| Item | Detalhes |
| :--- | :--- |
| **Identificador** | UC1.1 |
| **Requisito de origem** | `RF-01` |
| **Autorização** | Acesso público (sem autenticação) |
| **Ator Principal** | Usuário (iniciante ou estudante) |
| **Atores Secundários / Interessados** | Mantenedor |
| **Pré-condições** | 1. Subdomínios cadastrados em `SubdomainConfig` e DNS configurado (ou `*.localhost:3000` em desenvolvimento). |
| **Pós-condições (Sucesso)** | 1. Interface do Hub ou do subdomínio correspondente renderizada com tema, metadados SEO e navegação próprios. |

#### Fluxo Principal (Caminho Feliz)
| Passo | Ação do Ator | Resposta do Sistema |
| :---: | :--- | :--- |
| **1** | Acessa `https://<dominio>` ou `https://excel.<dominio>` no navegador. | O proxy/middleware identifica o `Host` da requisição e resolve o `SubdomainKey` correspondente (`hub` ou `excel`). |
| **2** | — | O sistema carrega `SubdomainConfig`, aplica os tokens de cor-tema do subdomínio e entrega a página inicial (Hub ou catálogo `How to Excel`). |
| **3** | No Hub, clica no card do subdomínio desejado (ex.: `How to Excel`). | O navegador navega para `https://excel.<dominio>`. |

#### Fluxos Alternativos e Extensões
| ID | Condição / Ponto de Extensão | Sequência de Ações |
| :---: | :--- | :--- |
| **1a** | Usuário acessa subdomínio com `status = EM_BREVE` (`word.<dominio>` ou `data.<dominio>`). | O sistema renderiza a página de prévia do subdomínio com sua cor-tema, resumo do que virá e link direto para o Hub e para o `How to Excel` (`RN-02`). |
| **1b** | Ambiente local sem DNS externo (`excel.localhost:3000`). | O middleware resolve o prefixo `excel` antes de `localhost` da mesma forma que em produção. |

#### Fluxos de Exceção
| ID | Ponto de Falha / Causa | Ação do Sistema / Resolução |
| :---: | :--- | :--- |
| **1c** | Hostname aponta para subdomínio não cadastrado (ex.: `foo.<dominio>`). | O sistema redireciona com `308`/`307` para o domínio raiz (`https://<dominio>`) conforme contrato de roteamento (`RN-01`). |

#### Regras de Negócio e Requisitos Especiais
| Código | Tipo | Descrição |
| :--- | :--- | :--- |
| **RN-01** | Regra de Negócio | Resolução de módulo por hostname e redirecionamento de subdomínio desconhecido. |
| **RN-02** | Regra de Negócio | Página informativa para subdomínios com status `EM_BREVE`. |
| **RN-03** | Regra de Negócio | Isolamento de tema, catálogo e persona por subdomínio. |
| **RNF-01** | Requisito Não Funcional | LCP ≤ 2,5 s nas páginas pré-renderizadas. |
