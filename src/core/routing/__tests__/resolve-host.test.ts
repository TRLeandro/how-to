import { describe, expect, it } from "vitest";
import { resolveSubdomainRoute } from "@/core/routing/resolve-host";

describe("resolveSubdomainRoute", () => {
  describe("pass-through de rotas internas e arquivos estáticos", () => {
    it.each([
      "/api/health",
      "/api/chat",
      "/_next/static/chunk.js",
      "/favicon.ico",
      "/robots.txt",
      "/sitemap.xml",
      "/icons/planilha.svg",
    ])("retorna pass-through para %s", (pathname) => {
      const result = resolveSubdomainRoute({
        host: "excel.howto.com.br",
        pathname,
        search: "",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({ action: "pass-through" });
    });
  });

  describe("bloqueio de acesso direto à rota técnica /s/*", () => {
    it.each(["/s", "/s/excel", "/s/excel/receitas/soma", "/s/word"])(
      "retorna not-found para acesso direto a %s no domínio raiz",
      (pathname) => {
        const result = resolveSubdomainRoute({
          host: "howto.com.br",
          pathname,
          search: "",
          protocol: "https",
          rootDomain: "howto.com.br",
        });

        expect(result).toEqual({ action: "not-found" });
      },
    );

    it("retorna not-found para /s/excel em localhost:3000", () => {
      const result = resolveSubdomainRoute({
        host: "localhost:3000",
        pathname: "/s/excel",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({ action: "not-found" });
    });
  });

  describe("resolução do Hub (domínio raiz)", () => {
    it("retorna next para localhost:3000", () => {
      const result = resolveSubdomainRoute({
        host: "localhost:3000",
        pathname: "/",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({ action: "next", subdomain: "hub" });
    });

    it("retorna next para howto.com.br", () => {
      const result = resolveSubdomainRoute({
        host: "howto.com.br",
        pathname: "/sobre",
        search: "",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({ action: "next", subdomain: "hub" });
    });
  });

  describe("redirecionamento canônico de www.", () => {
    it("redireciona www.howto.com.br para https://howto.com.br preservando pathname e search", () => {
      const result = resolveSubdomainRoute({
        host: "www.howto.com.br",
        pathname: "/receitas",
        search: "?q=soma",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({
        action: "redirect",
        status: 308,
        destination: "https://howto.com.br/receitas?q=soma",
      });
    });

    it("redireciona www.localhost:3000 para http://localhost:3000 preservando pathname e search", () => {
      const result = resolveSubdomainRoute({
        host: "www.localhost:3000",
        pathname: "/catalogo",
        search: "?nivel=basico",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({
        action: "redirect",
        status: 308,
        destination: "http://localhost:3000/catalogo?nivel=basico",
      });
    });
  });

  describe("rewrite para subdomínios conhecidos", () => {
    it("faz rewrite de excel.localhost:3000 para /s/excel/...", () => {
      const result = resolveSubdomainRoute({
        host: "excel.localhost:3000",
        pathname: "/receitas/soma",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({
        action: "rewrite",
        subdomain: "excel",
        destinationPath: "/s/excel/receitas/soma",
      });
    });

    it("resolve subdomínio de forma case-insensitive (EXCEL.localhost:3000)", () => {
      const result = resolveSubdomainRoute({
        host: "EXCEL.localhost:3000",
        pathname: "/",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({
        action: "rewrite",
        subdomain: "excel",
        destinationPath: "/s/excel/",
      });
    });

    it("faz rewrite de word.howto.com.br/algo para /s/word/algo", () => {
      const result = resolveSubdomainRoute({
        host: "word.howto.com.br",
        pathname: "/algo",
        search: "",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({
        action: "rewrite",
        subdomain: "word",
        destinationPath: "/s/word/algo",
      });
    });

    it("faz rewrite de data.howto.com.br para /s/data/", () => {
      const result = resolveSubdomainRoute({
        host: "data.howto.com.br",
        pathname: "/",
        search: "",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({
        action: "rewrite",
        subdomain: "data",
        destinationPath: "/s/data/",
      });
    });
  });

  describe("subdomínio desconhecido (RN-01)", () => {
    it("redireciona foo.localhost:3000 para http://localhost:3000/", () => {
      const result = resolveSubdomainRoute({
        host: "foo.localhost:3000",
        pathname: "/",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({
        action: "redirect",
        status: 308,
        destination: "http://localhost:3000/",
      });
    });

    it("redireciona desconhecido.howto.com.br/abc para https://howto.com.br/", () => {
      const result = resolveSubdomainRoute({
        host: "desconhecido.howto.com.br",
        pathname: "/abc",
        search: "?x=1",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({
        action: "redirect",
        status: 308,
        destination: "https://howto.com.br/",
      });
    });

    it("redireciona hub.howto.com.br para a raiz canônica https://howto.com.br/", () => {
      const result = resolveSubdomainRoute({
        host: "hub.howto.com.br",
        pathname: "/",
        search: "",
        protocol: "https",
        rootDomain: "howto.com.br",
      });

      expect(result).toEqual({
        action: "redirect",
        status: 308,
        destination: "https://howto.com.br/",
      });
    });
  });

  describe("proteção contra Open Redirect e fallback por IP", () => {
    it.each([
      { host: "foo.localhost:3000@evil.com", rootDomain: "localhost", protocol: "http" as const },
      { host: "www.howto.com.br:443@evil.com", rootDomain: "howto.com.br", protocol: "https" as const },
    ])("ignora host malformado com '@' (%s) sem redirecionar para domínio externo", ({ host, rootDomain, protocol }) => {
      const result = resolveSubdomainRoute({
        host,
        pathname: "/",
        search: "",
        protocol,
        rootDomain,
      });

      expect(result).toEqual({ action: "next", subdomain: "hub" });
      expect(JSON.stringify(result)).not.toContain("evil.com");
    });

    it("faz fallback seguro para hub em acesso por IP local (127.0.0.1:3000)", () => {
      const result = resolveSubdomainRoute({
        host: "127.0.0.1:3000",
        pathname: "/",
        search: "",
        protocol: "http",
        rootDomain: "localhost",
      });

      expect(result).toEqual({ action: "next", subdomain: "hub" });
    });
  });
});
