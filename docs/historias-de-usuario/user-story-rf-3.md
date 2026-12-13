# Histórias de Usuário — RF-03: Receita em 3 Blocos e Animação Visual

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC3.1](../casos-de-uso/rf-3/caso_de_uso_uc3.1.md) | Contrato: [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 3.1 | Aluno iniciante | Ver uma explicação curta acompanhada de uma animação passo a passo das células no meu ritmo | Entender visualmente como a fórmula funciona antes de tentar digitar |
| 3.1 | Usuário que usa Excel em português ou inglês | Alternar a visualização entre `PT-BR` e `EN` com um clique | Acompanhar exatamente os nomes de fórmulas e separadores do meu Excel |

## Critérios de Aceite
- [ ] Dado uma receita aberta em `/receitas/<slug>`, quando a página carregar, então exibe explicação direta, player de animação com controles (`Anterior`, `Reproduzir/Pausar`, `Próximo`, `Reiniciar`), mini-planilha interativa e seção de erros comuns (`RN-06`).
- [ ] Dado o seletor de idioma alterado para `EN`, quando atualizado, então os exemplos de fórmula, legendas da animação e sintaxe de referência refletem a notação em inglês (`RN-07`).
- [ ] Dado `prefers-reduced-motion: reduce` ativo no sistema operacional, quando o usuário interagir com o player, então os quadros mudam sem animações bruscas de movimento (`RNF-03`).
- [ ] Dado um `<slug>` inexistente, quando acessado, então a página retorna HTTP `404` com link de retorno ao catálogo.
