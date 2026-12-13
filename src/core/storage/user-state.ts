import { z } from "zod";

export const USER_STATE_STORAGE_KEY = "howto:user-state:v1";

export const themePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof themePreferenceSchema>;

export const formulaLocaleSchema = z.enum(["pt-BR", "en-US"]);
export type FormulaLocale = z.infer<typeof formulaLocaleSchema>;

export const localUserStateSchema = z.object({
  schemaVersion: z.literal(1),
  theme: themePreferenceSchema,
  formulaLocale: formulaLocaleSchema,
  favorites: z.array(z.string()),
  completedRecipes: z.array(z.string()),
});

export type LocalUserState = z.infer<typeof localUserStateSchema>;

export const DEFAULT_USER_STATE: LocalUserState = {
  schemaVersion: 1,
  theme: "light",
  formulaLocale: "pt-BR",
  favorites: [],
  completedRecipes: [],
};

const listeners = new Set<() => void>();
let memoryFallbackState: LocalUserState = DEFAULT_USER_STATE;

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeUserState(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === USER_STATE_STORAGE_KEY || event.key === null) {
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function readLocalUserState(): LocalUserState {
  if (typeof window === "undefined") {
    return DEFAULT_USER_STATE;
  }

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(USER_STATE_STORAGE_KEY);
  } catch {
    // RN-18: localStorage indisponível (ex.: SecurityError em modo privado) usa fallback em memória da sessão
    return memoryFallbackState;
  }

  if (!raw) {
    memoryFallbackState = DEFAULT_USER_STATE;
    return DEFAULT_USER_STATE;
  }

  try {
    const parsedJson: unknown = JSON.parse(raw);
    const parsedState = localUserStateSchema.safeParse(parsedJson);
    if (!parsedState.success) {
      memoryFallbackState = DEFAULT_USER_STATE;
      return DEFAULT_USER_STATE;
    }

    memoryFallbackState = parsedState.data;
    return parsedState.data;
  } catch {
    memoryFallbackState = DEFAULT_USER_STATE;
    return DEFAULT_USER_STATE;
  }
}

export function writeLocalUserState(
  update: Partial<Omit<LocalUserState, "schemaVersion">> | LocalUserState,
): LocalUserState {
  const current = readLocalUserState();
  const candidate: LocalUserState = {
    schemaVersion: 1,
    theme: update.theme ?? current.theme,
    formulaLocale: update.formulaLocale ?? current.formulaLocale,
    favorites: update.favorites ?? current.favorites,
    completedRecipes: update.completedRecipes ?? current.completedRecipes,
  };

  const validated = localUserStateSchema.safeParse(candidate);
  const nextState = validated.success ? validated.data : DEFAULT_USER_STATE;

  memoryFallbackState = nextState;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        USER_STATE_STORAGE_KEY,
        JSON.stringify(nextState),
      );
    } catch {
      // RN-18: degradação segura se localStorage estiver bloqueado ou com cota excedida
    }
  }

  notifyListeners();
  return nextState;
}

export function getStoredFormulaLocale(): FormulaLocale {
  return readLocalUserState().formulaLocale;
}

export function writeStoredFormulaLocale(locale: FormulaLocale): void {
  writeLocalUserState({ formulaLocale: locale });
}
