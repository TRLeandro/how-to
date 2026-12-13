import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  THEME_STORAGE_KEY,
  readStoredTheme,
  writeStoredTheme,
} from "@/core/theme/theme-storage";

describe("theme-storage (RN-18)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("retorna 'light' como padrão quando localStorage está vazio", () => {
    expect(readStoredTheme()).toBe("light");
  });

  it("persiste e lê 'dark' e 'light' quando salvos validamente", () => {
    writeStoredTheme("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).not.toBeNull();
    expect(readStoredTheme()).toBe("dark");

    writeStoredTheme("light");
    expect(readStoredTheme()).toBe("light");
  });

  it("faz fallback seguro para 'light' quando localStorage retorna valor inválido", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "neon");
    expect(() => readStoredTheme()).not.toThrow();
    expect(readStoredTheme()).toBe("light");
  });

  it("faz fallback seguro para 'light' quando localStorage.getItem lança SecurityError", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });

    expect(() => readStoredTheme()).not.toThrow();
    expect(readStoredTheme()).toBe("light");
  });

  it("não lança exceção quando localStorage.setItem lança QuotaExceededError", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    expect(() => writeStoredTheme("dark")).not.toThrow();
  });
});
