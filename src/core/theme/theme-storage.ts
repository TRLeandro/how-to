import {
  USER_STATE_STORAGE_KEY,
  readLocalUserState,
  writeLocalUserState,
  type ThemePreference,
} from "@/core/storage/user-state";

export const THEME_STORAGE_KEY = USER_STATE_STORAGE_KEY;

export function readStoredTheme(): ThemePreference {
  return readLocalUserState().theme;
}

export function writeStoredTheme(theme: ThemePreference): void {
  writeLocalUserState({ theme });
}
