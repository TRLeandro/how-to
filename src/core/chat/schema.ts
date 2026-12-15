import { z } from "zod";

export const CHAT_MAX_MESSAGE_LENGTH = 600;
export const CHAT_MAX_HISTORY_MESSAGES = 10;

export const chatRoleSchema = z.enum(["user", "assistant"]);

export const chatMessageSchema = z
  .object({
    role: chatRoleSchema,
    content: z
      .string()
      .trim()
      .min(1, { message: "A mensagem não pode estar vazia." })
      .max(CHAT_MAX_MESSAGE_LENGTH, {
        message: `A mensagem deve ter no máximo ${CHAT_MAX_MESSAGE_LENGTH} caracteres.`,
      }),
  })
  .strict();

export const chatRequestSchema = z
  .object({
    subdomain: z.enum(["excel", "word", "data"]),
    recipeSlug: z
      .string()
      .trim()
      .min(1, { message: "O identificador da receita é obrigatório." })
      .max(100, {
        message: "O identificador da receita deve ter no máximo 100 caracteres.",
      })
      .regex(/^[a-z0-9-]+$/, {
        message:
          "O identificador da receita deve conter apenas letras minúsculas, números e hífens.",
      }),
    formulaLocale: z.enum(["pt-BR", "en-US"]),
    messages: z
      .array(chatMessageSchema)
      .min(1, { message: "Envie pelo menos uma mensagem." })
      .max(CHAT_MAX_HISTORY_MESSAGES, {
        message: `O histórico pode conter no máximo ${CHAT_MAX_HISTORY_MESSAGES} mensagens.`,
      })
      .refine((msgs) => msgs[msgs.length - 1]?.role === "user", {
        message: "A última mensagem da conversa deve ser do usuário.",
      }),
  })
  .strict();

export const chatResponseSchema = z.object({
  reply: z.string(),
  remainingHourly: z.number().int().nonnegative(),
  remainingDaily: z.number().int().nonnegative(),
});

export type ChatRole = z.infer<typeof chatRoleSchema>;
export type ChatMessageDTO = z.infer<typeof chatMessageSchema>;
export type ChatRequestDTO = z.infer<typeof chatRequestSchema>;
export type ChatResponseDTO = z.infer<typeof chatResponseSchema>;

export interface ProblemFieldError {
  field: string;
  message: string;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance?: string;
  retryAfterSeconds?: number;
  errors?: ProblemFieldError[];
}
