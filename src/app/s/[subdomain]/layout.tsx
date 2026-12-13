import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isValidSubdomainKey } from "@/core/subdomains/public-registry";
import { SiteHeader } from "@/core/ui/site-header";
import { SubdomainThemeSync } from "@/core/ui/subdomain-theme-sync";

interface SubdomainLayoutProps {
  children: ReactNode;
  params: Promise<{ subdomain: string }>;
}

export default async function SubdomainLayout({
  children,
  params,
}: SubdomainLayoutProps) {
  const { subdomain } = await params;

  if (!isValidSubdomainKey(subdomain) || subdomain === "hub") {
    notFound();
  }

  return (
    <div data-subdomain={subdomain} className="min-h-screen bg-bg text-text">
      <SubdomainThemeSync subdomain={subdomain} />
      <SiteHeader subdomain={subdomain} />
      {children}
    </div>
  );
}
