import "server-only";

import { getRootDomain } from "@/core/routing/config";

export interface OriginValidationResult {
  valid: boolean;
  reason?: string;
}

const KNOWN_SUBDOMAIN_PREFIXES = ["excel", "word", "data"] as const;

function isLocalRootDomain(normalizedRoot: string): boolean {
  return normalizedRoot === "localhost" || normalizedRoot === "127.0.0.1";
}

function isAllowedHostname(hostname: string, rootDomain: string): boolean {
  const normalizedHost = hostname.trim().toLowerCase();
  const normalizedRoot = rootDomain.trim().toLowerCase();

  if (!normalizedHost || !normalizedRoot) {
    return false;
  }

  if (isLocalRootDomain(normalizedRoot)) {
    if (normalizedHost === "localhost" || normalizedHost === "127.0.0.1") {
      return true;
    }
    return KNOWN_SUBDOMAIN_PREFIXES.some(
      (sub) => normalizedHost === `${sub}.localhost`,
    );
  }

  if (normalizedHost === normalizedRoot) {
    return true;
  }

  return KNOWN_SUBDOMAIN_PREFIXES.some(
    (sub) => normalizedHost === `${sub}.${normalizedRoot}`,
  );
}

function extractRequestHostPort(request: Request): string {
  const rawHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ??
    request.headers.get("host")?.trim() ??
    "";
  const colonIdx = rawHost.lastIndexOf(":");
  if (colonIdx <= 0) {
    return "";
  }
  const port = rawHost.slice(colonIdx + 1);
  return /^\d{1,5}$/.test(port) ? port : "";
}

function validateOriginUrl(
  rawUrl: string,
  rootDomain: string,
  expectedDevPort: string,
): OriginValidationResult {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, reason: "Cabeçalho de origem malformado." };
  }

  const normalizedRoot = rootDomain.trim().toLowerCase();
  const isLocal = isLocalRootDomain(normalizedRoot);

  if (isLocal) {
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, reason: "Protocolo de origem não permitido." };
    }
    if (expectedDevPort && parsed.port && parsed.port !== expectedDevPort) {
      return { valid: false, reason: "Porta de origem incompatível." };
    }
  } else {
    if (parsed.protocol !== "https:") {
      return { valid: false, reason: "Origem em produção exige HTTPS." };
    }
    if (parsed.port !== "") {
      return { valid: false, reason: "Porta de origem não permitida." };
    }
  }

  if (!isAllowedHostname(parsed.hostname, rootDomain)) {
    return { valid: false, reason: "Origem incompatível com o domínio." };
  }

  return { valid: true };
}

export function validateRequestOrigin(
  request: Request,
  rootDomain = getRootDomain(),
): OriginValidationResult {
  const expectedDevPort = extractRequestHostPort(request);

  const originHeader = request.headers.get("origin")?.trim();
  if (originHeader) {
    return validateOriginUrl(originHeader, rootDomain, expectedDevPort);
  }

  const refererHeader = request.headers.get("referer")?.trim();
  if (refererHeader) {
    return validateOriginUrl(refererHeader, rootDomain, expectedDevPort);
  }

  return { valid: true };
}
