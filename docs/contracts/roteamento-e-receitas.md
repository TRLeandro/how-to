# Contrato — Roteamento Multi-Subdomínio, Receitas, Mini-Planilha e Estado Local

> **Status:** Proposto (aguardando aprovação do mantenedor — nenhum código implementado em 13/12/2026).  
> **Fontes:** [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | [ADR-0001](../adr/0001-app-unico-multi-subdominio-nextjs.md) | [ADR-0002](../adr/0002-conteudo-versionado-git-zod-sem-banco-mvp.md) | [ADR-0004](../adr/0004-motor-planilha-client-side-ptbr-en.md) | Requisitos: `RF-01`, `RF-02`, `RF-03`, `RF-04`, `RF-06`, `UC1.1`–`UC4.1`, `UC6.1`.

---

## 1. Contrato de Roteamento por Subdomínio

O middleware/proxy do Next.js resolve o cabeçalho `Host` (descartando a porta) usando a variável pública `NEXT_PUBLIC_ROOT_DOMAIN` (ex.: `howto.com.br` em produção; `localhost` em desenvolvimento).

| Hostname Recebido | `SubdomainKey` Resolvido | Rota Interna Reescrita | Status / Regra |
| :--- | :--- | :--- | :--- |
| `<rootDomain>` ou `www.<rootDomain>` | `hub` | `/...` (route group `(hub)`) | `200 OK`; `www.` redireciona `308` para `<rootDomain>` |
| `excel.<rootDomain>` (ou `excel.localhost`) | `excel` | `/s/excel/...` | `200 OK`; catálogo e receitas em `/receitas/[slug]` |
| `word.<rootDomain>` (ou `word.localhost`) | `word` | `/s/word/...` | `200 OK`; página `EM_BREVE` no MVP (`RN-02`) |
| `data.<rootDomain>` (ou `data.localhost`) | `data` | `/s/data/...` | `200 OK`; página `EM_BREVE` no MVP (`RN-02`) |
| `<desconhecido>.<rootDomain>` | — | Redireciona para `https://<rootDomain>` | `307`/`308` (`RN-01`) |
| `/api/*`, `/_next/*`, arquivos estáticos | — | Não reescrito | Pass-through direto |

### Invariantes de Roteamento
- Links entre o Hub e subdomínios devem sempre gerar URLs absolutas com o protocolo correto (`https://` em produção, `http://` em `localhost:<port>`) a partir de helper único `buildSubdomainUrl(subdomain, path)`.
- O acesso direto interno à rota técnica `/s/<subdomain>` sem subdomínio em produção deve retornar `404` (não expor caminho interno como URL pública duplicada de SEO).

---

## 2. Contrato de Registro de Subdomínio (`SubdomainConfig`)

```ts
export type SubdomainKey = "hub" | "excel" | "word" | "data";
export type SubdomainStatus = "ATIVO" | "EM_BREVE";
export type PlaygroundType = "spreadsheet" | "document-sim" | "ds-visualizer" | "sql-sandbox";

export interface SubdomainConfig {
  key: SubdomainKey;
  status: SubdomainStatus;
  brandName: string;          // ex.: "How to Excel"
  tagline: string;
  accentToken: "neutral" | "emerald" | "royal" | "indigo";
  audienceProfile: "iniciante-basico" | "tecnico-ti";
  supportedPlaygrounds: PlaygroundType[];
  helperSystemPrompt: string; // usado apenas no servidor (nunca serializado para o cliente)
  categories: Array<{
    id: string;
    label: string;
    description: string;
  }>;
}
```

> **Invariante de segurança:** `helperSystemPrompt` reside em módulo server-only (`server-only`) e nunca é importado em Client Components.

---

## 3. Contrato de Schema de Receita (`Recipe` — Validado com Zod)

```ts
export interface LocalizedFormula {
  ptBR: string; // ex.: '=SOMA(B2:B5)'
  enUS: string; // ex.: '=SUM(B2:B5)'
}

export interface AnimationStep {
  id: string;
  captionPtBR: string;
  captionEnUS: string;
  highlightedCells: string[];      // ex.: ["B2", "B3", "B4", "B5"]
  activeTargetCell?: string;       // ex.: "B6"
  formulaPreview?: LocalizedFormula;
  resultPreview?: string;
}

export interface SpreadsheetCell {
  address: string;                 // ex.: "A1", "B2"
  raw: string | number;            // valor inicial ou fórmula inicial
  displayFormat?: "text" | "number" | "currency-brl" | "percent" | "date-br";
  locked: boolean;                 // true por padrão para células de dados (RN-10)
  editable?: boolean;              // true apenas nas células do desafio
}

export interface SpreadsheetChallenge {
  type: "spreadsheet";
  prompt: string;                  // enunciado curto do desafio
  columns: string[];               // ex.: ["A", "B", "C"]
  rows: number;                    // limite <= 20 no MVP
  cells: SpreadsheetCell[];
  targetCell: string;              // ex.: "B6"
  expectedValue: string | number;
  numericTolerance?: number;       // padrão 0.01 para decimais
  requireFormula: boolean;         // impede hardcoding (RN-11)
  requireAbsoluteReference?: boolean; // exige uso de cifrão ($) na fórmula (ex.: $D$2)
  acceptedFunctions?: string[];    // nomes canônicos aceitos, ex.: ["SUM"]
  hints: string[];                 // dicas progressivas (mínimo 1)
  solution: LocalizedFormula;      // gabarito exibido sob demanda
  mobileQuickTokensPtBR: string[]; // ex.: ["=", "SOMA(", ":", ";", ")"]
  mobileQuickTokensEnUS: string[]; // ex.: ["=", "SUM(", ":", ",", ")"]
}

// União discriminada pronta para futuros subdomínios (Word e Data)
export type PlaygroundConfig =
  | SpreadsheetChallenge
  | { type: "document-sim"; specVersion: 1 }
  | { type: "ds-visualizer"; specVersion: 1 }
  | { type: "sql-sandbox"; specVersion: 1 };

export interface CommonErrorItem {
  code: string;        // ex.: "#NOME?", "Vírgula vs Ponto e Vírgula"
  cause: string;       // explicação simples em PT-BR
  fix: string;         // como resolver
}

export interface Recipe {
  slug: string;                         // kebab-case único por subdomínio (RN-04)
  subdomain: Exclude<SubdomainKey, "hub">;
  title: string;                        // ex.: "Como somar uma coluna no Excel"
  shortDescription: string;
  categoryId: string;
  level: "PRIMEIROS_PASSOS" | "BASICO" | "INTERMEDIARIO" | "AVANCADO";
  formulaName?: LocalizedFormula;
  searchAliases: string[];              // ex.: ["somar", "total", "adição", "SUM"]
  explanation: {
    whenToUse: string;
    syntax?: LocalizedFormula;
    keyTakeaways: string[];
  };
  animation: {
    cellsSnapshot: SpreadsheetCell[];
    columns: string[];
    rows: number;
    steps: AnimationStep[];             // mínimo 2 passos (RN-06)
  };
  playground: PlaygroundConfig;
  commonErrors: CommonErrorItem[];      // mínimo 2 itens no How to Excel (RN-06)
  suggestedQuestions: string[];         // 2 a 4 sugestões rápidas para o Helper IA
}
```

---

## 4. Contrato do Motor da Mini-Planilha (`evaluateSpreadsheet`)

- **Entrada:** grade atual (`Record<string, string | number>`), mapa de células editáveis e configuração do desafio (`SpreadsheetChallenge`).
- **Saída determinística:**
  - `evaluatedCells`: mapa `{ [address]: { displayValue, numericValue?, errorCode?, errorHintPtBR? } }` (onde `errorCode` pode ser `"#NOME?" | "#VALOR!" | "#DIV/0!" | "#REF!" | "#N/D" | "#ERRO!"`)
  - `challengeStatus`: `"IDLE" | "HARDCODED_VALUE" | "WRONG_RESULT" | "ERROR" | "COMPLETED"`
  - `feedbackMessage`: texto curto em PT-BR explicando o status atual.
- **Invariantes:**
  - Pure function (sem efeitos colaterais nem acesso a DOM/rede), facilitando 100% de cobertura unitária.
  - Detecta referência circular e retorna `#REF!` (sem travar a thread principal).
  - Aceita funções PT-BR (com ou sem acento) e EN + separadores `;` e `,` (`RN-08`, `RN-09`).
  - Execução ≤ 50 ms para grades de até 100 células (`RNF-01`).

---

## 5. Contrato de Persistência Local (`LocalUserState` em `localStorage`)

- **Chave única:** `howto:user-state:v1`
- **Formato JSON validado por Zod na leitura:**

```json
{
  "schemaVersion": 1,
  "theme": "light",
  "formulaLocale": "pt-BR",
  "favorites": ["excel:como-somar-coluna"],
  "completedRecipes": ["excel:como-somar-coluna"]
}
```

- **Pré-condição / Fallback (`RN-18`):** qualquer erro de leitura, JSON inválido, quota excedida ou `schemaVersion` incompatível retorna estado padrão em memória (`theme: "light"`, `formulaLocale: "pt-BR"`, `favorites: []`, `completedRecipes: []`) sem lançar exceção para a árvore React.

---

## 6. Verificação Vinculada (a criar nas Sprints 1–2)

- Schema e unicidade das receitas: `npm test -- --run src/core/recipes`
- Roteamento multi-subdomínio: `npm test -- --run src/core/routing`
- Motor da mini-planilha (PT-BR/EN, erros, anti-hardcoding): `npm test -- --run src/modules/excel/engine`
- Persistência local e fallback: `npm test -- --run src/core/storage`
