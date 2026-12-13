import type { SubdomainKey } from "@/core/subdomains/types";
import { getDevPort, getRootDomain, isLocalRootDomain } from "./config";

export interface BuildSubdomainUrlOptions {
  rootDomain?: string;
  port?: string;
  protocol?: "http" | "https";
}

export function buildSubdomainUrl(
  subdomain: SubdomainKey,
  path = "/",
  options?: BuildSubdomainUrlOptions,
): string {
  const rootDomain = (options?.rootDomain ?? getRootDomain())
    .trim()
    .toLowerCase();
  const isLocal = isLocalRootDomain(rootDomain);
  const protocol = options?.protocol ?? (isLocal ? "http" : "https");
  const port = options?.port ?? (isLocal ? getDevPort() : undefined);

  const hostPrefix = subdomain === "hub" ? "" : `${subdomain}.`;
  const portSuffix = port ? `:${port}` : "";
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return `${protocol}://${hostPrefix}${rootDomain}${portSuffix}${normalizedPath}`;
}
