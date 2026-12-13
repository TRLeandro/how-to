# Histórias de Usuário — RF-05: Helper IA Contextualizado na Receita

> Regras: [REGRAS_NEGOCIO.md](../REGRAS_NEGOCIO.md) | Fluxo: [UC5.1](../casos-de-uso/rf-5/caso_de_uso_uc5.1.md) | Contrato: [helper-chat.md](../contracts/helper-chat.md)

| UC | Como | Quero | Para |
| :--- | :--- | :--- | :--- |
| 5.1 | Aluno com dúvida específica | Fazer uma pergunta no chat dentro da receita aberta e receber resposta simples em português | Destravar dúvidas do meu caso real sem precisar sair do site |

## Critérios de Aceite
- [ ] Dado uma receita aberta, quando o usuário enviar uma pergunta válida no Helper IA, então o cliente chama `POST /api/chat` com `subdomain`, `recipeSlug`, `formulaLocale` e histórico recente, exibindo a resposta da Gemini API em PT-BR.
- [ ] Dado um pedido de inspeção do bundle client-side gerado no build, quando verificado, então nenhuma chave `GEMINI_API_KEY` aparece no código enviado ao navegador (`RNF-02`).
- [ ] Dado retorno `429` ou `503` em `POST /api/chat` (RFC 7807), quando ocorrer, então a UI informa o limite/indisponibilidade sem simular resposta da IA e mantém animação e mini-planilha funcionando normalmente (`RNF-06`).
- [ ] Dado uma tentativa de envio de `recipeSlug` inexistente ou mensagem acima de 600 caracteres, quando enviado diretamente à API, então o servidor responde `400` ou `404` em `application/problem+json`.
