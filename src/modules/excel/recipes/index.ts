import { validateRecipesCatalog } from "@/core/recipes/validator";
import { alcaPreenchimentoEAtalhosRecipe } from "./alca-preenchimento-e-atalhos";
import { calcularPorcentagemRecipe } from "./calcular-porcentagem";
import { celulasEIntervalosRecipe } from "./celulas-e-intervalos";
import { formatarMoedaPorcentagemDataRecipe } from "./formatar-moeda-porcentagem-data";
import { maximoMinimoContValoresRecipe } from "./maximo-minimo-cont-valores";
import { mediaRecipe } from "./media";
import { operacoesMatematicasBasicasRecipe } from "./operacoes-matematicas-basicas";
import { somaRecipe } from "./soma";
import { travarCelulaCifraoRecipe } from "./travar-celula-cifrao";

export {
  alcaPreenchimentoEAtalhosRecipe,
  calcularPorcentagemRecipe,
  celulasEIntervalosRecipe,
  formatarMoedaPorcentagemDataRecipe,
  maximoMinimoContValoresRecipe,
  mediaRecipe,
  operacoesMatematicasBasicasRecipe,
  somaRecipe,
  travarCelulaCifraoRecipe,
};

export const EXCEL_RECIPES = validateRecipesCatalog([
  celulasEIntervalosRecipe,
  formatarMoedaPorcentagemDataRecipe,
  travarCelulaCifraoRecipe,
  alcaPreenchimentoEAtalhosRecipe,
  operacoesMatematicasBasicasRecipe,
  calcularPorcentagemRecipe,
  somaRecipe,
  mediaRecipe,
  maximoMinimoContValoresRecipe,
]);
