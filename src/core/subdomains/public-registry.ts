import type { PublicSubdomainConfig, SubdomainKey } from "./types";

const SUBDOMAIN_KEYS = new Set<SubdomainKey>(["hub", "excel", "word", "data"]);

export const PUBLIC_SUBDOMAINS: Record<SubdomainKey, PublicSubdomainConfig> = {
  hub: {
    key: "hub",
    status: "ATIVO",
    brandName: "How To",
    tagline: "Aprenda ferramentas do dia a dia praticando no navegador",
    description:
      "Guias práticos em português com explicação direta, animação passo a passo e exercícios no próprio navegador — sem cadastro.",
    accentToken: "neutral",
    audienceProfile: "iniciante-basico",
    supportedPlaygrounds: [],
    categories: [],
  },
  excel: {
    key: "excel",
    status: "ATIVO",
    brandName: "How to Excel",
    tagline: "Planilhas e fórmulas explicadas com calma e prática no navegador",
    description:
      "Receitas rápidas para resolver tarefas reais no Excel — da primeira soma às fórmulas mais usadas no trabalho, em PT-BR e inglês.",
    accentToken: "emerald",
    audienceProfile: "iniciante-basico",
    supportedPlaygrounds: ["spreadsheet"],
    categories: [
      {
        id: "primeiros-passos",
        label: "Primeiros Passos",
        description:
          "Entender linhas, colunas, seleção de intervalo e contas simples sem medo de errar.",
      },
      {
        id: "formulas-basicas",
        label: "Fórmulas Básicas",
        description:
          "Somar gastos, calcular médias, contar itens e encontrar maiores e menores valores.",
      },
      {
        id: "formulas-intermediarias",
        label: "Fórmulas Intermediárias",
        description:
          "Criar condições com SE, cruzar tabelas com PROCV/PROCX e combinar textos.",
      },
    ],
  },
  word: {
    key: "word",
    status: "EM_BREVE",
    brandName: "How to Word",
    tagline: "Documentos bem formatados, margens e sumário sem dor de cabeça",
    description:
      "Roteiros práticos para quem precisa organizar trabalhos, cartas e relatórios no editor de texto sem perder a formatação no meio do caminho.",
    accentToken: "royal",
    audienceProfile: "iniciante-basico",
    supportedPlaygrounds: ["document-sim"],
    categories: [],
    previewTopics: [
      {
        title: "Margens, espaçamento e alinhamento limpo",
        summary:
          "Como configurar páginas A4, espaçamento entre linhas e evitar espaços manuais com barra de espaço.",
        tag: "Formatação básica",
      },
      {
        title: "Sumário automático com estilos de título",
        summary:
          "Como marcar Título 1 e Título 2 para gerar e atualizar o índice com um clique.",
        tag: "Produtividade",
      },
      {
        title: "Cabeçalho e numeração de páginas",
        summary:
          "Como começar a numeração apenas na introdução deixando a capa limpa.",
        tag: "Quebra de seção",
      },
      {
        title: "Normas escolares e padrão ABNT",
        summary:
          "Passo a passo para citações longas, recuos e lista de referências organizada.",
        tag: "Trabalhos",
      },
    ],
  },
  data: {
    key: "data",
    status: "EM_BREVE",
    brandName: "How to Data",
    tagline: "Estruturas de dados, algoritmos e SQL executáveis no navegador",
    description:
      "Bancada técnica para estudantes de TI e desenvolvedores visualizarem operações de memória, complexidade assintótica e consultas SQL reais.",
    accentToken: "indigo",
    audienceProfile: "tecnico-ti",
    supportedPlaygrounds: ["ds-visualizer", "sql-sandbox"],
    categories: [],
    previewTopics: [
      {
        title: "Estruturas de dados passo a passo (ds-visualizer)",
        summary:
          "Simulação de pilhas, filas, listas ligadas, árvores binárias de busca e grafos com ponteiros visuais.",
        tag: "Estruturas",
      },
      {
        title: "Algoritmos de ordenação e análise Big-O",
        summary:
          "Comparação de trocas, partições e complexidade temporal e espacial em tempo real.",
        tag: "Algoritmos",
      },
      {
        title: "SQL Sandbox local com SQLite WebAssembly",
        summary:
          "Consultas SELECT, JOIN, GROUP BY, CTEs e planos de execução rodando direto no navegador.",
        tag: "SQL",
      },
    ],
  },
};

export function isValidSubdomainKey(value: string): value is SubdomainKey {
  return SUBDOMAIN_KEYS.has(value as SubdomainKey);
}

export function getPublicSubdomainConfig(
  key: SubdomainKey,
): PublicSubdomainConfig {
  return PUBLIC_SUBDOMAINS[key];
}
