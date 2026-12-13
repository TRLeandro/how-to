# PRD: Product Requirements Document — How To

**Versão:** 1.0  
**Data:** 13/12/2026  
**Status:** Proposto (aguardando revisão/aprovação do mantenedor; nenhum código implementado nesta data)

> Estado técnico atual em [CONTEXTO_PROJETO.md](CONTEXTO_PROJETO.md); regras de domínio consolidadas em [REGRAS_NEGOCIO.md](REGRAS_NEGOCIO.md); contratos em [docs/contracts/](contracts/).

---

## 1. Visão Geral do Produto

### 1.1 Contexto Atual
Pessoas com dificuldade em informática básica enfrentam barreiras ao aprender ferramentas essenciais do cotidiano (como Excel e Word). A maioria dos materiais gratuitos disponíveis na internet apresenta pelo menos uma de três falhas: (a) está em inglês — incluindo nomes de fórmulas de Excel e separadores incompatíveis com o Excel em português do Brasil (`SOMA` com `;` vs. `SUM` com `,`); (b) é passiva (texto longo ou vídeo sem prática imediata); ou (c) exige instalar e configurar programas antes de testar o básico, gerando medo de errar ou "quebrar" arquivos reais.

### 1.2 O Problema
Iniciantes precisam resolver tarefas práticas imediatas ("como somar uma coluna", "como travar uma célula", "como usar PROCV") sem passar por cursos lineares extensos, entendendo **visualmente** o que está acontecendo nos dados e podendo **praticar em segurança** direto no navegador — com suporte para tirar dúvidas pontuais em linguagem simples.

### 1.3 Solução Proposta e Diferenciais
O **How To** é uma plataforma web gratuita, aberta e modular organizada por subdomínios temáticos (`excel.<dominio>`, `word.<dominio>`, `data.<dominio>`), começando no MVP pelo **Hub `How To`** + **`How to Excel`**.

**Diferenciais centrais:**
1. **Catálogo de receitas rápidas orientadas à busca:** o aluno encontra diretamente o que precisa fazer, sem trilha obrigatória nem cadastro.
2. **Receita interativa em 3 blocos:** explicação direta sem jargão + **animação visual passo a passo** das células + **mini-planilha real no navegador** com validação imediata + seção de erros comuns.
3. **PT-BR nativo com alternância para EN:** fórmulas em português por padrão (`SOMA`, `MÉDIA`, `SE`, `PROCV`, `;`), seletor rápido PT-BR/EN e motor tolerante a ambas as sintaxes.
4. **Helper com IA contextualizado:** assistente de chat focado na receita aberta, usando Google Gemini API via servidor protegido.
5. **Arquitetura pronta para escalar subdomínios com públicos distintos:** do iniciante absoluto (`How to Excel`, `How to Word`) ao estudante de TI (`How to Data`, com visualizador de estruturas de dados/algoritmos e SQL no navegador).

### 1.4 Indicadores de Sucesso (MVP)
> *Observação epistemológica:* metas numéricas abaixo são hipóteses iniciais propostas para validação qualitativa com a namorada e amigos do mantenedor; devem ser recalibradas após os primeiros testes reais.

- **Conclusão de prática:** usuário iniciante consegue localizar uma receita no catálogo e acertar o desafio da mini-planilha sem ajuda externa presencial.
- **Zero fricção de entrada:** acesso completo ao catálogo, animação, mini-planilha e chat sem criação de conta.
- **Usabilidade mobile:** prática de uma fórmula simples (`SOMA` ou `MÉDIA`) concluível em smartphone utilizando a barra de atalhos ao toque.

---

## 2. Stakeholders, Perfis e Jornadas

| Stakeholder / Ator | Papel | Interesse Principal |
| :--- | :--- | :--- |
| **Aluno Iniciante (Informática Básica)** | Usuário principal do MVP (`How to Excel` / futuro `How to Word`) | Resolver tarefas práticas do dia a dia sem medo de errar, entender o porquê visualmente e praticar no navegador em PT-BR |
| **Estudante de TI (Fase 3)** | Usuário futuro do `How to Data` | Visualizar estruturas de dados/algoritmos (Big-O, grafos, ordenação) e praticar SQL intermediário/avançado no navegador |
| **Mantenedor (Leandro)** | Criador, autor de receitas e administrador técnico | Manter receitas via Git sem banco complexo, controlar custo da Gemini API e adicionar novos subdomínios com baixo atrito |

### Jornada Principal do MVP (`How to Excel`)

```mermaid
flowchart LR
    A["Acessa Hub ou excel.dominio"] --> B["Busca ou filtra receita no catálogo"]
    B --> C["Abre receita (Explicação + Animação)"]
    C --> D["Assiste/controla animação das células"]
    D --> E["Pratica fórmula na mini-planilha (PT-BR ou EN)"]
    E --> F{"Fórmula válida?"}
    F -- "Sim" --> G["Feedback positivo + marca receita como praticada (localStorage)"]
    F -- "Não" --> H["Diagnóstico de erro comum + dica"]
    H --> E
    H -. "Dúvida específica" .-> I["Pergunta ao Helper IA (contexto da receita)"]
    I --> E
```

---

## 3. Escopo

### 3.1 Incluído nesta versão (MVP — v1.0)
1. **Hub `How To` (domínio raiz):** apresentação da plataforma, cards de acesso aos subdomínios (`How to Excel` ativo; `How to Word` e `How to Data` sinalizados como *Em breve*).
2. **Infraestrutura multi-subdomínio:** roteamento por hostname (`excel.<dominio>`, `word.<dominio>`, `data.<dominio>`, raiz) com `SubdomainConfig` isolando cor-tema, persona do Helper IA, categorias e blocos interativos plugáveis.
3. **Catálogo `How to Excel` (12 a 15 receitas):**
   - *Primeiros Passos (4):* Entendendo células e intervalos (`A1:B5`); Formatar moeda, porcentagem e data; Travar célula com `$` (referência absoluta); Alça de preenchimento e atalhos essenciais.
   - *Fórmulas Básicas (5):* Operações matemáticas básicas (`+`, `-`, `*`, `/`); Calcular porcentagem (acréscimo e desconto); `SOMA`; `MÉDIA`; `MÁXIMO`, `MÍNIMO` e `CONT.VALORES`.
   - *Fórmulas Intermediárias (5):* `SE` (condições lógicas); `SOMASE`; `CONT.SE`; `PROCV` (com introdução a `PROCX`); Juntar textos com `CONCAT` e `&`.
4. **Página de Receita Interativa em 3 blocos:** explicação direta, player de animação passo a passo das células, mini-planilha real interativa com validação de desafio e seção de erros comuns.
5. **Seletor PT-BR / EN** nas receitas e motor de fórmulas aceitando ambas as sintaxes e separadores (`;` e `,`).
6. **Barra de atalhos ao toque no mobile** para facilitar digitação de fórmulas em telas estreitas.
7. **Helper IA no MVP:** painel/drawer de chat simples contextualizado na receita aberta, via endpoint server-side `POST /api/chat` integrado à Google Gemini API com rate limit / cota diária.
8. **Personalização local sem login (`localStorage`):** receitas favoritas, receitas praticadas/concluídas, preferência de idioma de fórmula (PT-BR/EN) e tema (Claro/Escuro).
9. **Design editorial limpo e acessível (WCAG AA):** Light Mode padrão + Dark Mode opcional, cor-tema verde no `How to Excel`, preparado para azul no `Word` e índigo/âmbar no `Data`.

### 3.2 Fora desta versão (Exclusões Acordadas)
- Cadastro de usuários, login (OAuth/e-mail), banco de dados de perfis ou sincronização entre dispositivos.
- Helper IA lendo o estado em tempo real da mini-planilha ou gerando novas planilhas sob demanda (planejado para Fase 2+).
- Conteúdo completo dos subdomínios `How to Word` e `How to Data` (apenas páginas de prévia/"Em breve" e contratos estruturais plugáveis no MVP).
- Gamificação pesada (XP, ligas, sequências/streaks, certificados ou mascotes).
- Importação/exportação de arquivos `.xlsx`/`.csv`, gráficos complexos, macros/VBA ou Tabela Dinâmica interativa.
- Painel CMS/admin web para edição de receitas (autoria permanece via Git no MVP).

---

## 4. Catálogo de Requisitos Funcionais (RF — Sintaxe EARS)

| ID | Requisito (EARS) | Caso de Uso | Histórias |
| :--- | :--- | :--- | :--- |
| **RF-01** | **Quando** um usuário acessar o domínio raiz ou um subdomínio configurado (`excel`, `word`, `data`), **o sistema deve** resolver o módulo correspondente pelo hostname, aplicar seu tema visual (`SubdomainConfig`) e exibir o conteúdo do Hub ou do subdomínio sem exigir autenticação. | [UC1.1](casos-de-uso/rf-1/caso_de_uso_uc1.1.md) | [user-story-rf-1.md](historias-de-usuario/user-story-rf-1.md) |
| **RF-02** | **Quando** um usuário pesquisar por termo ou selecionar filtros de categoria/nível no catálogo do `How to Excel`, **o sistema deve** filtrar as receitas correspondentes em tempo real por título, nome de fórmula (PT-BR e EN), sinônimos cotidianos e tags, exibindo estado vazio orientativo se não houver correspondência. | [UC2.1](casos-de-uso/rf-2/caso_de_uso_uc2.1.md) | [user-story-rf-2.md](historias-de-usuario/user-story-rf-2.md) |
| **RF-03** | **Quando** um usuário abrir uma receita do `How to Excel`, **o sistema deve** exibir na mesma página a explicação direta, o player de animação passo a passo das células (com controles de avançar, voltar, reproduzir/pausar e reiniciar), a mini-planilha interativa, a seção de erros comuns e o seletor de idioma de fórmula (PT-BR / EN). | [UC3.1](casos-de-uso/rf-3/caso_de_uso_uc3.1.md) | [user-story-rf-3.md](historias-de-usuario/user-story-rf-3.md) |
| **RF-04** | **Quando** um usuário inserir ou editar uma fórmula em uma célula editável da mini-planilha interativa (via teclado ou barra de atalhos ao toque em dispositivos móveis), **o sistema deve** avaliar a fórmula client-side aceitando sintaxe PT-BR e EN, exibir o valor calculado ou diagnóstico claro do erro, e validar automaticamente o cumprimento do desafio da receita. | [UC4.1](casos-de-uso/rf-4/caso_de_uso_uc4.1.md) | [user-story-rf-4.md](historias-de-usuario/user-story-rf-4.md) |
| **RF-05** | **Quando** um usuário enviar uma pergunta no painel do Helper IA dentro de uma receita, **o sistema deve** encaminhar a mensagem junto ao identificador/contexto da receita atual para o endpoint server-side `POST /api/chat`, respeitar a cota/rate limit configurado e exibir a resposta didática em PT-BR sem expor credenciais da LLM ao cliente. | [UC5.1](casos-de-uso/rf-5/caso_de_uso_uc5.1.md) | [user-story-rf-5.md](historias-de-usuario/user-story-rf-5.md) |
| **RF-06** | **Enquanto** um usuário navegar sem login, **o sistema deve** persistir localmente no navegador (`localStorage`) suas receitas favoritas, receitas praticadas, preferência de idioma de fórmula (PT-BR/EN) e tema visual (Claro/Escuro), restaurando esse estado nas visitas seguintes no mesmo navegador. | [UC6.1](casos-de-uso/rf-6/caso_de_uso_uc6.1.md) | [user-story-rf-6.md](historias-de-usuario/user-story-rf-6.md) |

---

## 5. Requisitos Não Funcionais (RNF — ISO/IEC 25010)

| ID | Dimensão ISO 25010 | Especificação Verificável | Método de Medição |
| :--- | :--- | :--- | :--- |
| **RNF-01** | **Desempenho (Tempo de Resposta)** | Páginas de catálogo e receitas pré-renderizadas (SSG) devem carregar com LCP ≤ 2,5 s em conexão 4G simulada e avaliação de fórmula na mini-planilha deve responder em ≤ 50 ms para planilhas de até 100 células. | Lighthouse CI (mobile/desktop) + benchmark unitário Vitest |
| **RNF-02** | **Segurança & Privacidade (LGPD)** | Nenhuma chave de API (`GEMINI_API_KEY`) pode ser incluída no bundle client-side; `POST /api/chat` deve validar entrada via Zod, impor limite de tamanho de mensagem/histórico, aplicar rate limit por IP/janela e sanitizar qualquer saída renderizada (zero `dangerouslySetInnerHTML` com HTML não confiável); nenhum dado pessoal identificável é exigido ou armazenado em servidor no MVP. | Inspeção de build/bundle + testes de segurança em `/api/chat` + revisão OWASP ASVS |
| **RNF-03** | **Acessibilidade (Usabilidade — WCAG 2.1 AA)** | Todas as telas públicas (Hub, catálogo, receita, player de animação, mini-planilha e Helper IA) devem ter zero violações críticas ou sérias em auditoria automatizada, contraste mínimo de 4,5:1 para texto normal, navegação completa por teclado e respeito a `prefers-reduced-motion`. | `@axe-core/playwright` em E2E + checagem manual de teclado |
| **RNF-04** | **Compatibilidade & Responsividade** | Interface funcional sem rolagem horizontal quebrada em viewports de `360px` (mobile) até `1440px+` (desktop) nos navegadores modernos (Chrome, Firefox, Safari/WebKit). | Testes Playwright em viewport mobile (`375x812`) e desktop (`1280x800`) |
| **RNF-05** | **Manutenibilidade & Extensibilidade** | A inclusão de uma nova receita no `How to Excel` deve exigir apenas a adição de 1 arquivo validado por schema Zod + registro no catálogo; a inclusão de um novo subdomínio (`word`, `data`) não deve exigir alteração nas rotas internas do `excel`. | Revisão arquitetural + testes de schema Zod em CI |
| **RNF-06** | **Confiabilidade & Resiliência** | Se `POST /api/chat` retornar `429` ou `503`, a página da receita, a animação e a mini-planilha devem continuar 100% operacionais, exibindo mensagem clara de indisponibilidade/cota no chat sem mascarar o erro como resposta da IA. | Testes Vitest/RTL com MSW + Playwright |

> **Nota sobre SLOs de produção:** metas de disponibilidade (SLA) e latência de p95 em produção para a Gemini API dependem do provedor externo e do tier escolhido, ficando explicitamente **fora de garantia contratual no MVP** (pendentes de medição pós-lançamento).
