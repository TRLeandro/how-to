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
let cachedRawJson: string | null | undefined;
let cachedSnapshot: LocalUserState = DEFAULT_USER_STATE;
let storageWriteBlocked = false;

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
      cachedRawJson = undefined;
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

  if (storageWriteBlocked) {
    if (raw !== null) {
      cachedSnapshot = memoryFallbackState;
      return memoryFallbackState;
    }
    storageWriteBlocked = false;
  }

  if (raw === cachedRawJson) {
    return cachedSnapshot;
  }

  if (!raw) {
    cachedRawJson = raw;
    cachedSnapshot = DEFAULT_USER_STATE;
    memoryFallbackState = DEFAULT_USER_STATE;
    return DEFAULT_USER_STATE;
  }

  try {
    const parsedJson: unknown = JSON.parse(raw);
    const parsedState = localUserStateSchema.safeParse(parsedJson);
    if (!parsedState.success) {
      cachedRawJson = raw;
      cachedSnapshot = DEFAULT_USER_STATE;
      memoryFallbackState = DEFAULT_USER_STATE;
      return DEFAULT_USER_STATE;
    }

    cachedRawJson = raw;
    cachedSnapshot = parsedState.data;
    memoryFallbackState = parsedState.data;
    return cachedSnapshot;
  } catch {
    cachedRawJson = raw;
    cachedSnapshot = DEFAULT_USER_STATE;
    memoryFallbackState = DEFAULT_USER_STATE;
    return DEFAULT_USER_STATE;
  }
}

export function getUserStateSnapshot(): LocalUserState {
  return readLocalUserState();
}

export function getServerUserStateSnapshot(): LocalUserState {
  return DEFAULT_USER_STATE;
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
  const serialized = JSON.stringify(nextState);

  memoryFallbackState = nextState;
  cachedSnapshot = nextState;
  cachedRawJson = serialized;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(USER_STATE_STORAGE_KEY, serialized);
      storageWriteBlocked = false;
    } catch {
      // RN-18: degradação segura se localStorage estiver bloqueado ou com cota excedida
      storageWriteBlocked = true;
      cachedRawJson = undefined;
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

export function toRecipeStateKey(subdomain: string, slug: string): string {
  return `${subdomain}:${slug}`;
}

export function toggleRecipeFavorite(recipeKey: string): LocalUserState {
  const current = readLocalUserState();
  const exists = current.favorites.includes(recipeKey);
  const nextFavorites = exists
    ? current.favorites.filter((key) => key !== recipeKey)
    : [...current.favorites, recipeKey];

  return writeLocalUserState({ favorites: nextFavorites });
}

export function markRecipeCompleted(recipeKey: string): LocalUserState {
  const current = readLocalUserState();
  if (current.completedRecipes.includes(recipeKey)) {
    return current;
  }

  return writeLocalUserState({
    completedRecipes: [...current.completedRecipes, recipeKey],
  });
}
