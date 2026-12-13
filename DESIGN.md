# DESIGN.md — Sistema de Design Editorial do How To

**Versão:** 1.0 (Sprint 1)  
**Última atualização:** 13/12/2026  
**Fontes de verdade alinhadas:** [PRD-how-to.md](docs/PRD-how-to.md), [REGRAS_NEGOCIO.md](docs/REGRAS_NEGOCIO.md) (`RN-02`, `RN-03`, `RN-07`, `RNF-03`, `RNF-04`) e [plano-mvp-sprints.md](docs/sprints/plano-mvp-sprints.md) (`HT-03`, `HT-04`).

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

## 6. Checklist de Verificação Visual para Componentes (Sprint 1+)
1. Toda tela funciona em **Light Mode (padrão)** e **Dark Mode**, com contraste ≥ `4.5:1` em textos normais e placeholders.
2. Zero rolagem horizontal no viewport `360px × 800px` e `375px × 812px` (`RNF-04`); tabelas extensas rolam apenas dentro do próprio contêiner com `overflow-x: auto`.
3. Foco por teclado (`:focus-visible`) visível em 100% dos links, botões, filtros, controles da animação e células editáveis (`RNF-03`).
4. `prefers-reduced-motion: reduce` desativa transições decorativas e mantém a troca passo a passo das células imediata e legível.
