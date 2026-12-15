import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { validateRequestOrigin } from "@/core/chat/origin-guard";
import { buildRecipeHelperSystemPrompt } from "@/core/chat/prompt-builder";
import {
  InMemoryRateLimiter,
  parsePositiveIntEnv,
} from "@/core/chat/rate-limiter";
import { SafeMarkdown } from "@/core/chat/safe-markdown";
import { getServerSubdomainConfig } from "@/core/subdomains/server-registry";
import { somaRecipe } from "@/modules/excel/recipes";

describe("Controles de segurança e renderização do Helper IA (Sprint 3)", () => {
  describe("validateRequestOrigin", () => {
    it("em produção exige HTTPS, porta padrão e allowlist de subdomínios", () => {
      const httpsValid = new Request("https://excel.howto.example/api/chat", {
        method: "POST",
        headers: { Origin: "https://excel.howto.example" },
      });
      expect(validateRequestOrigin(httpsValid, "howto.example").valid).toBe(
        true,
      );

      const httpDowngrade = new Request("http://excel.howto.example/api/chat", {
        method: "POST",
        headers: { Origin: "http://excel.howto.example" },
      });
      expect(validateRequestOrigin(httpDowngrade, "howto.example").valid).toBe(
        false,
      );

      const customPort = new Request("https://excel.howto.example/api/chat", {
        method: "POST",
        headers: { Origin: "https://excel.howto.example:8443" },
      });
      expect(validateRequestOrigin(customPort, "howto.example").valid).toBe(
        false,
      );

      const unknownSubdomain = new Request(
        "https://admin.howto.example/api/chat",
        {
          method: "POST",
          headers: { Origin: "https://admin.howto.example" },
        },
      );
      expect(
        validateRequestOrigin(unknownSubdomain, "howto.example").valid,
      ).toBe(false);
    });

    it("em localhost rejeita portas diferentes e subdomínios não cadastrados", () => {
      const wrongPort = new Request("http://excel.localhost:3000/api/chat", {
        method: "POST",
        headers: {
          Host: "excel.localhost:3000",
          Origin: "http://excel.localhost:8080",
        },
      });
      expect(validateRequestOrigin(wrongPort, "localhost").valid).toBe(false);

      const arbitrarySub = new Request("http://excel.localhost:3000/api/chat", {
        method: "POST",
        headers: {
          Host: "excel.localhost:3000",
          Origin: "http://evil.localhost:3000",
        },
      });
      expect(validateRequestOrigin(arbitrarySub, "localhost").valid).toBe(
        false,
      );
    });
  });

  describe("InMemoryRateLimiter capacity & env parsing", () => {
    it("aplica eviction determinística quando atinge maxTrackedKeys sem vazar memória", () => {
      const limiter = new InMemoryRateLimiter({
        hourlyLimit: 1,
        dailyLimit: 2,
        maxTrackedKeys: 2,
        now: () => 1_700_000_000_000,
      });

      expect(limiter.consume("ip-1").allowed).toBe(true);
      expect(limiter.consume("ip-2").allowed).toBe(true);
      expect(limiter.consume("ip-3").allowed).toBe(true);

      // ip-1 foi removido pelo teto de 2 chaves; ao voltar, inicia novo bucket
      expect(limiter.consume("ip-1").allowed).toBe(true);
    });

    it("parsePositiveIntEnv rejeita sufixos inválidos e valores não positivos", () => {
      expect(parsePositiveIntEnv("20abc", 15)).toBe(15);
      expect(parsePositiveIntEnv("0", 15)).toBe(15);
      expect(parsePositiveIntEnv("-5", 15)).toBe(15);
      expect(parsePositiveIntEnv(" 30 ", 15)).toBe(30);
    });
  });

  describe("buildRecipeHelperSystemPrompt", () => {
    it("inclui sintaxe en-US quando selecionado e trata receita sem syntax", () => {
      const excelConfig = getServerSubdomainConfig("excel");
      const enPrompt = buildRecipeHelperSystemPrompt(
        excelConfig,
        somaRecipe,
        "en-US",
      );
      expect(enPrompt).toContain("en-US");
      expect(enPrompt).toContain(somaRecipe.explanation.syntax.enUS);

      const withoutSyntax = {
        ...somaRecipe,
        explanation: {
          ...somaRecipe.explanation,
          syntax: undefined,
        },
      };
      const noSyntaxPrompt = buildRecipeHelperSystemPrompt(
        excelConfig,
        withoutSyntax,
        "pt-BR",
      );
      expect(noSyntaxPrompt).toContain("receita conceitual");
    });
  });

  describe("SafeMarkdown", () => {
    it("renderiza listas ordenadas, não ordenadas, negrito e texto malicioso sem links clicáveis", () => {
      render(
        <SafeMarkdown
          content={[
            "**Passo 1**: faça assim:",
            "- Use `=SOMA(B2:B5)`\n- Clique em [link](javascript:alert(1))",
            "1. Primeiro item\n2. Segundo item",
          ].join("\n\n")}
        />,
      );

      expect(screen.getByText("Passo 1").tagName).toBe("STRONG");
      expect(screen.getByText("=SOMA(B2:B5)").tagName).toBe("CODE");
      expect(screen.getByText("Primeiro item")).toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
  });
});
