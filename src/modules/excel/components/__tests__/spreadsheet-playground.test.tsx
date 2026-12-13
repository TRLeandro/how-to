import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  readLocalUserState,
  toggleRecipeFavorite,
} from "@/core/storage/user-state";
import { SpreadsheetPlayground } from "@/modules/excel/components/spreadsheet-playground";
import { somaRecipe } from "@/modules/excel/recipes";

function getSomaChallenge() {
  if (somaRecipe.playground.type !== "spreadsheet") {
    throw new Error("Esperado playground spreadsheet");
  }
  return somaRecipe.playground;
}

describe("SpreadsheetPlayground (HT-06)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("avalia fórmula correta, mostra feedback COMPLETED e registra receita como praticada", async () => {
    const user = userEvent.setup();
    render(
      <SpreadsheetPlayground
        recipeKey="excel:soma"
        challenge={getSomaChallenge()}
        locale="pt-BR"
      />,
    );

    const input = screen.getByLabelText("Barra de fórmulas");
    await user.type(input, "=SOMA(B2:B5)");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByRole("status")).toHaveTextContent(/Desafio concluído/i);
    expect(screen.getByText("R$ 1.000,00")).toBeInTheDocument();
    expect(readLocalUserState().completedRecipes).toContain("excel:soma");
  });

  it("detecta hardcoding (RN-11) e exibe diagnóstico pedagógico de erros (RN-12)", async () => {
    const user = userEvent.setup();
    render(
      <SpreadsheetPlayground
        recipeKey="excel:soma"
        challenge={getSomaChallenge()}
        locale="pt-BR"
      />,
    );

    const input = screen.getByLabelText("Barra de fórmulas");
    await user.type(input, "1000");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      /Use uma fórmula em vez de digitar o resultado/i,
    );

    await user.clear(input);
    await user.type(input, "=SOMAA(B2:B5)");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));

    expect(screen.getByRole("status")).toHaveTextContent("#NOME?");
  });

  it("bloqueia edição em célula protegida (RN-10) e insere token ao toque", async () => {
    const user = userEvent.setup();
    render(
      <SpreadsheetPlayground
        recipeKey="excel:soma"
        challenge={getSomaChallenge()}
        locale="pt-BR"
      />,
    );

    await user.click(
      screen.getByRole("button", { name: /Célula B2 protegida/i }),
    );
    expect(
      screen.getByText(/Célula B2 protegida\. Use a célula B6/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "=" }));
    await user.click(screen.getByRole("button", { name: "SOMA(" }));
    expect(screen.getByLabelText("Barra de fórmulas")).toHaveValue("=SOMA(");
  });

  it("reinicia a planilha (RN-13) sem apagar favoritos ou progresso salvo", async () => {
    const user = userEvent.setup();
    toggleRecipeFavorite("excel:soma");

    render(
      <SpreadsheetPlayground
        recipeKey="excel:soma"
        challenge={getSomaChallenge()}
        locale="pt-BR"
      />,
    );

    const input = screen.getByLabelText("Barra de fórmulas");
    await user.type(input, "=SOMA(B2:B5)");
    await user.click(screen.getByRole("button", { name: "Aplicar" }));
    expect(readLocalUserState().completedRecipes).toContain("excel:soma");

    await user.click(
      screen.getByRole("button", { name: /Reiniciar planilha/i }),
    );

    expect(screen.getByLabelText("Barra de fórmulas")).toHaveValue("");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(readLocalUserState().favorites).toContain("excel:soma");
    expect(readLocalUserState().completedRecipes).toContain("excel:soma");
  });
});
