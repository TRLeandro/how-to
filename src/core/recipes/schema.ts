import { z } from "zod";

export const localizedFormulaSchema = z.object({
  ptBR: z.string().min(1),
  enUS: z.string().min(1),
});

const CELL_ADDRESS_REGEX = /^[A-Z]+[1-9][0-9]*$/;
const COLUMN_LABEL_REGEX = /^[A-Z]+$/;
const KEBAB_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const animationStepSchema = z.object({
  id: z.string().min(1),
  captionPtBR: z.string().min(1),
  captionEnUS: z.string().min(1),
  highlightedCells: z.array(
    z.string().regex(CELL_ADDRESS_REGEX, {
      message: "Endereço de célula inválido em highlightedCells (ex.: B2)",
    }),
  ),
  activeTargetCell: z
    .string()
    .regex(CELL_ADDRESS_REGEX, {
      message: "Endereço de célula inválido em activeTargetCell (ex.: B6)",
    })
    .optional(),
  formulaPreview: localizedFormulaSchema.optional(),
  resultPreview: z.string().optional(),
});

export const cellDisplayFormatSchema = z.enum([
  "text",
  "number",
  "currency-brl",
  "percent",
  "date-br",
]);

export const spreadsheetCellSchema = z
  .object({
    address: z.string().regex(CELL_ADDRESS_REGEX, {
      message: "Endereço de célula inválido (ex.: A1, B6)",
    }),
    raw: z.union([z.string(), z.number()]),
    displayFormat: cellDisplayFormatSchema.optional(),
    locked: z.boolean(),
    editable: z.boolean().optional(),
  })
  .refine((cell) => !(cell.locked && cell.editable === true), {
    message: "Uma célula não pode ser locked: true e editable: true ao mesmo tempo",
  });

export const spreadsheetChallengeSchema = z
  .object({
    type: z.literal("spreadsheet"),
    prompt: z.string().min(1),
    columns: z.array(z.string().regex(COLUMN_LABEL_REGEX)).min(1),
    rows: z.number().int().min(1).max(20),
    cells: z.array(spreadsheetCellSchema).min(1),
    targetCell: z.string().regex(CELL_ADDRESS_REGEX),
    expectedValue: z.union([z.string(), z.number()]),
    numericTolerance: z.number().nonnegative().optional(),
    requireFormula: z.boolean(),
    requireAbsoluteReference: z.boolean().optional(),
    acceptedFunctions: z.array(z.string().min(1)).optional(),
    hints: z.array(z.string().min(1)).min(1),
    solution: localizedFormulaSchema,
    mobileQuickTokensPtBR: z.array(z.string().min(1)).min(1),
    mobileQuickTokensEnUS: z.array(z.string().min(1)).min(1),
  })
  .superRefine((challenge, ctx) => {
    const target = challenge.cells.find(
      (cell) => cell.address === challenge.targetCell,
    );

    if (!target) {
      ctx.addIssue({
        code: "custom",
        path: ["targetCell"],
        message: `Célula alvo "${challenge.targetCell}" deve estar presente em cells`,
      });
      return;
    }

    if (target.locked || target.editable !== true) {
      ctx.addIssue({
        code: "custom",
        path: ["targetCell"],
        message: `Célula alvo "${challenge.targetCell}" deve ter editable: true e locked: false`,
      });
    }
  });

export const playgroundConfigSchema = z.discriminatedUnion("type", [
  spreadsheetChallengeSchema,
  z.object({
    type: z.literal("document-sim"),
    specVersion: z.literal(1),
  }),
  z.object({
    type: z.literal("ds-visualizer"),
    specVersion: z.literal(1),
  }),
  z.object({
    type: z.literal("sql-sandbox"),
    specVersion: z.literal(1),
  }),
]);

export const commonErrorItemSchema = z.object({
  code: z.string().min(1),
  cause: z.string().min(1),
  fix: z.string().min(1),
});

export const recipeLevelSchema = z.enum([
  "PRIMEIROS_PASSOS",
  "BASICO",
  "INTERMEDIARIO",
  "AVANCADO",
]);

export const recipeSubdomainSchema = z.enum(["excel", "word", "data"]);

export const recipeSchema = z
  .object({
    slug: z.string().regex(KEBAB_SLUG_REGEX, {
      message: "Slug deve estar em kebab-case minúsculo (ex.: soma, procv-simples)",
    }),
    subdomain: recipeSubdomainSchema,
    title: z.string().min(1),
    shortDescription: z.string().min(1),
    categoryId: z.string().min(1),
    level: recipeLevelSchema,
    formulaName: localizedFormulaSchema.optional(),
    searchAliases: z.array(z.string().min(1)).min(1),
    explanation: z.object({
      whenToUse: z.string().min(1),
      syntax: localizedFormulaSchema.optional(),
      keyTakeaways: z.array(z.string().min(1)).min(1),
    }),
    animation: z.object({
      cellsSnapshot: z.array(spreadsheetCellSchema).min(1),
      columns: z.array(z.string().regex(COLUMN_LABEL_REGEX)).min(1),
      rows: z.number().int().min(1).max(20),
      steps: z.array(animationStepSchema).min(2),
    }),
    playground: playgroundConfigSchema,
    commonErrors: z.array(commonErrorItemSchema),
    suggestedQuestions: z.array(z.string().min(1)).min(2).max(4),
  })
  .superRefine((recipe, ctx) => {
    if (recipe.subdomain === "excel" && recipe.commonErrors.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["commonErrors"],
        message:
          "Receitas do How to Excel devem conter pelo menos 2 itens em commonErrors (RN-06)",
      });
    }
  });

export type LocalizedFormula = z.infer<typeof localizedFormulaSchema>;
export type AnimationStep = z.infer<typeof animationStepSchema>;
export type CellDisplayFormat = z.infer<typeof cellDisplayFormatSchema>;
export type SpreadsheetCell = z.infer<typeof spreadsheetCellSchema>;
export type SpreadsheetChallenge = z.infer<typeof spreadsheetChallengeSchema>;
export type PlaygroundConfig = z.infer<typeof playgroundConfigSchema>;
export type CommonErrorItem = z.infer<typeof commonErrorItemSchema>;
export type RecipeLevel = z.infer<typeof recipeLevelSchema>;
export type RecipeSubdomain = z.infer<typeof recipeSubdomainSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
