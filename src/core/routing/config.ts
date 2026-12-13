export const DEFAULT_ROOT_DOMAIN = "localhost";
export const DEFAULT_DEV_PORT = "3000";

export function getRootDomain(): string {
  const raw = process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim().toLowerCase();
  if (!raw) {
    return DEFAULT_ROOT_DOMAIN;
  }

  // Remove porta caso tenha sido informada acidentalmente na variável de ambiente
  return raw.split(":")[0] || DEFAULT_ROOT_DOMAIN;
}

export function getDevPort(): string {
  const raw = process.env.PORT?.trim();
  return raw && /^[0-9]+$/.test(raw) ? raw : DEFAULT_DEV_PORT;
}

export function isLocalRootDomain(rootDomain: string): boolean {
  const normalized = rootDomain.trim().toLowerCase();
  return normalized === "localhost" || normalized.endsWith(".localhost");
}
