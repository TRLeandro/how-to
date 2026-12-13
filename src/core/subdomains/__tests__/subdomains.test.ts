import { describe, expect, it } from "vitest";
import {
  PUBLIC_SUBDOMAINS,
  getPublicSubdomainConfig,
  isValidSubdomainKey,
} from "@/core/subdomains/public-registry";
import { getServerSubdomainConfig } from "@/core/subdomains/server-registry";

describe("registro de subdomínios", () => {
  it("contém os 4 subdomínios com status e accentToken esperados", () => {
    const expected = [
      { key: "hub", status: "ATIVO", accentToken: "neutral" },
      { key: "excel", status: "ATIVO", accentToken: "emerald" },
      { key: "word", status: "EM_BREVE", accentToken: "royal" },
      { key: "data", status: "EM_BREVE", accentToken: "indigo" },
    ] as const;

    expect(Object.keys(PUBLIC_SUBDOMAINS)).toHaveLength(4);

    for (const item of expected) {
      const fromMap = PUBLIC_SUBDOMAINS[item.key];
      const fromGetter = getPublicSubdomainConfig(item.key);

      expect(fromMap).toBeDefined();
      expect(fromGetter).toEqual(fromMap);
      expect(fromGetter.key).toBe(item.key);
      expect(fromGetter.status).toBe(item.status);
      expect(fromGetter.accentToken).toBe(item.accentToken);
    }
  });

  it("valida chaves de subdomínio corretamente com isValidSubdomainKey", () => {
    expect(isValidSubdomainKey("hub")).toBe(true);
    expect(isValidSubdomainKey("excel")).toBe(true);
    expect(isValidSubdomainKey("word")).toBe(true);
    expect(isValidSubdomainKey("data")).toBe(true);

    expect(isValidSubdomainKey("desconhecido")).toBe(false);
    expect(isValidSubdomainKey("")).toBe(false);
    expect(isValidSubdomainKey("www")).toBe(false);
  });

  it("nunca expõe helperSystemPrompt no registro público", () => {
    const keys = ["hub", "excel", "word", "data"] as const;

    for (const key of keys) {
      const publicConfig = getPublicSubdomainConfig(key);
      expect("helperSystemPrompt" in PUBLIC_SUBDOMAINS[key]).toBe(false);
      expect("helperSystemPrompt" in publicConfig).toBe(false);
      expect(Object.keys(publicConfig)).not.toContain("helperSystemPrompt");
    }

    expect(JSON.stringify(PUBLIC_SUBDOMAINS)).not.toContain(
      "helperSystemPrompt",
    );
  });

  it("fornece helperSystemPrompt server-only distinto e adequado para excel (acolhedor) e data (técnico)", () => {
    const excelServer = getServerSubdomainConfig("excel");
    const dataServer = getServerSubdomainConfig("data");

    expect(typeof excelServer.helperSystemPrompt).toBe("string");
    expect(excelServer.helperSystemPrompt.trim().length).toBeGreaterThan(20);
    expect(excelServer.audienceProfile).toBe("iniciante-basico");
    expect(excelServer.helperSystemPrompt).toMatch(
      /excel|planilha|iniciante|acolhedor|paciente|simples/i,
    );

    expect(typeof dataServer.helperSystemPrompt).toBe("string");
    expect(dataServer.helperSystemPrompt.trim().length).toBeGreaterThan(20);
    expect(dataServer.audienceProfile).toBe("tecnico-ti");
    expect(dataServer.helperSystemPrompt).toMatch(
      /t[eé]cnico|dados|sql|estrutura|rigor|precis/i,
    );

    expect(excelServer.helperSystemPrompt).not.toBe(
      dataServer.helperSystemPrompt,
    );
  });
});
