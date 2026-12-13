# ADR-0004: Motor de Mini-Planilha Client-Side com Sintaxe Dual PT-BR / EN

- **Data:** 13/12/2026
- **Status:** Aceito (pré-implementação)
- **Requisitos / Contratos afetados:** `RF-04`, `RN-08`–`RN-13`, `RNF-01`, [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

## Contexto
O diferencial central do `How to Excel` é permitir que iniciantes no Brasil pratiquem fórmulas diretamente no navegador em **PT-BR** (`=SOMA(B2:B5)`, `=SE(A2>10; "Sim"; "Não")`, `=PROCV(...)`) e também em **EN** (`=SUM(...)`, `=IF(...)`, `=VLOOKUP(...)`), recebendo diagnósticos pedagógicos claros para erros comuns e validação anti-hardcoding — com latência imperceptível (≤ 50 ms) e zero dependência de servidor.

## Decisão
Implementar um **motor de avaliação de fórmulas puro em TypeScript no cliente** (parser + avaliador de AST determinístico com grafo de dependências e detecção de ciclos), sem uso de `eval()`/`new Function()` (`RNF-02`), suportando o conjunto curado do MVP:
- **Operadores:** `+`, `-`, `*`, `/`, `&` (concatenação), comparações `=`, `<>`, `>`, `>=`, `<`, `<=`, parênteses e literais de texto (`"..."`), número (decimal `.` e `,`) e porcentagem (`10%`).
- **Referências:** célula simples (`B2`), absoluta/mista (`$B$2`, `$B2`, `B$2`) e intervalos (`B2:B5`).
- **Funções (PT-BR com/sem acento ↔ EN):** `SOMA`/`SUM`, `MÉDIA`/`MEDIA`/`AVERAGE`, `MÁXIMO`/`MAXIMO`/`MAX`, `MÍNIMO`/`MINIMO`/`MIN`, `CONT.NÚM`/`CONT.NUM`/`COUNT`, `CONT.VALORES`/`COUNTA`, `SE`/`IF`, `SOMASE`/`SUMIF`, `CONT.SE`/`COUNTIF`, `PROCV`/`VLOOKUP`, `PROCX`/`XLOOKUP`, `CONCAT`/`CONCATENAR`/`CONCATENATE`.
- **Separadores:** aceitação de `;` e `,` sem colidir com vírgula decimal PT-BR (`10,50`).

## Alternativas Consideradas e Rejeitadas
- **Embed de Excel Online / Google Sheets (iframe):** exige conta, não valida desafios pedagogicamente, não destaca erros didaticamente e quebra o visual limpo.
- **Biblioteca pesada completa de planilha enterprise (ex.: HyperFormula GPLv3 / Handsontable comercial):** restrições de licença (GPLv3/comercial), peso excessivo no bundle mobile e menor controle sobre diagnósticos pedagógicos em PT-BR (como aceitar funções sem acento e detectar hardcoding).
- **`eval()` com regex de substituição:** frágil, inseguro (risco de XSS/injeção) e incapaz de gerar diagnósticos úteis para iniciantes.

## Consequências
- **Positivas:** 100% seguro (sem `eval`), leve no bundle, extremamente rápido (< 5 ms), controle total sobre mensagens de erro didáticas e aceitação amigável de PT-BR/EN e acentos opcionais, 100% testável unitariamente.
- **Negativas / Trade-offs:** funções fora do escopo do MVP precisam ser adicionadas explicitamente ao registro de funções quando novas receitas forem criadas (custo baixo graças à arquitetura de AST + tabela de funções).
- **Ações de acompanhamento:** criar bateria abrangente de testes unitários cobrindo precedência de operadores, vírgula decimal PT-BR vs. separador `,`/`;`, referências `$`, ciclos (`#REF!`), divisão por zero (`#DIV/0!`), `#N/D`, `#VALOR!`, `#NOME?` e anti-hardcoding.
