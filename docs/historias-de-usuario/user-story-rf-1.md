# Histórias de Usuário — RF-01: Hub How To e Roteamento Multi-Subdomínio

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC1.1](../casos-de-uso/rf-1/caso_de_uso_uc1.1.md) | Contrato: [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 1.1 | Usuário iniciante | Acessar o Hub `How To` ou ir direto a `excel.<dominio>` sem precisar criar conta | Encontrar rapidamente o tópico que preciso aprender sem barreiras |
| 1.1 | Usuário curioso por futuros tópicos | Acessar `word.<dominio>` ou `data.<dominio>` e ver uma prévia organizada | Saber o que está planejado e voltar facilmente para os módulos ativos |

## Critérios de Aceite
- [ ] Dado um acesso a `https://<dominio>`, quando a página carregar, então o Hub exibe os cards de `How to Excel` (ativo), `How to Word` (em breve) e `How to Data` (em breve) com suas respectivas cores-tema.
- [ ] Dado um acesso a `https://excel.<dominio>` (ou `excel.localhost:3000`), quando a requisição passar pelo roteador, então o sistema renderiza o catálogo do `How to Excel` com tema verde sem redirecionar para login.
- [ ] Dado um acesso a um subdomínio não cadastrado (`desconhecido.<dominio>`), quando o roteador resolver o hostname, então o usuário é redirecionado para o domínio raiz (`RN-01`).
