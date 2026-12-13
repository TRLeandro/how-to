import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readLocalUserState } from "@/core/storage/user-state";
import { RecipeView } from "@/modules/excel/components/recipe-view";
import { somaRecipe } from "@/modules/excel/recipes";

describe("RecipeView (piloto SOMA)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it("renderiza os 3 blocos principais e erros comuns da receita SOMA", () => {
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    expect(
      screen.getByRole("heading", { name: somaRecipe.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Quando usar e o que lembrar/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Animação passo a passo nas células/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Mini-planilha do desafio/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Erros comuns e como corrigir/i }),
    ).toBeInTheDocument();

    expect(screen.getAllByText("=SOMA(B2:B5)").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("#NOME?")).toBeInTheDocument();
  });

  it("alterna entre PT-BR e EN atualizando sintaxe, tokens e LocalUserState (RN-07)", async () => {
    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    const ptButton = screen.getByRole("button", { name: "PT-BR" });
    const enButton = screen.getByRole("button", { name: "EN" });

    expect(ptButton).toHaveAttribute("aria-pressed", "true");
    expect(enButton).toHaveAttribute("aria-pressed", "false");

    await user.click(enButton);

    expect(enButton).toHaveAttribute("aria-pressed", "true");
    expect(ptButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getAllByText("=SUM(B2:B5)").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("SUM(")).toBeInTheDocument();
    expect(readLocalUserState().formulaLocale).toBe("en-US");
  });

  it("navega pelos passos da animação e revela dica e gabarito sob demanda", async () => {
    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    expect(screen.getByText("Passo 1 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Próximo/i }));
    expect(screen.getByText("Passo 2 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Reiniciar$/i }));
    expect(screen.getByText("Passo 1 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ver dica/i }));
    expect(screen.getByText(/Dica 1:/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ver gabarito/i }));
    expect(screen.getByText(/Fórmula esperada/i)).toBeInTheDocument();
  });

  it("permite avançar, voltar com Anterior e navegar pelas etapas por teclado", async () => {
    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    const prevButton = screen.getByRole("button", { name: /Anterior/i });
    const nextButton = screen.getByRole("button", { name: /Próximo/i });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    await user.click(nextButton);
    expect(screen.getByText("Passo 2 de 4")).toBeInTheDocument();
    expect(prevButton).toBeEnabled();

    await user.click(prevButton);
    expect(screen.getByText("Passo 1 de 4")).toBeInTheDocument();
    expect(prevButton).toBeDisabled();

    const step4Button = screen.getByRole("button", {
      name: "Ir para o passo 4",
    });
    step4Button.focus();
    await user.keyboard("{Enter}");

    expect(screen.getByText("Passo 4 de 4")).toBeInTheDocument();
    expect(step4Button).toHaveAttribute("aria-current", "step");
    expect(nextButton).toBeDisabled();
  });

  it("revela dicas progressivamente e permite ocultar dicas e gabarito", async () => {
    const user = userEvent.setup();
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    await user.click(screen.getByRole("button", { name: /Ver dica/i }));
    expect(screen.getByText(/Dica 1:/i)).toBeInTheDocument();
    expect(screen.queryByText(/Dica 2:/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Próxima dica/i }));
    expect(screen.getByText(/Dica 2:/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ocultar dicas/i }));
    expect(screen.queryByText(/Dica 1:/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ver gabarito/i }));
    expect(screen.getByText(/Fórmula esperada/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Ocultar gabarito/i }));
    expect(screen.queryByText(/Fórmula esperada/i)).not.toBeInTheDocument();
  });

  it("reproduz automaticamente os passos com Reproduzir, pausa com Pausar e para no último passo", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({
      advanceTimers: (ms) => vi.advanceTimersByTime(ms),
    });
    render(<RecipeView recipe={somaRecipe} categoryLabel="Fórmulas Básicas" />);

    expect(screen.getByText("Passo 1 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reproduzir/i }));
    expect(screen.getByRole("button", { name: /Pausar/i })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getByText("Passo 2 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Pausar/i }));
    expect(
      screen.getByRole("button", { name: /Reproduzir/i }),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3600);
    });
    expect(screen.getByText("Passo 2 de 4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Reproduzir/i }));

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getByText("Passo 3 de 4")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getByText("Passo 4 de 4")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getByText("Passo 4 de 4")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Reproduzir/i }),
    ).toBeInTheDocument();
  });
});
