import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRecipesBySubdomain } from "@/core/recipes/registry";
import {
  getPublicSubdomainConfig,
  isValidSubdomainKey,
} from "@/core/subdomains/public-registry";
import { ComingSoonView } from "@/core/ui/coming-soon-view";
import { ExcelCatalogView } from "@/modules/excel/components/excel-catalog-view";

interface SubdomainPageProps {
  params: Promise<{ subdomain: string }>;
}

export async function generateMetadata({
  params,
}: SubdomainPageProps): Promise<Metadata> {
  const { subdomain } = await params;

  if (!isValidSubdomainKey(subdomain) || subdomain === "hub") {
    return { title: "Página não encontrada" };
  }

  const config = getPublicSubdomainConfig(subdomain);
  return {
    title: config.brandName,
    description: config.tagline,
  };
}

export default async function SubdomainPage({ params }: SubdomainPageProps) {
  const { subdomain } = await params;

  if (!isValidSubdomainKey(subdomain) || subdomain === "hub") {
    notFound();
  }

  const config = getPublicSubdomainConfig(subdomain);

  if (subdomain === "excel") {
    const recipes = getRecipesBySubdomain("excel");
    return <ExcelCatalogView config={config} recipes={recipes} />;
  }

  return <ComingSoonView config={config} />;
}
