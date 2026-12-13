import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildSubdomainUrl } from "@/core/routing/urls";
import { PUBLIC_SUBDOMAINS } from "@/core/subdomains/public-registry";
import { ThemeProvider } from "@/core/theme/theme-provider";
import { ComingSoonView } from "@/core/ui/coming-soon-view";
import { ThemeToggle } from "@/core/ui/theme-toggle";

describe("ComingSoonView", () => {
  it("renderiza título, tópicos previstos e links para Hub e Excel no módulo word", () => {
    render(<ComingSoonView config={PUBLIC_SUBDOMAINS.word} />);

    expect(
      screen.getByRole("heading", { name: "How to Word" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Em breve — em preparação/i)).toBeInTheDocument();
    expect(screen.getByText(/Informática do dia a dia/i)).toBeInTheDocument();

    for (const topic of PUBLIC_SUBDOMAINS.word.previewTopics ?? []) {
      expect(
        screen.getByRole("heading", { name: topic.title }),
      ).toBeInTheDocument();
    }

    expect(
      screen.getByRole("link", { name: /Voltar ao Hub How To/i }),
    ).toHaveAttribute("href", buildSubdomainUrl("hub", "/"));
    expect(
      screen.getByRole("link", { name: /Praticar no How to Excel/i }),
    ).toHaveAttribute("href", buildSubdomainUrl("excel", "/"));
  });

  it("renderiza título, perfil técnico, tópicos previstos e links no módulo data", () => {
    render(<ComingSoonView config={PUBLIC_SUBDOMAINS.data} />);

    expect(
      screen.getByRole("heading", { name: "How to Data" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Público técnico \(TI e dados\)/i),
    ).toBeInTheDocument();

    for (const topic of PUBLIC_SUBDOMAINS.data.previewTopics ?? []) {
      expect(
        screen.getByRole("heading", { name: topic.title }),
      ).toBeInTheDocument();
    }

    expect(
      screen.getByRole("link", { name: /Voltar ao Hub How To/i }),
    ).toHaveAttribute("href", buildSubdomainUrl("hub", "/"));
    expect(
      screen.getByRole("link", { name: /Praticar no How to Excel/i }),
    ).toHaveAttribute("href", buildSubdomainUrl("excel", "/"));
  });
});

describe("ThemeToggle com ThemeProvider", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
  });

  it("alterna entre tema claro e escuro atualizando data-theme, aria-label e aria-pressed", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const toggle = screen.getByRole("button", {
      name: "Alternar para tema escuro",
    });

    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    await user.click(toggle);

    expect(
      screen.getByRole("button", { name: "Alternar para tema claro" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    await user.click(
      screen.getByRole("button", { name: "Alternar para tema claro" }),
    );

    expect(
      screen.getByRole("button", { name: "Alternar para tema escuro" }),
    ).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });
});
