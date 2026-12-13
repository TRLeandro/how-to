import { describe, expect, it } from "vitest";
import { buildSubdomainUrl } from "@/core/routing/urls";

describe("buildSubdomainUrl", () => {
  it("gera URL do hub em localhost com porta padrão 3000", () => {
    expect(buildSubdomainUrl("hub", "/", { rootDomain: "localhost" })).toBe(
      "http://localhost:3000/",
    );
  });

  it("gera URL do subdomínio excel em localhost com path de receita", () => {
    expect(
      buildSubdomainUrl("excel", "/receitas/soma", { rootDomain: "localhost" }),
    ).toBe("http://excel.localhost:3000/receitas/soma");
  });

  it("gera URLs com https para word e data em howto.com.br", () => {
    expect(
      buildSubdomainUrl("word", "/", {
        rootDomain: "howto.com.br",
        protocol: "https",
      }),
    ).toBe("https://word.howto.com.br/");

    expect(
      buildSubdomainUrl("data", "/", {
        rootDomain: "howto.com.br",
        protocol: "https",
      }),
    ).toBe("https://data.howto.com.br/");
  });

  it("normaliza path sem barra inicial", () => {
    expect(
      buildSubdomainUrl("excel", "receitas/soma", { rootDomain: "localhost" }),
    ).toBe("http://excel.localhost:3000/receitas/soma");
  });

  it("usa '/' como path padrão quando não informado e respeita porta customizada", () => {
    expect(
      buildSubdomainUrl("excel", undefined, {
        rootDomain: "localhost",
        port: "4000",
        protocol: "http",
      }),
    ).toBe("http://excel.localhost:4000/");
  });
});
