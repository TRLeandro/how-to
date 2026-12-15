import { validateRecipesCatalog } from "@/core/recipes/validator";
import { alcaPreenchimentoEAtalhosRecipe } from "./alca-preenchimento-e-atalhos";
import { calcularPorcentagemRecipe } from "./calcular-porcentagem";
import { celulasEIntervalosRecipe } from "./celulas-e-intervalos";
import { concatJuntarTextosRecipe } from "./concat-juntar-textos";
import { contSeRecipe } from "./cont-se";
import { formatarMoedaPorcentagemDataRecipe } from "./formatar-moeda-porcentagem-data";
import { maximoMinimoContValoresRecipe } from "./maximo-minimo-cont-valores";
import { mediaRecipe } from "./media";
import { operacoesMatematicasBasicasRecipe } from "./operacoes-matematicas-basicas";
import { procvProcxRecipe } from "./procv-procx";
import { seCondicionalRecipe } from "./se-condicional";
import { somaRecipe } from "./soma";
import { somaseRecipe } from "./somase";
import { travarCelulaCifraoRecipe } from "./travar-celula-cifrao";

export {
  alcaPreenchimentoEAtalhosRecipe,
  calcularPorcentagemRecipe,
  celulasEIntervalosRecipe,
  concatJuntarTextosRecipe,
  contSeRecipe,
  formatarMoedaPorcentagemDataRecipe,
  maximoMinimoContValoresRecipe,
  mediaRecipe,
  operacoesMatematicasBasicasRecipe,
  procvProcxRecipe,
  seCondicionalRecipe,
  somaRecipe,
  somaseRecipe,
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
  seCondicionalRecipe,
  somaseRecipe,
  contSeRecipe,
  procvProcxRecipe,
  concatJuntarTextosRecipe,
]);
