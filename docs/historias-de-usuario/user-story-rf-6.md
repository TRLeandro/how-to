# Histórias de Usuário — RF-06: Preferências Locais sem Login

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC6.1](../casos-de-uso/rf-6/caso_de_uso_uc6.1.md) | Contrato: [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 6.1 | Aluno recorrente | Salvar receitas favoritas, ver quais já pratiquei e manter meu tema e idioma de fórmula escolhidos | Voltar depois ao que mais uso sem precisar criar conta ou senha |

## Critérios de Aceite
- [ ] Dado uma receita favoritada ou concluída na mini-planilha, quando o usuário recarregar a página ou reabrir o navegador, então o status de favorita/praticada continua visível no catálogo e na receita.
- [ ] Dado a alteração do tema para `Escuro` ou do idioma de fórmulas para `EN`, quando o usuário navegar entre receitas, então ambas as preferências permanecem aplicadas.
- [ ] Dado um valor corrompido ou bloqueado em `localStorage`, quando a aplicação iniciar, então o sistema aplica o estado padrão (`light`, `pt-BR`, listas vazias) sem erro de execução (`RN-18`).
