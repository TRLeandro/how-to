import { EXCEL_RECIPES } from "@/modules/excel/recipes";
import type { Recipe, RecipeSubdomain } from "./schema";

const CATALOG_BY_SUBDOMAIN: Record<RecipeSubdomain, readonly Recipe[]> = {
  excel: EXCEL_RECIPES,
  word: [],
  data: [],
};

export function getRecipesBySubdomain(subdomain: RecipeSubdomain): Recipe[] {
  return [...CATALOG_BY_SUBDOMAIN[subdomain]];
}

export function getRecipeBySlug(
  subdomain: RecipeSubdomain,
  slug: string,
): Recipe | undefined {
  return CATALOG_BY_SUBDOMAIN[subdomain].find(
    (recipe) => recipe.slug === slug,
  );
}
