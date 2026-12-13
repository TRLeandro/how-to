import { PUBLIC_SUBDOMAINS } from "@/core/subdomains/public-registry";
import { recipeSchema, type Recipe } from "./schema";

export function validateRecipesCatalog(recipes: readonly Recipe[]): Recipe[] {
  const seenKeys = new Set<string>();
  const validated: Recipe[] = [];

  for (const recipe of recipes) {
    const parsed = recipeSchema.parse(recipe);
    const uniqueKey = `${parsed.subdomain}:${parsed.slug}`;

    if (seenKeys.has(uniqueKey)) {
      throw new Error(
        `Slug duplicado no catálogo de receitas (RN-04): "${uniqueKey}"`,
      );
    }
    seenKeys.add(uniqueKey);

    const subdomainConfig = PUBLIC_SUBDOMAINS[parsed.subdomain];
    if (subdomainConfig.categories.length > 0) {
      const categoryExists = subdomainConfig.categories.some(
        (category) => category.id === parsed.categoryId,
      );
      if (!categoryExists) {
        throw new Error(
          `Categoria "${parsed.categoryId}" não existe em PUBLIC_SUBDOMAINS.${parsed.subdomain}.categories`,
        );
      }
    }

    validated.push(parsed);
  }

  return validated;
}
