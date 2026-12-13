import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRecipeBySlug } from "@/core/recipes/registry";
import { getPublicSubdomainConfig } from "@/core/subdomains/public-registry";
import { RecipeView } from "@/modules/excel/components/recipe-view";

interface RecipePageProps {
  params: Promise<{ subdomain: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: RecipePageProps): Promise<Metadata> {
  const { subdomain, slug } = await params;
  if (subdomain !== "excel") {
    return { title: "Receita não encontrada" };
  }

  const recipe = getRecipeBySlug("excel", slug);
  if (!recipe) {
    return { title: "Receita não encontrada" };
  }

  return {
    title: `${recipe.title} | How to Excel`,
    description: recipe.shortDescription,
  };
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { subdomain, slug } = await params;

  if (subdomain !== "excel") {
    notFound();
  }

  const recipe = getRecipeBySlug("excel", slug);
  if (!recipe) {
    notFound();
  }

  const excelConfig = getPublicSubdomainConfig("excel");
  const categoryLabel =
    excelConfig.categories.find((c) => c.id === recipe.categoryId)?.label ??
    recipe.categoryId;

  return <RecipeView recipe={recipe} categoryLabel={categoryLabel} />;
}
