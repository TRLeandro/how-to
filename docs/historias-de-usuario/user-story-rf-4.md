# Histórias de Usuário — RF-04: Mini-Planilha Interativa com Validação

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC4.1](../casos-de-uso/rf-4/caso_de_uso_uc4.1.md) | Contrato: [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 4.1 | Aluno iniciante | Digitar a fórmula na mini-planilha e receber feedback imediato sem medo de estragar nada | Fixar o aprendizado na prática e entender meus erros na hora |
| 4.1 | Aluno usando celular | Contar com botões de atalho (`=`, `SOMA(`, `;`, `)`) na barra de fórmula | Conseguir praticar fórmulas no smartphone sem brigar com o teclado virtual |

## Critérios de Aceite
- [ ] Dado um desafio de `SOMA`, quando o usuário digitar `=SOMA(B2:B5)` ou `=SUM(B2:B5)` na célula-alvo, então o resultado é calculado em ≤ 50 ms e o desafio é validado como concluído (`RN-08`, `RN-09`).
- [ ] Dado um desafio que exige fórmula, quando o usuário digitar apenas o número fixo da resposta (ex.: `150`), então o desafio não é marcado como concluído e uma mensagem explica a importância de usar a fórmula (`RN-11`).
- [ ] Dado uma fórmula com erro (ex.: `=SOMAA(B2:B5)` ou divisão por zero), quando avaliada, então a célula exibe o código (`#NOME?`, `#DIV/0!`) junto de um diagnóstico simples em português (`RN-12`).
- [ ] Dado uma célula de dados bloqueada (`locked: true`), quando o usuário tentar editá-la, então a edição é bloqueada sem alterar os dados do exercício (`RN-10`).
- [ ] Dado o clique em "Reiniciar planilha", quando acionado, então apenas as células editáveis da receita atual voltam ao estado inicial (`RN-13`).
