# ADR-0002: Conteúdo Versionado no Git com Zod e Estado do Usuário em localStorage (Sem Banco no MVP)

- **Data:** 13/12/2026
- **Status:** Aceito (pré-implementação)
- **Requisitos / Contratos afetados:** `RF-02`, `RF-03`, `RF-06`, `RN-04`, `RN-18`, `RNF-01`, `RNF-05`, [roteamento-e-receitas.md](../contracts/roteamento-e-receitas.md)

## Contexto
No MVP, o acesso é 100% aberto sem login e o catálogo inicial do `How to Excel` possui 12 a 15 receitas ricas (explicação, passos de animação, grade da mini-planilha, gabarito e erros comuns) mantidas pelo próprio autor.

## Decisão
Armazenar todas as receitas como **arquivos TypeScript/JSON versionados no Git**, validados em build e testes por schemas **Zod**, gerando páginas estáticas (SSG) para desempenho e SEO. Persistir favoritos, receitas praticadas, tema e idioma de fórmulas exclusivamente no **`localStorage`** do navegador (`howto:user-state:v1`) com degradação segura.

## Alternativas Consideradas e Rejeitadas
- **PostgreSQL + Painel Admin:** introduz custo de manutenção, autenticação administrativa e latência de banco sem ganho real para 12–15 receitas mantidas por um desenvolvedor.
- **CMS Headless (Sanity/Contentful/Notion):** dificulta tipar com segurança as estruturas complexas de passos de animação e validação de mini-planilha, além de acoplar o build a serviço externo.

## Consequências
- **Positivas:** custo zero de banco de dados, histórico completo via Git, revisão de receitas por PR/CI com validação automática Zod, carregamento instantâneo (SSG).
- **Negativas / Trade-offs:** publicar ou corrigir uma receita exige commit/deploy; favoritos e progresso não sincronizam entre dispositivos do usuário (aceito conscientemente no MVP).
- **Ações de acompanhamento:** garantir suíte de testes unitários que valide 100% das receitas cadastradas contra o schema Zod e verifique unicidade de slugs em todo build.
