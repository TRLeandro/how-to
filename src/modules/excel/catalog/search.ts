import type { Recipe, RecipeLevel } from "@/core/recipes/schema";
import { toRecipeStateKey } from "@/core/storage/user-state";

export type ExcelCatalogFilter = "ALL" | RecipeLevel | "FAVORITAS";

export interface FilterExcelRecipesOptions {
  query?: string;
  filter?: ExcelCatalogFilter;
  favorites?: readonly string[];
  categoryLabels?: Record<string, string>;
}

const HAS_PUNCTUATION_OR_SYMBOL_REGEX = /[^a-z0-9]/;

export function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function tokenizeNormalizedHaystack(normalizedText: string): string[] {
  const words = normalizedText.split(/[\s()[\]{}:;,/]+/).filter(Boolean);
  const tokens = new Set<string>(words);

  for (const word of words) {
    const subParts = word.split(/[-.=]+/).filter(Boolean);
    for (const part of subParts) {
      tokens.add(part);
    }
  }

  return Array.from(tokens);
}

export function filterExcelRecipes(
  recipes: readonly Recipe[],
  options: FilterExcelRecipesOptions = {},
): Recipe[] {
  const {
    query = "",
    filter = "ALL",
    favorites = [],
    categoryLabels = {},
  } = options;

  const favoriteSet = new Set(favorites);
  const normalizedQuery = normalizeSearchText(query);
  const queryTerms =
    normalizedQuery.length > 0 ? normalizedQuery.split(" ") : [];

  return recipes.filter((recipe) => {
    if (filter === "FAVORITAS") {
      const stateKey = toRecipeStateKey(recipe.subdomain, recipe.slug);
      if (!favoriteSet.has(stateKey) && !favoriteSet.has(recipe.slug)) {
        return false;
      }
    } else if (filter !== "ALL" && recipe.level !== filter) {
      return false;
    }

    if (queryTerms.length === 0) {
      return true;
    }

    const haystack = normalizeSearchText(
      [
        recipe.title,
        recipe.shortDescription,
        recipe.slug,
        recipe.formulaName?.ptBR ?? "",
        recipe.formulaName?.enUS ?? "",
        ...recipe.searchAliases,
        recipe.categoryId,
        categoryLabels[recipe.categoryId] ?? "",
      ].join(" "),
    );

    const haystackTokens = tokenizeNormalizedHaystack(haystack);

    return queryTerms.every(
      (term) =>
        haystackTokens.some((token) => token.startsWith(term)) ||
        (term.length >= 2 &&
          HAS_PUNCTUATION_OR_SYMBOL_REGEX.test(term) &&
          haystack.includes(term)),
    );
  });
}
