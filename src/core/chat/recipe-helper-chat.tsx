"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import {
  AlertCircle,
  Clock,
  HelpCircle,
  Info,
  MessageSquare,
  RotateCw,
  SendHorizontal,
  X,
} from "lucide-react";
import type { Recipe } from "@/core/recipes/schema";
import type { FormulaLocale } from "@/core/storage/user-state";
import { SafeMarkdown } from "./safe-markdown";
import {
  CHAT_MAX_HISTORY_MESSAGES,
  CHAT_MAX_MESSAGE_LENGTH,
  chatResponseSchema,
  type ChatMessageDTO,
  type ProblemDetails,
} from "./schema";

interface RecipeHelperChatProps {
  recipe: Recipe;
  locale: FormulaLocale;
}

type ChatErrorState =
  | { kind: "validation"; message: string }
  | { kind: "not-found"; message: string }
  | { kind: "rate-limit"; message: string }
  | { kind: "unavailable"; message: string };

interface QuotaInfo {
  remainingHourly: number;
  remainingDaily: number;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function formatWaitDurationPtBR(seconds: number): string {
  const safeSeconds = Math.max(1, Math.ceil(seconds));
  if (safeSeconds < 60) {
    return `${safeSeconds} ${safeSeconds === 1 ? "segundo" : "segundos"}`;
  }
  const minutes = Math.ceil(safeSeconds / 60);
  return `${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
}

export function RecipeHelperChat({ recipe, locale }: RecipeHelperChatProps) {
  const headingId = useId();
  const drawerTitleId = useId();
  const inputId = useId();
  const inputErrorId = useId();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [errorState, setErrorState] = useState<ChatErrorState | null>(null);
  const [inputValidationError, setInputValidationError] = useState<
    string | null
  >(null);
  const [isRateLimited, setIsRateLimited] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const rateLimitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const isSubmittingRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
      if (rateLimitTimerRef.current) {
        clearTimeout(rateLimitTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const endEl = endOfMessagesRef.current;
    if (!endEl || typeof endEl.scrollIntoView !== "function") {
      return;
    }
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endEl.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [isOpen, messages.length, isLoading]);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
    const trigger = lastTriggerRef.current;
    if (trigger && trigger.isConnected) {
      queueMicrotask(() => {
        trigger.focus();
      });
    }
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (textareaRef.current) {
      textareaRef.current.focus();
    } else {
      closeButtonRef.current?.focus();
    }

    const handleDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          return;
        }

        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        const activeElement = document.activeElement;

        if (!dialogRef.current.contains(activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }

        if (event.shiftKey && activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleDocumentKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [isOpen, closeDrawer]);

  const scheduleRateLimitUnlock = useCallback((retryAfterSeconds: number) => {
    if (!isMountedRef.current) {
      return;
    }
    if (rateLimitTimerRef.current) {
      clearTimeout(rateLimitTimerRef.current);
    }
    setIsRateLimited(true);
    const delayMs = Math.max(1, retryAfterSeconds) * 1000;
    rateLimitTimerRef.current = setTimeout(() => {
      if (!isMountedRef.current) {
        return;
      }
      setIsRateLimited(false);
      rateLimitTimerRef.current = null;
    }, delayMs);
  }, []);

  const submitConversation = useCallback(
    async (
      nextMessages: ChatMessageDTO[],
      rollbackOnRecoverableError?: {
        previousMessages: ChatMessageDTO[];
        draftText: string;
      },
    ) => {
      if (isSubmittingRef.current) {
        return;
      }
      isSubmittingRef.current = true;
      setIsLoading(true);
      setErrorState(null);
      setInputValidationError(null);

      const historyWindow = nextMessages.slice(-CHAT_MAX_HISTORY_MESSAGES);
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: controller.signal,
          body: JSON.stringify({
            subdomain: recipe.subdomain,
            recipeSlug: recipe.slug,
            formulaLocale: locale,
            messages: historyWindow,
          }),
        });

        if (response.ok) {
          const rawJson: unknown = await response.json();
          const parsed = chatResponseSchema.safeParse(rawJson);
          if (!parsed.success) {
            setErrorState({
              kind: "unavailable",
              message:
                "Recebemos uma resposta inesperada do Helper IA. Tente novamente em instantes.",
            });
            return;
          }

          setMessages([
            ...nextMessages,
            { role: "assistant", content: parsed.data.reply },
          ]);
          setQuota({
            remainingHourly: parsed.data.remainingHourly,
            remainingDaily: parsed.data.remainingDaily,
          });
          return;
        }

        let problem: Partial<ProblemDetails> | null = null;
        try {
          problem = (await response.json()) as Partial<ProblemDetails>;
        } catch {
          problem = null;
        }

        if (response.status === 400) {
          if (rollbackOnRecoverableError) {
            setMessages(rollbackOnRecoverableError.previousMessages);
            setDraft(rollbackOnRecoverableError.draftText);
          }
          const fieldMsg = problem?.errors?.[0]?.message;
          setErrorState({
            kind: "validation",
            message:
              fieldMsg ??
              problem?.detail ??
              "Revise o texto da sua pergunta antes de reenviar.",
          });
          return;
        }

        if (response.status === 404) {
          if (rollbackOnRecoverableError) {
            setMessages(rollbackOnRecoverableError.previousMessages);
            setDraft(rollbackOnRecoverableError.draftText);
          }
          setErrorState({
            kind: "not-found",
            message:
              problem?.detail ??
              "O contexto desta receita não pôde ser encontrado no servidor.",
          });
          return;
        }

        if (response.status === 429) {
          if (rollbackOnRecoverableError) {
            setMessages(rollbackOnRecoverableError.previousMessages);
            setDraft(rollbackOnRecoverableError.draftText);
          }
          const retrySeconds =
            typeof problem?.retryAfterSeconds === "number" &&
            problem.retryAfterSeconds > 0
              ? problem.retryAfterSeconds
              : 60;
          scheduleRateLimitUnlock(retrySeconds);
          setErrorState({
            kind: "rate-limit",
            message: `Você atingiu o limite temporário de perguntas. Aguarde ${formatWaitDurationPtBR(retrySeconds)} para tentar novamente.`,
          });
          return;
        }

        // 503 ou outro erro 5xx: mantém a pergunta enviada no histórico e oferece "Tentar novamente"
        setErrorState({
          kind: "unavailable",
          message:
            problem?.detail ??
            "O Helper IA está temporariamente indisponível. Tente novamente em instantes.",
        });
      } catch {
        if (!isMountedRef.current || controller.signal.aborted) {
          return;
        }
        setErrorState({
          kind: "unavailable",
          message:
            "Não foi possível conectar ao Helper IA. Verifique sua conexão e tente novamente.",
        });
      } finally {
        isSubmittingRef.current = false;
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    },
    [locale, recipe.slug, recipe.subdomain, scheduleRateLimitUnlock],
  );

  const openDrawer = (triggerEl: HTMLElement | null) => {
    if (!isOpen && triggerEl) {
      lastTriggerRef.current = triggerEl;
    }
    setIsOpen(true);
  };

  const handleOpenAndAsk = (
    question: string,
    triggerEl: HTMLElement | null,
  ) => {
    openDrawer(triggerEl);
    if (isSubmittingRef.current || isLoading || isRateLimited) {
      return;
    }

    const previousMessages = messages;
    const nextMessages: ChatMessageDTO[] = [
      ...previousMessages,
      { role: "user", content: question },
    ];
    setMessages(nextMessages);
    void submitConversation(nextMessages, {
      previousMessages,
      draftText: draft,
    });
  };

  const handleSendDraft = () => {
    if (isSubmittingRef.current || isLoading || isRateLimited) {
      return;
    }

    const trimmed = draft.trim();
    if (trimmed.length === 0) {
      setInputValidationError(
        "Escreva uma dúvida ou cole sua fórmula antes de enviar.",
      );
      return;
    }

    if (trimmed.length > CHAT_MAX_MESSAGE_LENGTH) {
      setInputValidationError(
        `Sua mensagem passou do limite de ${CHAT_MAX_MESSAGE_LENGTH} caracteres. Reduza um pouco antes de enviar.`,
      );
      return;
    }

    const previousMessages = messages;
    const rawDraft = draft;
    const nextMessages: ChatMessageDTO[] = [
      ...previousMessages,
      { role: "user", content: trimmed },
    ];

    setMessages(nextMessages);
    setDraft("");
    void submitConversation(nextMessages, {
      previousMessages,
      draftText: rawDraft,
    });
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSendDraft();
  };

  const handleTextareaKeyDown = (
    event: ReactKeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendDraft();
    }
  };

  const handleRetryLast = () => {
    if (
      isSubmittingRef.current ||
      isLoading ||
      isRateLimited ||
      messages.length === 0
    ) {
      return;
    }
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== "user") {
      return;
    }
    void submitConversation(messages);
  };

  const draftLength = draft.length;
  const isOverLimit = draftLength > CHAT_MAX_MESSAGE_LENGTH;
  const isNearLimit =
    draftLength >= 540 && draftLength <= CHAT_MAX_MESSAGE_LENGTH;
  const hasInvalidInput = isOverLimit || Boolean(inputValidationError);

  const counterColorClass = isOverLimit
    ? "font-semibold text-danger"
    : isNearLimit
      ? "font-medium text-warning"
      : "text-text-muted";

  const showLowQuotaNotice =
    quota !== null &&
    (quota.remainingHourly <= 5 || quota.remainingDaily <= 10);

  return (
    <section aria-labelledby={headingId} className="space-y-4 pt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageSquare
            className="h-5 w-5 shrink-0 text-accent"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <h2
            id={headingId}
            className="font-serif text-xl font-semibold tracking-tight text-text"
          >
            Dúvidas frequentes sobre esta receita
          </h2>
        </div>

        <button
          type="button"
          onClick={(event) => openDrawer(event.currentTarget)}
          className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          <MessageSquare
            className="h-4 w-4 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span>Perguntar ao Helper IA</span>
        </button>
      </div>

      <p className="editorial-measure text-sm text-text-muted">
        Clique em uma dúvida sugerida para perguntar agora ou abra o Helper IA
        para colar sua fórmula e tirar dúvidas sobre esta receita:
      </p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {recipe.suggestedQuestions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={(event) =>
              handleOpenAndAsk(question, event.currentTarget)
            }
            className="transition-editorial flex min-h-11 cursor-pointer items-start gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface p-3.5 text-left text-sm text-text hover:border-border-strong hover:bg-surface-elevated"
          >
            <HelpCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{question}</span>
          </button>
        ))}
      </div>

      {isOpen ? (
        <div className="fixed inset-0 z-50">
          <div
            aria-hidden="true"
            onClick={closeDrawer}
            className="fixed inset-0 bg-[var(--backdrop)]"
          />

          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={drawerTitleId}
            className="fixed inset-x-0 bottom-0 flex h-[92dvh] w-full flex-col rounded-t-[var(--radius-card)] border-t border-border bg-bg shadow-[var(--shadow-floating)] md:inset-y-0 md:left-auto md:right-0 md:top-0 md:h-full md:max-w-lg md:rounded-none md:border-l md:border-t-0"
          >
            {/* Cabeçalho do Drawer */}
            <header className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3.5 sm:px-5">
              <div className="min-w-0">
                <h2
                  id={drawerTitleId}
                  className="truncate font-serif text-lg font-semibold text-text"
                >
                  Helper IA · {recipe.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="rounded-full border border-border bg-surface-elevated px-2.5 py-0.5 text-xs font-semibold text-text-muted">
                  {locale === "pt-BR" ? "PT-BR" : "EN"}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Fechar Helper IA"
                  className="transition-editorial inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-text-muted hover:border-border-strong hover:text-text"
                >
                  <X
                    className="h-5 w-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </header>

            {/* Transparência de estado RN-17 */}
            <div className="border-b border-border bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-start gap-2.5 rounded-[var(--radius-control)] border border-border bg-surface-elevated p-3 text-xs leading-relaxed text-text-muted">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-text-muted"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p>
                  No MVP o Helper ainda não vê a mini-planilha — cole sua
                  fórmula aqui para receber ajuda.
                </p>
              </div>
            </div>

            {/* Área de Mensagens */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
              {messages.length === 0 && !isLoading ? (
                <div className="space-y-3 rounded-[var(--radius-card)] border border-border bg-surface p-4">
                  <p className="text-sm leading-relaxed text-text">
                    Olá! Estou pronto para ajudar com{" "}
                    <strong className="font-semibold">{recipe.title}</strong>.
                    Você pode escrever sua dúvida abaixo ou começar com uma
                    destas perguntas:
                  </p>
                  <div className="flex flex-col gap-2">
                    {recipe.suggestedQuestions.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={(event) =>
                          handleOpenAndAsk(question, event.currentTarget)
                        }
                        className="transition-editorial flex min-h-11 cursor-pointer items-start gap-2 rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3 py-2.5 text-left text-xs font-medium text-text hover:border-border-strong"
                      >
                        <HelpCircle
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <span>{question}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {messages.map((message, index) => {
                if (message.role === "user") {
                  return (
                    <div
                      key={`msg-${index}`}
                      className="ml-auto max-w-[85%] break-words rounded-[var(--radius-card)] border border-border-strong bg-accent-soft px-3.5 py-2.5 text-sm leading-relaxed text-text [overflow-wrap:anywhere]"
                    >
                      {message.content}
                    </div>
                  );
                }

                return (
                  <div
                    key={`msg-${index}`}
                    className="mr-auto max-w-[92%] space-y-1.5 break-words rounded-[var(--radius-card)] border border-border bg-surface px-3.5 py-3 text-sm text-text [overflow-wrap:anywhere]"
                  >
                    <p className="text-xs font-semibold text-accent">
                      Helper IA
                    </p>
                    <SafeMarkdown content={message.content} />
                  </div>
                );
              })}

              {isLoading ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mr-auto inline-flex items-center gap-2 rounded-[var(--radius-card)] border border-border bg-surface px-3.5 py-2.5 text-xs font-medium text-text-muted"
                >
                  Helper IA está escrevendo...
                </div>
              ) : null}

              {errorState ? (
                <div
                  role="alert"
                  className={`space-y-2.5 rounded-[var(--radius-control)] border border-border p-3.5 text-sm ${
                    errorState.kind === "rate-limit"
                      ? "bg-warning-soft text-text"
                      : "bg-danger-soft text-text"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {errorState.kind === "rate-limit" ? (
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <p className="leading-relaxed">{errorState.message}</p>
                  </div>

                  {errorState.kind === "unavailable" ? (
                    <button
                      type="button"
                      onClick={handleRetryLast}
                      disabled={isLoading || isRateLimited}
                      className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border border-border-strong bg-surface px-3.5 text-xs font-semibold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RotateCw
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>Tentar novamente</span>
                    </button>
                  ) : null}
                </div>
              ) : null}

              <div ref={endOfMessagesRef} aria-hidden="true" />
            </div>

            {/* Compositor */}
            <form
              onSubmit={handleFormSubmit}
              className="space-y-2.5 border-t border-border bg-surface px-4 py-3.5 sm:px-5"
            >
              {showLowQuotaNotice ? (
                <p className="rounded-[var(--radius-control)] border border-border bg-surface-elevated px-3 py-1.5 text-xs text-text-muted">
                  Restam {quota.remainingHourly}{" "}
                  {quota.remainingHourly === 1 ? "pergunta" : "perguntas"} nesta
                  hora e {quota.remainingDaily} hoje.
                </p>
              ) : null}

              <div className="space-y-1.5">
                <label
                  htmlFor={inputId}
                  className="block text-xs font-semibold text-text"
                >
                  Sua dúvida ou fórmula
                </label>
                <textarea
                  ref={textareaRef}
                  id={inputId}
                  rows={3}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    if (inputValidationError) {
                      setInputValidationError(null);
                    }
                  }}
                  onKeyDown={handleTextareaKeyDown}
                  aria-invalid={hasInvalidInput ? "true" : undefined}
                  aria-describedby={
                    inputValidationError || isOverLimit
                      ? inputErrorId
                      : undefined
                  }
                  placeholder="Cole sua fórmula ou escreva sua dúvida..."
                  className={`w-full resize-none rounded-[var(--radius-control)] border bg-surface px-3 py-2 text-sm text-text ${
                    hasInvalidInput ? "border-danger" : "border-border-strong"
                  }`}
                />

                {inputValidationError || isOverLimit ? (
                  <p id={inputErrorId} className="text-xs font-medium text-danger">
                    {inputValidationError ??
                      `Sua mensagem ultrapassou o limite de ${CHAT_MAX_MESSAGE_LENGTH} caracteres.`}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`tabular-nums text-xs ${counterColorClass}`}>
                  {draftLength}/{CHAT_MAX_MESSAGE_LENGTH} caracteres
                </span>

                <button
                  type="submit"
                  disabled={isLoading || isRateLimited}
                  className="transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] bg-accent px-4 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <SendHorizontal
                    className="h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Enviar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}
