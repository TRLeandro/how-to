import { validateRecipesCatalog } from "@/core/recipes/validator";
import { somaRecipe } from "./soma";

export { somaRecipe };

export const EXCEL_RECIPES = validateRecipesCatalog([somaRecipe]);
