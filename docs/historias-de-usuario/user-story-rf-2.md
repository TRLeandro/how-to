# Histórias de Usuário — RF-02: Catálogo Buscável do How to Excel

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC2.1](../casos-de-uso/rf-2/caso_de_uso_uc2.1.md) | Contrato: [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 2.1 | Aluno iniciante | Pesquisar uma tarefa com minhas próprias palavras (ex.: "somar", "procurar valor", "travar célula", "VLOOKUP") | Achar a receita certa mesmo sem saber o nome exato da fórmula |
| 2.1 | Aluno iniciante | Filtrar o catálogo por nível (`Primeiros Passos`, `Básicas`, `Intermediárias`, `Favoritas`) | Escolher receitas adequadas ao meu momento sem me sentir perdido |

## Critérios de Aceite
- [ ] Dado o catálogo com 12 a 15 receitas, quando o usuário digitar `"media"` (sem acento) ou `"AVERAGE"`, então a receita de `MÉDIA` aparece nos resultados imediatamente (`RN-05`).
- [ ] Dado uma busca sem resultados (ex.: `"xyz123"`), quando o filtro for aplicado, então o sistema exibe estado vazio com sugestões clicáveis de buscas populares e botão para limpar.
- [ ] Dado um usuário navegando apenas por teclado, quando usar `Tab`/`Enter`, então consegue focar a busca, alternar filtros e abrir qualquer card de receita.
