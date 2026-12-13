import { isValidSubdomainKey } from "@/core/subdomains/public-registry";
import type { SubdomainKey } from "@/core/subdomains/types";
import { getRootDomain, isLocalRootDomain } from "./config";

export interface ResolveSubdomainRouteInput {
  host: string;
  pathname: string;
  search?: string;
  protocol?: "http" | "https";
  rootDomain?: string;
}

export type SubdomainRouteResolution =
  | { action: "pass-through" }
  | { action: "not-found" }
  | { action: "next"; subdomain: "hub" }
  | { action: "redirect"; status: 308; destination: string }
  | {
      action: "rewrite";
      subdomain: Exclude<SubdomainKey, "hub">;
      destinationPath: string;
    };

const PASS_THROUGH_PATHS = new Set([
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
]);

const STATIC_EXTENSION_REGEX =
  /\.(?:svg|png|jpe?g|webp|ico|css|js|woff2?|ttf|map)$/i;

function isPassThroughPath(pathname: string): boolean {
  if (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/_next" ||
    pathname.startsWith("/_next/") ||
    PASS_THROUGH_PATHS.has(pathname)
  ) {
    return true;
  }

  return STATIC_EXTENSION_REGEX.test(pathname);
}

const MALFORMED_HOST_REGEX = /[@/\s\\]/;
const VALID_PORT_REGEX = /^[0-9]{1,5}$/;

function parseHost(host: string): { hostname: string; port?: string } {
  const trimmed = host.trim().toLowerCase();
  if (!trimmed || MALFORMED_HOST_REGEX.test(trimmed)) {
    return { hostname: "" };
  }

  // Suporte básico a IPv6 entre colchetes caso apareça em dev
  if (trimmed.startsWith("[")) {
    const closingBracket = trimmed.indexOf("]");
    if (closingBracket === -1) {
      return { hostname: "" };
    }
    const hostname = trimmed.slice(0, closingBracket + 1);
    const rest = trimmed.slice(closingBracket + 1);
    if (!rest) {
      return { hostname };
    }
    if (!rest.startsWith(":")) {
      return { hostname: "" };
    }
    const rawPort = rest.slice(1);
    if (!VALID_PORT_REGEX.test(rawPort)) {
      return { hostname: "" };
    }
    return { hostname, port: rawPort };
  }

  const colonIndex = trimmed.indexOf(":");
  if (colonIndex === -1) {
    return { hostname: trimmed };
  }

  const hostname = trimmed.slice(0, colonIndex);
  const rawPort = trimmed.slice(colonIndex + 1);
  if (!hostname || !VALID_PORT_REGEX.test(rawPort)) {
    return { hostname: "" };
  }

  return { hostname, port: rawPort };
}

export function resolveSubdomainRoute(
  input: ResolveSubdomainRouteInput,
): SubdomainRouteResolution {
  const pathname = input.pathname || "/";
  const search = input.search ?? "";

  if (isPassThroughPath(pathname)) {
    return { action: "pass-through" };
  }

  if (pathname === "/s" || pathname.startsWith("/s/")) {
    return { action: "not-found" };
  }

  const rootDomain = (input.rootDomain ?? getRootDomain()).trim().toLowerCase();
  const protocol =
    input.protocol ?? (isLocalRootDomain(rootDomain) ? "http" : "https");
  const { hostname, port } = parseHost(input.host);
  const rootDomainWithPort = port ? `${rootDomain}:${port}` : rootDomain;

  if (!hostname || hostname === rootDomain) {
    return { action: "next", subdomain: "hub" };
  }

  if (hostname === `www.${rootDomain}`) {
    return {
      action: "redirect",
      status: 308,
      destination: `${protocol}://${rootDomainWithPort}${pathname}${search}`,
    };
  }

  const suffix = `.${rootDomain}`;
  if (hostname.endsWith(suffix)) {
    const candidateSubdomain = hostname.slice(0, -suffix.length);
    if (isValidSubdomainKey(candidateSubdomain) && candidateSubdomain !== "hub") {
      const normalizedPath = pathname.startsWith("/")
        ? pathname
        : `/${pathname}`;
      return {
        action: "rewrite",
        subdomain: candidateSubdomain,
        destinationPath: `/s/${candidateSubdomain}${normalizedPath}`,
      };
    }

    return {
      action: "redirect",
      status: 308,
      destination: `${protocol}://${rootDomainWithPort}/`,
    };
  }

  // Fallback seguro em acessos por IP local ou preview URLs que não usam rootDomain
  return { action: "next", subdomain: "hub" };
}
