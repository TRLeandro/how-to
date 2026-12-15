# DESIGN.md — Sistema de Design Editorial do How To

**Versão:** 1.2 (Sprint 1 + Sprint 2 + Sprint 3)  
**Última atualização:** 13/12/2026  
**Fontes de verdade alinhadas:** [PRD-how-to.md](docs/PRD-how-to.md), [REGRAS_NEGOCIO.md](docs/REGRAS_NEGOCIO.md) (`RN-02`, `RN-03`, `RN-05`, `RN-07`–`RN-17`, `RNF-02`–`RNF-04`, `RNF-06`), [UC2.1](docs/casos-de-uso/rf-2/caso_de_uso_uc2.1.md), [UC4.1](docs/casos-de-uso/rf-4/caso_de_uso_uc4.1.md), [UC5.1](docs/casos-de-uso/rf-5/caso_de_uso_uc5.1.md), [helper-chat.md](docs/contracts/helper-chat.md) e [plano-mvp-sprints.md](docs/sprints/plano-mvp-sprints.md) (`HT-03`, `HT-04`, `HT-06`, `HT-08`, `HT-10`, `HT-13`).

---

## 1. Direção Visual e Personalidade Editorial

### 1.1 Conceito: *Caderno Técnico de Referência & Bancada Prática*
O **How To** não tem aparência de startup SaaS, dashboard corporativo nem blog de marketing. A referência visual vem de **manuais práticos bem editados e cadernos de exercício de mesa**: papel limpo levemente matizado pela disciplina, tipografia desenhada para leitura confortável sem fadiga, hierarquia clara entre explicação e prática, e cor aplicada com precisão para orientar o olhar — nunca para decorar.

### 1.2 Modos de Experiência e Tom por Subdomínio
| Subdomínio | Token-tema | Modo Impeccable | Público e Tom |
| :--- | :--- | :--- | :--- |
| **`hub`** (raiz) | `neutral` | **Read / Wayfinding** | Acolhedor, claro e paciente. Apresenta o projeto sem jargão e conduz o visitante ao subdomínio certo sem pressão. |
| **`excel`** (`How to Excel`) | `emerald` | **Read + Operate** | Verde folha editorial equilibrado, alto contraste, exemplos domésticos/profissionais cotidianos, linguagem simples sem intimidar iniciantes. |
| **`word`** (`How to Word`) | `royal` | **Read** (`EM_BREVE` no MVP) | Azul editorial sóbrio e confiável, voltado a documentos do dia a dia (formatação, margens, ABNT, sumário). |
| **`data`** (`How to Data`) | `indigo` | **Read** (`EM_BREVE` no MVP) | Índigo técnico preciso para estudantes de TI e desenvolvedores (estruturas de dados, algoritmos, Big-O e SQL no navegador). |

### 1.3 Invariantes de Craft (O que evitamos por regra)
- **Zero "cara de template SaaS":** sem gradientes decorativos, sem texto em gradiente, sem glassmorphism gratuito, sem cartões idênticos repetidos de ícone + título + parágrafo como muleta de layout.
- **Zero kickers/eyebrows decorativos:** não colocar rótulos pequenos em caixa alta acima de títulos principais; o próprio título carrega o peso editorial.
- **Elevação declarada uma única vez:** superfícies em repouso usam borda de `1px` (`--border`), sem sombras largas por baixo ("ghost card"). Sombras suaves ficam restritas a controles flutuantes, popovers ou estado ativo de célula em destaque.
- **Zero bordas laterais grossas coloridas:** alertas, callouts e erros comuns usam fundo suave (`--accent-soft`, `--warning-soft`, `--danger-soft`) com borda uniforme de `1px` ou barra interna discreta, nunca `border-left: 4px`.
- **Ícones consistentes e zero emojis como UI:** usar exclusivamente ícones vetoriais (`lucide-react`, `strokeWidth={1.75}`), nunca emojis no lugar de ícones funcionais.
- **Sem gamificação pesada:** nenhum badge de XP, foguinho de streak ou mascote animada.

---

## 2. Arquitetura de Temas e Tokens Semânticos

### 2.1 Atributos no `<html>` e Escopo por Subdomínio
O tema e a identidade do subdomínio são controlados no elemento raiz (`<html>`) e combinam entre si:
- `data-theme="light"` *(padrão)* | `data-theme="dark"` *(opcional)* | `data-theme="system"` *(segue `prefers-color-scheme`)*.
- `data-subdomain="hub"` *(padrão)* | `data-subdomain="excel"` | `data-subdomain="word"` | `data-subdomain="data"`.
- **Escopo local no Hub:** cards e badges de prévia no Hub usam `data-accent="emerald" | "royal" | "indigo"` para exibir o acento real de cada subdomínio mantendo o fundo geral do Hub em `neutral`.

### 2.2 Paleta Validada (WCAG 2.1 AA — Contraste mínimo ≥ 4,5:1)
Todos os pares texto/fundo e texto-acento/fundo foram calculados para superar `4.5:1` em texto normal (`>= 5.6:1` nos acentos e `>= 13:1` no texto principal).

#### Tokens Estruturais por Subdomínio (Light Mode — Padrão)
| Token | `hub` (`neutral`) | `excel` (`emerald`) | `word` (`royal`) | `data` (`indigo`) | Papel |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg` | `#F8F7F4` | `#F5F8F6` | `#F5F7FA` | `#F6F6FA` | Fundo da página (papel matizado) |
| `--surface` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Cartões, grade de planilha, blocos principais |
| `--surface-elevated` | `#EFECE6` | `#EBF1ED` | `#EBF0F7` | `#ECECF7` | Cabeçalhos de grade, barras de fórmula, chips inativos |
| `--text` | `#191918` | `#121C16` | `#121822` | `#141424` | Texto principal e títulos |
| `--text-muted` | `#565550` | `#435549` | `#445066` | `#494B66` | Texto secundário matizado pelo tom do subdomínio |
| `--border` | `#DDD9D0` | `#D2DFD6` | `#D2DBE8` | `#D5D5E8` | Divisores, bordas de cartões e grade da planilha |
| `--border-strong` | `#BFB9AC` | `#A9C2B2` | `#A9B9D1` | `#B2B2D4` | Bordas em hover, foco estrutural e célula ativa |
| `--accent` | `#2F3437` | `#136A41` | `#1E4A9E` | `#3D34B5` | Ação primária, links destacados, seleção ativa |
| `--accent-hover` | `#222629` | `#0F5534` | `#173B80` | `#302894` | Hover de botão/controle primário |
| `--accent-soft` | `#EAE7E0` | `#E1F1E7` | `#E4ECFA` | `#E8E7FA` | Destaque suave de célula, pill ativa, fundo de badge |
| `--accent-contrast` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Texto sobre `--accent` |

#### Tokens Estruturais por Subdomínio (Dark Mode — Opcional)
| Token | `hub` (`neutral`) | `excel` (`emerald`) | `word` (`royal`) | `data` (`indigo`) | Papel |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--bg` | `#121211` | `#0F1512` | `#0F131B` | `#10101A` | Fundo escuro suave (sem preto puro `#000`) |
| `--surface` | `#1A1A18` | `#161E19` | `#161C28` | `#171726` | Superfície de cards e área de prática |
| `--surface-elevated` | `#232320` | `#1E2922` | `#1E2636` | `#202034` | Cabeçalhos de grade, barras e controles |
| `--text` | `#F2F1ED` | `#EDF3EF` | `#EDF1F7` | `#EFEFF8` | Texto principal |
| `--text-muted` | `#B3B1A8` | `#A5B8AC` | `#A7B3C9` | `#ACADD0` | Texto secundário |
| `--border` | `#32312C` | `#2A3A30` | `#2A354A` | `#2C2D47` | Bordas de cartões e células |
| `--border-strong` | `#4B4942` | `#3E5747` | `#405170` | `#44456B` | Bordas de destaque |
| `--accent` | `#D6D4CC` | `#52C98E` | `#7AA6FF` | `#9496FF` | Ação primária e acento no escuro |
| `--accent-hover` | `#E6E4DD` | `#6CD6A1` | `#94B8FF` | `#AAABFF` | Hover primário no escuro |
| `--accent-soft` | `#282724` | `#153324` | `#192948` | `#212247` | Fundo suave de realce e seleção |
| `--accent-contrast` | `#141413` | `#082114` | `#0A1529` | `#10102A` | Texto escuro sobre `--accent` luminoso |

#### Tokens de Estado Semântico (Compartilhados)
| Token | Light Mode | Dark Mode | Uso |
| :--- | :--- | :--- | :--- |
| `--success` / `--success-soft` | `#136A41` / `#E1F1E7` | `#52C98E` / `#153324` | Desafio concluído, fórmula válida |
| `--warning` / `--warning-soft` | `#8A5300` / `#FDF2DF` | `#F0B449` / `#332510` | Dica pedagógica, alerta de hardcoding (`RN-11`), aviso `EM_BREVE` |
| `--danger` / `--danger-soft` | `#B42318` / `#FDECEC` | `#F97066` / `#381918` | Erros de planilha (`#NOME?`, `#VALOR!`, `#REF!`, `#DIV/0!`) |

#### Tokens Específicos da Grade e Superfícies do Navegador
- `--cell-highlight`: realce das células referenciadas durante a animação (`var(--accent-soft)`).
- `--cell-target`: destaque da célula de destino/edição (`var(--accent)` com anel interno).
- `--focus-ring`: `var(--accent)` aplicado com `outline: 2px solid var(--focus-ring); outline-offset: 2px`.
- Superfícies nativas tematizadas: `::selection`, `caret-color`, `scrollbar-color`, `text-underline-offset: 0.2em` e `font-variant-numeric: tabular-nums` em tabelas e células numéricas.

---

## 3. Tipografia (`next/font/google`)

### 3.1 Famílias e Papel Semântico
Definir no `src/app/layout.tsx` via `next/font/google`, expondo as três variáveis CSS no `<html>`:
1. **`Source Serif 4`** → variável `--font-howto-display` (mapeada para `--font-display` / `--font-serif`).
   - **Uso:** títulos principais (`H1`, `H2`), nome da marca `How To` no masthead e títulos de receitas.
   - **Por quê:** transmite autoridade acolhedora de guia de estudo impresso, com ótima renderização de acentuação portuguesa (`ã`, `ç`, `É`, `Ó`) e sem o clichê de SaaS moderno.
2. **`Atkinson Hyperlegible Next`** → variável `--font-howto-sans` (mapeada para `--font-sans`).
   - **Uso:** corpo de texto, explicações, rótulos de controles, navegação, filtros, cards e mensagens de erro.
   - **Por quê:** desenvolvida especificamente para máxima legibilidade e diferenciação inequívoca entre `I`, `l`, `1` e `0`, `O` — essencial para iniciantes lendo referências de células (`B1`, `I2`, `O3`) sem confundir caracteres.
3. **`JetBrains Mono`** → variável `--font-howto-mono` (mapeada para `--font-mono`).
   - **Uso restrito:** fórmulas (`=SOMA(B2:B5)`), endereços/intervalos (`A1:B5`, `$A$1`), códigos de erro (`#NOME?`, `#DIV/0!`), chips de atalho ao toque e valores tabulares nas células da planilha.
   - **Regra:** nunca aplicar mono em parágrafos corridos ou títulos apenas para parecer "técnico".

### 3.2 Escala, Ritmo e Medida
- **Corpo padrão:** `1rem` (`16px`) com `line-height: 1.65`; colunas de leitura limitadas a `65ch–72ch`.
- **H1 editorial:** `clamp(1.875rem, 1.4rem + 1.8vw, 2.75rem)`, `line-height: 1.15`, `letter-spacing: -0.02em`, `text-wrap: balance`.
- **H2 de seção/bloco:** `clamp(1.375rem, 1.15rem + 0.8vw, 1.75rem)`, `line-height: 1.25`, `letter-spacing: -0.015em`.
- **H3 de sub-bloco/erro:** `1.125rem` (`18px`), `line-height: 1.35`, peso `600`.
- **Código/fórmula inline:** `0.9em` relativo ao texto ao redor, fundo `--surface-elevated`, borda `1px solid var(--border)`, `border-radius: 6px`, `padding: 0.1em 0.35em`.
- **Alvos de toque mobile (`RNF-04`):** mínimo `44px × 44px` em botões de controle, links de receita, chips de filtro e teclas da barra de atalhos.

---

## 4. Movimento e Acessibilidade (`prefers-reduced-motion`)

- **Curva padrão:** `--ease-editorial: cubic-bezier(0.16, 1, 0.3, 1)` (exponential ease-out, partindo de conteúdo já visível).
- **Durações:** `160ms` para hover/foco de controles; `220ms` para troca de estado de seletor/aba; `280ms` para transição de quadro no player de animação das células.
- **Animação da mini-planilha (`AnimationScene`):**
  - Destaca apenas cor de fundo (`--cell-highlight`), borda (`--cell-target`) e opacidade suave da legenda — **nunca** desloca layout nem causa reflow.
  - Em `@media (prefers-reduced-motion: reduce)` (e também se o usuário preferir avançar manualmente), todas as transições/animações caem para `0.01ms`, mantendo a troca de passo instantânea, nítida e 100% funcional via controles `Anterior`, `Reproduzir/Pausar`, `Próximo` e `Reiniciar`.

---

## 5. Arquitetura Visual das 4 Superfícies da Sprint 1

### 5.1 Superfície 1 — Hub `How To` (`hub`, tema `neutral`)
- **Cabeçalho único:** marca `How To` (serifa editorial) à esquerda; alternador discreto de tema (`Claro / Escuro`) e atalho direto para o subdomínio ativo (`How to Excel`) à direita.
- **Abertura (First Viewport):** título direto em `Source Serif 4` explicando a proposta ("Aprenda ferramentas do dia a dia praticando no navegador, sem medo de errar"), subtítulo curto em `65ch` e ação primária clara levando ao `How to Excel`.
- **Mapa de Subdomínios (hierarquia assimétrica por status):**
  - **Destaque principal (`ATIVO`):** `How to Excel` com escopo `data-accent="emerald"`, descrição prática, prévia dos 3 grupos de receitas e dois pontos de entrada diretos: *Explorar catálogo* e *Abrir receita piloto: SOMA*.
  - **Faixa secundária (`EM_BREVE`):** `How to Word` (`data-accent="royal"`) e `How to Data` (`data-accent="indigo"`) apresentados em blocos menores e mais quietos, com badge de status `Em breve` e link para a página informativa de cada subdomínio (sem parecer erro nem botão quebrado).
- **Bloco de compromisso editorial:** explicação objetiva de como cada receita funciona (explicação direta, animação passo a passo e prática no navegador em português — sem cadastro).

### 5.2 Superfície 2 — Páginas `EM_BREVE` (`word` em `royal`, `data` em `indigo` — `RN-02`)
- **Estrutura compartilhada, tom distinto por público:**
  - Cabeçalho com identidade do subdomínio (`How to Word` ou `How to Data`) + alternador de tema + link claro *Voltar ao Hub How To*.
  - Badge de status `Em breve` em `--warning-soft` / `--accent-soft` (sem exageros visuais).
  - **`How to Word` (`royal`):** copy acolhedora para iniciantes em informática básica, listando os primeiros roteiros planejados (margens e formatação básica, sumário automático, cabeçalho/numeração de páginas, normas escolares/ABNT).
  - **`How to Data` (`indigo`):** copy objetiva e técnica para estudantes de TI, listando os blocos interativos planejados (`ds-visualizer` para pilhas, filas, árvores, grafos, ordenação e Big-O + `sql-sandbox` com SQLite em WebAssembly no navegador).
  - **Saída útil obrigatória (`RN-02`):** ações claras para *Voltar ao Hub How To* e *Praticar no How to Excel (já disponível)*.

### 5.3 Superfície 3 — Catálogo Inicial do `How to Excel` (`excel`, tema `emerald`)
- **Cabeçalho do subdomínio:** `How to Excel` com link de retorno discreto ao Hub, alternador de tema (`Claro / Escuro`) e preferência de idioma de fórmula (`PT-BR | EN`).
- **Barra de busca e filtros (`RF-02`, `HT-08` preparado desde a Sprint 1):**
  - Campo de busca amplo com rótulo visível ("O que você quer fazer no Excel?"), placeholder com exemplos reais (`somar`, `média`, `travar célula`, `PROCV`) e altura confortável (`>= 44px`).
  - Filtros horizontais por nível (`Todos`, `Primeiros Passos`, `Básico`, `Intermediário`), quebrando em múltiplas linhas no desktop e rolagem/wrap limpo no mobile `360px` sem overflow da página.
- **Cards do catálogo:**
  - Borda `1px solid var(--border)`, `border-radius: 14px`, fundo `--surface`.
  - Contêm apenas o essencial para decidir rápido: título em linguagem de tarefa, sintaxe em pílula `JetBrains Mono` (`=SOMA(...)`), nível e descrição de 1–2 linhas.
  - Na Sprint 1, destaca a receita piloto **`SOMA`** (`Primeira receita disponível`) e mantém o layout preparado para a entrada das 12–15 receitas na Sprint 2.

### 5.4 Superfície 4 — Receita Piloto `SOMA` (`excel/receitas/soma` — `RF-03`, `RN-06`, `RN-07`, `HT-04`)
- **Topo e Seletor `PT-BR | EN`:**
  - Trilha simples (`Catálogo How to Excel / Fórmulas Básicas`), título editorial em `Source Serif 4`, resumo de 1 frase e controle segmentado `PT-BR | EN` (`role="group"`, `aria-label="Idioma da fórmula"`).
  - Alternar `PT-BR | EN` atualiza imediatamente a sintaxe exibida (`=SOMA(B2:B5)` ↔ `=SUM(B2:B5)`), o separador de exemplo (`;` ↔ `,`), a barra de fórmula da animação e as legendas dos quadros (`RN-07`).
- **Bloco 1 — Explicação Direta:**
  - Texto curto (máx. `68ch`) explicando *quando usar*, caixa de sintaxe limpa em `JetBrains Mono` com destaque para o nome da função e o intervalo, e lista objetiva de pontos-chave (*o que observar*).
- **Bloco 2 — Animação Passo a Passo das Células (`AnimationScene`):**
  - Visual de planilha limpa e familiar: barra de fórmula acima da grade (`fx | =SOMA(B2:B5)`), cabeçalhos de coluna (`A`, `B`) e números de linha (`1`–`6`) em `--surface-elevated`.
  - Células com `tabular-nums`, alinhamento à esquerda para texto e à direita para valores monetários/numéricos.
  - Passo ativo destaca células de entrada com `--cell-highlight` (`--accent-soft`) e a célula de resultado com borda `--cell-target` (`2px solid var(--accent)`).
  - Legenda didática do passo atual abaixo da grade + barra de controles acessível (`Anterior`, `Reproduzir / Pausar`, `Próximo`, `Reiniciar`) e indicador de progresso (`Passo 2 de 4`).
- **Bloco 3 — Mini-Planilha Interativa (Prática):**
  - Na Sprint 1 (`HT-04`), apresenta a seção estrutural da bancada de prática com o enunciado do desafio (`Calcule o total de gastos na célula B6 usando fórmula`), grade visual inicial com distinção clara entre células protegidas (`locked`) e célula-alvo editável (`B6`), e aviso honesto de evolução para a digitação/validação completa na Sprint 2 (`HT-06`).
- **Bloco Complementar — Erros Comuns (`RN-06`):**
  - Grade limpa de cartões em `--surface` com tag do código de erro em `--danger-soft` / `--danger` (`#NOME?`, `#VALOR!`, `Esquecer o =`), explicação da causa em português cotidiano e instrução direta de como corrigir.

---

## 6. Especificação Visual da Sprint 2 — Interatividade e Descoberta (`HT-06`, `HT-08`)

Na Sprint 2, as duas superfícies principais do **`How to Excel`** (`excel`, tema `emerald`) deixam de ser prévias estáticas e passam a operar em modo **Operate** dentro da página editorial (**Read**), preservando o conceito de *caderno técnico de bancada* sem perder familiaridade com o Excel nem intimidar iniciantes.

### 6.1 Mini-Planilha Interativa (`SpreadsheetPlayground` — `HT-06`, `RF-04`, `UC4.1`)

O bloco substitui a prévia estática dentro de um único contêiner `--surface` com borda `1px solid var(--border)` e `rounded-[var(--radius-card)]` (sem cartões aninhados nem sombras pesadas). No topo do bloco, exibe o título editorial `Mini-planilha do desafio`, indicação discreta do idioma ativo (`PT-BR` / `EN`) e o enunciado curto do exercício (`editorial-measure`).

#### A. Anatomia da Barra de Fórmulas
Possui aparência limpa e familiar acima da grade, sobre faixa `--surface-elevated` com divisor inferior `1px solid var(--border)`:
1. **Badge do endereço ativo:** caixa compacta em `--surface`, borda `1px solid var(--border-strong)`, `rounded-[8px]`, fonte **`JetBrains Mono`** (`font-mono text-xs font-semibold text-text`), exibindo a célula selecionada (ex.: `B6`), com texto alternativo acessível para leitores de tela (ex.: `"Célula ativa B6"`).
2. **Prefixo `fx`:** rótulo não-editável em `JetBrains Mono` (`font-mono text-xs font-semibold text-text-muted`, `aria-hidden="true"`), separando o endereço da entrada da fórmula.
3. **Campo de entrada de fórmula:** `<input type="text">` com `font-mono text-sm sm:text-base`, fundo `--surface`, texto `--text`, borda `1px solid var(--border-strong)` e contraste ≥ `4.5:1` também no placeholder (ex.: `Digite a fórmula, ex.: =SOMA(B2:B5)`). Deve configurar `autoCapitalize="characters"`, `autoCorrect="off"` e `spellCheck={false}` para não interferir na digitação no celular, além de foco nítido (`:focus-visible` com `--focus-ring`).
4. **Botão primário `Aplicar` + tecla `Enter`:** botão sólido em `--accent` com texto `--accent-contrast` (`hover:bg-accent-hover`), altura mínima **`min-h-11` (`44px`)** e rótulo explícito `Aplicar` (nunca apenas ícone). Pressionar `Enter` dentro do campo executa a mesma ação de envio sem exigir clique adicional. Em `375px`, o grupo barra de entrada + botão `Aplicar` quebra de forma limpa sem gerar rolagem horizontal.

#### B. Estados Visuais das Células na Grade
A tabela preserva alinhamento à esquerda para rótulos textuais, alinhamento à direita com `tabular-nums` para valores numéricos/monetários e cabeçalhos `A`, `B`... / `1`, `2`... em `--surface-elevated`:

| Estado da Célula | Tokens & Estilo | Comportamento & Acessibilidade |
| :--- | :--- | :--- |
| **`locked` (Leitura protegida)** | Fundo `--surface`, texto `--text`, ícone discreto `Lock` (`12px`, `strokeWidth={1.75}`, `text-text-muted/60`). | Protegida contra edição (`RN-10`). Ao ser clicada/acionada, mantém os dados intactos e exibe aviso discreto abaixo da grade (`aria-live="polite"`) apontando qual é a célula editável do exercício (ex.: *"Célula protegida. Use a célula **B6** para digitar sua fórmula."*). |
| **Editável selecionada (Alvo)** | Fundo `--accent-soft/60` (ou `--surface` quando preenchida), anel interno `ring-2 ring-[var(--cell-target)] ring-inset`, texto/placeholder em `JetBrains Mono`. | Clicar ou ativar via teclado foca o campo da barra de fórmulas com o endereço ativo atualizado (`B6`). |
| **Calculada com sucesso** | Fundo `--success-soft`, anel interno `ring-2 ring-[var(--success)] ring-inset`, texto em `--success` / `--text` (`font-semibold tabular-nums`). | Exibe o valor formatado calculado pela fórmula (ex.: `R$ 150,00`) e marca o desafio como concluído sem efeitos festivos exagerados. |
| **Erro de planilha** | Fundo `--danger-soft`, anel interno `ring-2 ring-[var(--danger)] ring-inset`, código em `JetBrains Mono` (`font-semibold text-danger`). | Exibe o código padrão (`#NOME?`, `#VALOR!`, `#DIV/0!`, `#REF!`, `#N/D`) na célula e aciona imediatamente o diagnóstico pedagógico em PT-BR (`RN-12`) abaixo da grade. |

#### C. Barra de Atalhos ao Toque (`mobileQuickTokens`)
- Posicionada próxima à barra de fórmulas e à grade (sempre acessível sem rolagem extra no fluxo da bancada), carregando `mobileQuickTokensPtBR` ou `mobileQuickTokensEnUS` conforme o idioma selecionado na receita (ex.: `=`, `SOMA(`, `:`, `;`, `)` em PT-BR; `=`, `SUM(`, `:`, `,`, `)` em EN).
- **Conforto em `375px` (`RNF-04`):** cada token é um `<button type="button">` com **`min-h-11` (`44px`)**, `min-w-11`, `font-mono text-xs sm:text-sm font-semibold`, fundo `--surface-elevated`, borda `1px solid var(--border)` (`hover:border-border-strong`, `active:bg-accent-soft`).
- **Wrap limpo:** o contêiner usa `flex flex-wrap gap-2` para que os botões quebrem naturalmente em múltiplas linhas no viewport `360px`/`375px`, **proibindo** rolagem horizontal presa ou corte de tokens.
- Ao acionar um chip, o token é inserido na posição atual do cursor na barra de fórmulas e o foco retorna ao campo de entrada.

#### D. Faixas de Feedback, Dicas Progressivas, Gabarito e Ações Secundárias
- **Faixa única de resultado do desafio (`role="status"`, `aria-live="polite"`):** utiliza sempre borda uniforme de `1px` (nunca `border-left` grosso) e ícone `lucide-react` (`strokeWidth={1.75}`):
  - **`COMPLETED`:** fundo `--success-soft`, borda `1px solid var(--border)`, ícone `CheckCircle2` e texto em `--success` + `--text` confirmando que a fórmula está correta e que a receita foi registrada como praticada.
  - **`HARDCODED_VALUE` (`RN-11`):** fundo `--warning-soft`, borda `1px solid var(--border)`, ícone `AlertTriangle` e texto em `--warning` + `--text` reconhecendo que o número final está certo, mas orientando a digitar uma fórmula começando com `=` para calcular automaticamente.
  - **`WRONG_RESULT`:** fundo `--warning-soft`, borda `1px solid var(--border)`, ícone `HelpCircle` / `AlertCircle`, informando de forma construtiva que a fórmula foi executada, porém o resultado não atende ao enunciado (ex.: intervalo incompleto ou função diferente da pedida).
  - **`ERROR` (`RN-12`):** fundo `--danger-soft`, borda `1px solid var(--border)`, ícone `AlertCircle` e texto em `--danger` + `--text` exibindo o código do Excel (`#NOME?`, `#VALOR!`, `#DIV/0!`, `#REF!`, `#N/D`) seguido do diagnóstico pedagógico em português cotidiano e instrução prática de correção.
- **Dicas progressivas:** botão secundário (`min-h-11`, `--surface-elevated`, ícone `Lightbulb` em `--warning`) com rótulos `Ver dica` → `Próxima dica` → `Ocultar dicas`, revelando passo a passo os itens de `hints[]` em painel `--warning-soft` com borda `1px` sem preencher a célula.
- **Gabarito sob demanda:** botão terciário discreto (`min-h-11`, `--surface`, ícone `Eye`) `Ver gabarito` / `Ocultar gabarito`, exibindo `solution.ptBR` ou `solution.enUS` em faixa `--success-soft` com `JetBrains Mono` apenas mediante solicitação explícita.
- **Separação visual entre `Reiniciar planilha` e `Favoritar receita`:**
  - **`Reiniciar planilha`** (`RN-13`, ícone `RotateCcw`, `min-h-11`): ação de restauração da grade posicionada em grupo utilitário próprio (separada visualmente do botão primário `Aplicar`, alinhada à extremidade oposta ou em faixa secundária discreta `--surface` com `text-text-muted hover:text-text`).
  - **`Favoritar receita`** (`Bookmark` ou `Star`, `min-h-11`): ação de preferência pessoal do usuário localizada exclusivamente no cabeçalho da página da receita (junto ao título/seletor `PT-BR | EN`), **nunca** misturada à barra de ferramentas da mini-planilha.

---

### 6.2 Catálogo Buscável e Filtrável (`ExcelCatalogView` — `HT-08`, `HT-10`, `RF-02`, `UC2.1`, `RN-05`)

#### A. Campo de Busca em Destaque (`type="search"`) e Trilhas Publicadas (`HT-10`)
- Rótulo explícito acima do campo (`label` visível ligado via `htmlFor`, ex.: *"O que você quer fazer no Excel?"*), nunca substituído apenas por placeholder.
- Input `<input type="search">` com altura mínima confortável (`min-h-11` / `48px`), fundo `--surface`, borda `1px solid var(--border-strong)`, `rounded-[var(--radius-control)]`, ícone `Search` (`lucide-react`, `strokeWidth={1.75}`, `text-text-muted`) à esquerda e foco nítido (`--focus-ring`).
- **Botão limpar (`X`):** exibido condicionalmente quando há termo digitado, com alvo de toque `min-h-11 min-w-11` (`44px`), ícone `X` e `aria-label="Limpar busca"`. O botão nativo de cancelar do navegador (`::-webkit-search-cancel-button`) é desabilitado no CSS base para evitar ícones duplicados.
- **Placeholder orientativo em português cotidiano (Sprint 3 / `HT-10`):** inclui busca por funções intermediárias desde o exemplo inicial (`"Ex.: somar coluna, média, porcentagem, travar célula, PROCV"`), com `--text-muted` e `opacity: 1` garantindo contraste ≥ `4.5:1`.
- **Trilhas de receitas sem badge provisório:** com a publicação das 5 receitas intermediárias (`SE`, `SOMASE`, `CONT.SE`, `PROCV`, `CONCAT`) na Sprint 3 (`HT-10`), todas as 3 trilhas (*Primeiros Passos*, *Fórmulas Básicas* e *Fórmulas Intermediárias*) passam a ter receitas publicadas, **removendo** o badge `"Chega na Sprint 3"` dos cards de trilha.

#### B. Chips de Filtro e Contador Acessível
- Faixa de chips em `flex flex-wrap gap-2` (`role="group"`, `aria-label="Filtrar receitas"`) sem rolagem horizontal em `360px` / `375px`: `Todas`, `Primeiros Passos`, `Básicas`, **`Intermediárias`** *(chip ativo na Sprint 3 com `HT-10`)* e `Favoritas` (com ícone discreto `Bookmark` ou `Star`).
- Cada chip tem altura mínima **`min-h-11` (`44px`)**, `rounded-full`, borda `1px` e atributo **`aria-pressed`** explícito:
  - **Ativo (`aria-pressed="true"`):** fundo `--accent`, texto `--accent-contrast`, borda `1px solid var(--accent)`.
  - **Inativo (`aria-pressed="false"`):** fundo `--surface`, texto `--text-muted`, borda `1px solid var(--border)`, `hover:border-border-strong hover:text-text`.
- **Contador de resultados acessível:** elemento visível com **`aria-live="polite"`** (ex.: *"Mostrando 5 de 14 receitas"*), atualizado em tempo real a cada digitação ou troca de chip sem causar deslocamento de layout.

#### C. Badges Discretas nos Cards de Receita
- Os cards mantêm a estrutura limpa da Sprint 1 (`--surface`, borda `1px solid var(--border)`, `rounded-[var(--radius-card)]`), exibindo apenas marcadores pessoais serenos (lidos de `LocalUserState` com fallback seguro `RN-18`):
  - **`Praticada`:** pílula compacta com fundo `--success-soft`, texto `--success`, borda `1px solid var(--border)` e ícone `CheckCircle2` (`14px`, `strokeWidth={1.75}`).
  - **`Favorita`:** pílula ou indicador discreto com fundo `--accent-soft` (ou `--surface-elevated`), texto `--accent`, borda `1px solid var(--border)` e ícone `Bookmark` ou `Star` (`14px`, `strokeWidth={1.75}`).
- **Zero gamificação pesada:** sem pontuação, percentuais competitivos, streaks ou ornamentos que compitam com o título, a sintaxe `JetBrains Mono` e a descrição prática da receita.

#### D. Estados Vazios Orientativos (`UC2.1`)
Ambos usam um único contêiner em `--surface` com borda `1px dashed var(--border-strong)`, `rounded-[var(--radius-card)]`, espaçamento generoso e tom paciente:
1. **(a) Busca sem resultados:**
   - Informa que nenhuma receita corresponde ao termo/filtro atual e oferece **chips clicáveis de termos populares** (`min-h-11`, borda `1px solid var(--border)`, fundo `--surface-elevated`, `font-medium`: `SOMA`, `MÉDIA`, `porcentagem`, `travar`, `PROCV`) que preenchem imediatamente a busca ao clique (e restauram o filtro `Todas`), acompanhados do botão **`Limpar filtros`** (`min-h-11`).
2. **(b) Filtro `Favoritas` vazio:**
   - Exibe ícone discreto (`Bookmark` ou `Star`) em `--surface-elevated`, orientação acolhedora explicando como salvar receitas (*"Você ainda não favoritou nenhuma receita. Abra qualquer receita e clique em Favoritar para encontrá-la rápido aqui."*) e ação primária **`Ver todas as receitas`** (`min-h-11`, `--accent` / `--accent-contrast`) que restaura o filtro `Todas`.

---

## 6.3 Especificação Visual da Sprint 3 — Helper IA Contextual (`RecipeHelperChat` — `HT-13`, `RF-05`, `UC5.1`, `RN-17`, `RNF-06`)

Na Sprint 3, a seção de dúvidas da página de receita deixa de ser uma lista informativa estática e ganha um **painel/drawer lateral editorial** em modo **Operate**, conectado ao endpoint `POST /api/chat`. A interface mantém o usuário concentrado na receita aberta — sem navegação para outra página, sem jargão de IA e sem simular respostas em caso de falha.

#### A. Acionamento Contextual na Seção de Dúvidas (`RecipeView`)
- Posicionado na seção *"Dúvidas frequentes sobre esta receita"* (abaixo de *Erros comuns*):
  - **Botão principal `"Perguntar ao Helper IA"`:** botão explícito com altura **`min-h-11` (`44px`)**, fundo `--accent`, texto `--accent-contrast` (`hover:bg-accent-hover`), ícone `MessageSquare` (`lucide-react`, `strokeWidth={1.75}`), `rounded-[var(--radius-control)]`. Abre o drawer mantendo o foco gerenciado e armazena a referência do elemento acionador para retorno de foco ao fechar.
  - **Chips/botões clicáveis de `suggestedQuestions`:** cada pergunta sugerida da receita (`recipe.suggestedQuestions`) renderiza como `<button type="button">` acessível (`min-h-11`, grade `sm:grid-cols-2 gap-2.5`, fundo `--surface`, borda `1px solid var(--border)`, `hover:border-border-strong hover:bg-surface-elevated`, ícone `HelpCircle` em `--accent`, texto alinhado à esquerda sem truncar).
  - **Ação imediata ao clique:** acionar qualquer pergunta sugerida abre o drawer e **envia imediatamente** essa pergunta como mensagem do usuário, exibindo o estado de carregamento e preservando a sequência natural da conversa.

#### B. Geometria do Drawer / Sheet, Semântica ARIA e Gestão de Foco
- **Semântica de diálogo:** contêiner com `role="dialog"`, `aria-modal="true"` e `aria-labelledby` apontando para o título do cabeçalho do drawer.
- **Backdrop:** sobreposição sutil atrás do painel (`bg-black/40` no Light Mode e `bg-black/60` no Dark Mode, sem `backdrop-filter` decorativo), clicável para fechar o drawer.
- **Desktop (`>= 768px` / `md:`):** drawer lateral fixo à direita (`fixed inset-y-0 right-0 w-full max-w-lg`), fundo `--bg` (ou `--surface` com área de mensagens destacada), borda esquerda `1px solid var(--border)` e `--shadow-floating` restrito ao painel flutuante.
- **Mobile (`375px` / `< 768px`):** sheet/drawer fluido ocupando a largura total com segurança (`fixed inset-0` ou bottom-sheet alto `inset-x-0 bottom-0 h-[92dvh] rounded-t-[var(--radius-card)]`), estruturado em coluna flexível (`h-[100dvh]`/`max-h-[92dvh]`) para manter cabeçalho e campo de digitação acessíveis mesmo com teclado virtual aberto e **zero overflow horizontal** em `360px` / `375px`.
- **Fechamento e foco:**
  - Botão de fechar **`X`** no canto superior direito do cabeçalho com **`min-h-11 min-w-11` (`44px × 44px`)**, `aria-label="Fechar Helper IA"`.
  - Fecha também por clique no backdrop ou tecla **`Escape`**.
  - **Focus trap + retorno de foco:** enquanto aberto, a navegação `Tab` / `Shift+Tab` permanece confinada ao diálogo; ao abrir, o foco move-se para dentro do drawer (botão fechar ou campo de mensagem); ao fechar, o foco retorna automaticamente ao botão/chip que acionou a abertura.

#### C. Cabeçalho do Drawer e Transparência de Estado (`RN-17`)
- **Topo do painel:** exibe o título editorial em `Source Serif 4` identificando o contexto (`Helper IA` + título da receita atual, ex.: `Helper IA · SOMA`), além de badge discreto com o idioma de fórmula ativo (`PT-BR` ou `EN`) ao lado do botão `X`.
- **Nota transparente `RN-17`:** faixa fixa logo abaixo do título com o texto orientativo em português claro:
  *"No MVP o Helper ainda não vê a mini-planilha — cole sua fórmula aqui para receber ajuda."*
- **Estilo editorial limpo (§1.3):** fundo `--surface-elevated` (ou `--warning-soft` sereno), **borda uniforme `1px solid var(--border)`**, `rounded-[var(--radius-control)]`, padding confortável (`p-3`) e ícone `Info` (`16px`, `strokeWidth={1.75}`, `text-text-muted`). **Proibido** usar `border-left` grosso (`4px`) ou caixas de alerta chamativas.

#### D. Mensagens, Histórico em Memória e Renderização Segura (`UC5.1`, `RNF-02`)
- **Estado inicial contextualizado (`UC5.1` passo 1):** quando não há mensagens enviadas ainda na sessão, exibe uma saudação objetiva contextualizada à receita atual e botões compactos (`min-h-11`) com as `suggestedQuestions` dentro do próprio drawer para iniciar com 1 clique.
- **Bolhas/mensagens leves em Light/Dark + `emerald`:**
  - **Mensagem do aluno (`user`):** alinhada à direita (`max-w-[85%]`), fundo `--accent-soft`, texto `--text`, borda `1px solid var(--border-strong)`, `rounded-[var(--radius-card)]` (garantindo contraste ≥ `10:1` em Light e Dark no tema `emerald`).
  - **Resposta do Helper (`assistant`):** alinhada à esquerda (`max-w-[92%]`), fundo `--surface`, texto `--text`, borda `1px solid var(--border)`, `rounded-[var(--radius-card)]`, com rótulo discreto `Helper IA` (`text-xs font-semibold text-accent`).
  - Quebra segura de palavras e fórmulas longas (`break-words` / `overflow-wrap: anywhere`) para impedir vazamento horizontal em `375px`.
- **Renderização segura sem HTML bruto (`RNF-02`):** proibição absoluta de `dangerouslySetInnerHTML`. O conteúdo textual é renderizado com segurança pelo React, convertendo apenas trechos inline delimitados por crases (`` `...` ``) para elementos `<code>` estilizados com **`font-mono` (`JetBrains Mono`)**, fundo `--surface-elevated`, borda `1px solid var(--border)`, `rounded-md` e `px-1.5 py-0.5`, preservando quebras de linha.
- **Histórico mantido na mesma receita (`UC5.1` 1a):** fechar e reabrir o drawer na mesma receita (sem recarregar a página) mantém o histórico recente em memória visível no painel; o envio à API respeita o limite contratual das últimas 10 mensagens.

#### E. Campo de Entrada (`<textarea>`), Contador, Validação, Carregamento e Cota
- **Input `<textarea>`:** rótulo acessível explícito (`htmlFor`), altura confortável (`rows={2}`/`3`, sem crescer descontroladamente sobre as mensagens), fundo `--surface`, texto `--text`, borda `1px solid var(--border-strong)`, foco nítido (`--focus-ring`) e placeholder de alto contraste (`>= 4.5:1`, ex.: *"Cole sua fórmula ou escreva sua dúvida..."*).
- **Contador explícito `X/600 caracteres`:** exibido continuamente junto ao campo com `tabular-nums`:
  - `0–539`: `text-text-muted`.
  - `540–600`: `text-warning font-medium` (aviso visual sereno de aproximação do limite).
  - `> 600`: `text-danger font-semibold` com borda do `<textarea>` em `border-danger` e mensagem inline ligada por `aria-describedby`.
- **Validação sem perda de texto (`UC5.1` 2a):** tentar enviar mensagem vazia (somente espaços) ou com `> 600` caracteres bloqueia a requisição e exibe instrução clara junto ao campo **sem apagar nem truncar** o conteúdo digitado pelo usuário.
- **Botão `Enviar`:** altura mínima **`min-h-11` (`44px`)**, fundo `--accent`, texto `--accent-contrast` (`hover:bg-accent-hover`), ícone `SendHorizontal` (`strokeWidth={1.75}`) e rótulo `Enviar` visível. Fica explicitamente desabilitado durante o envio ou durante bloqueio por cota `429`.
- **Indicador discreto de carregamento:** enquanto aguarda `POST /api/chat`, exibe aviso discreto na lista de mensagens (`role="status"`, `aria-live="polite"`, ex.: *"Helper IA está escrevendo..."*) e estado ocupado no botão sem saltos de layout.
- **Indicador discreto de cota restante:** exibido apenas quando a cota estiver baixa (`remainingHourly <= 5` ou `remainingDaily <= 10`, conforme `ChatResponseDTO`), em linha serena acima do compositor (`text-xs text-text-muted` ou `--warning-soft` com borda `1px solid var(--border)`, ex.: *"Restam 4 perguntas nesta hora e 10 hoje."*).

#### F. Estados de Erro RFC 7807 e Resiliência (`RNF-06`, `helper-chat.md`)
Todos os estados de erro usam `role="alert"` (ou `aria-live="assertive"` apenas quando ação imediata é necessária), **borda uniforme `1px solid var(--border)`** (nunca `border-left` grosso) e ícones `lucide-react` (`strokeWidth={1.75}`). **Nunca** mascaram falha como resposta falsa da IA:
- **`400` (`validation-error`):** exibe a mensagem de validação junto ao campo (`--danger-soft`, texto `--danger` / `--text`), preservando o texto digitado no `<textarea>` para correção.
- **`404` (`recipe-not-found`):** exibe aviso discreto de contexto de receita inválido sem travar a página nem a mini-planilha.
- **`429` (`rate-limit-exceeded`):** exibe faixa acolhedora em `--warning-soft` com ícone `Clock`, informando o tempo de espera retornado por `retryAfterSeconds` (ex.: *"Você atingiu o limite temporário de perguntas. Aguarde X minutos para tentar novamente."*) e **desabilita temporariamente o envio** enquanto o limite estiver ativo, mantendo o texto do usuário intacto.
- **`503` / erro de rede / timeout (`assistant-unavailable`):** exibe faixa clara em `--danger-soft` com ícone `AlertCircle` explicando a indisponibilidade momentânea e oferecendo o botão **`"Tentar novamente"`** (`min-h-11`, fundo `--surface`, borda `1px solid var(--border-strong)`, `text-text hover:border-accent`) para reenviar a mensagem sem exigir redigitação — mantendo animação, receita e mini-planilha 100% operacionais (`RNF-06`).

---

## 7. Checklist de Verificação Visual para Componentes (Sprint 1+)
1. Toda tela e drawer funcionam em **Light Mode (padrão)** e **Dark Mode**, com contraste ≥ `4.5:1` em textos normais, placeholders, contadores, chips e alertas.
2. Zero rolagem horizontal no viewport `360px × 800px` e `375px × 812px` (`RNF-04`), inclusive com o drawer do Helper IA aberto; tabelas extensas rolam apenas dentro do próprio contêiner com `overflow-x: auto`.
3. Foco por teclado (`:focus-visible`) visível em 100% dos links, botões, filtros, controles da animação, células editáveis e controles do drawer (`focus trap`, `Escape` e retorno de foco ao acionador) (`RNF-03`).
4. `prefers-reduced-motion: reduce` desativa transições decorativas (incluindo abertura/fechamento do drawer) e mantém a troca passo a passo das células imediata e legível.
