import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_USER_STATE,
  USER_STATE_STORAGE_KEY,
  readLocalUserState,
  subscribeUserState,
  writeLocalUserState,
} from "@/core/storage/user-state";

describe("user-state (howto:user-state:v1)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("retorna DEFAULT_USER_STATE quando localStorage está vazio", () => {
    expect(readLocalUserState()).toEqual(DEFAULT_USER_STATE);
  });

  it("faz merge parcial e persiste preferências válidas sob schemaVersion 1", () => {
    const saved = writeLocalUserState({
      theme: "dark",
      formulaLocale: "en-US",
      favorites: ["excel:soma"],
    });

    expect(saved).toEqual({
      schemaVersion: 1,
      theme: "dark",
      formulaLocale: "en-US",
      favorites: ["excel:soma"],
      completedRecipes: [],
    });

    expect(readLocalUserState()).toEqual(saved);
  });

  it("faz fallback seguro quando schemaVersion é incompatível ou JSON está corrompido (RN-18)", () => {
    window.localStorage.setItem(
      USER_STATE_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, theme: "dark" }),
    );
    expect(readLocalUserState()).toEqual(DEFAULT_USER_STATE);

    window.localStorage.setItem(USER_STATE_STORAGE_KEY, "{json-invalido");
    expect(readLocalUserState()).toEqual(DEFAULT_USER_STATE);
  });

  it("preserva estado em memória durante a sessão quando localStorage lança SecurityError (RN-18)", async () => {
    vi.resetModules();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Access denied", "SecurityError");
    });

    const isolatedModule = await import("@/core/storage/user-state");
    expect(isolatedModule.readLocalUserState()).toEqual(DEFAULT_USER_STATE);

    isolatedModule.writeLocalUserState({
      theme: "dark",
      formulaLocale: "en-US",
    });
    expect(isolatedModule.readLocalUserState()).toEqual({
      schemaVersion: 1,
      theme: "dark",
      formulaLocale: "en-US",
      favorites: [],
      completedRecipes: [],
    });

    vi.resetModules();
  });

  it("faz degradação segura mantendo o estado em memória em leituras subsequentes quando setItem lança QuotaExceededError (HT-11 / RN-18)", async () => {
    vi.resetModules();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });

    const isolatedModule = await import("@/core/storage/user-state");
    expect(isolatedModule.readLocalUserState()).toEqual(DEFAULT_USER_STATE);

    const written = isolatedModule.writeLocalUserState({
      theme: "dark",
      formulaLocale: "en-US",
      favorites: ["excel:soma"],
      completedRecipes: ["excel:soma"],
    });

    const expectedState = {
      schemaVersion: 1,
      theme: "dark",
      formulaLocale: "en-US",
      favorites: ["excel:soma"],
      completedRecipes: ["excel:soma"],
    };

    expect(written).toEqual(expectedState);
    expect(isolatedModule.readLocalUserState()).toEqual(expectedState);
    expect(isolatedModule.readLocalUserState()).toEqual(expectedState);

    vi.resetModules();
  });

  it("notifica assinantes via subscribeUserState em eventos storage relevantes e remove listener ao desinscrever", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeUserState(listener);

    window.dispatchEvent(
      new StorageEvent("storage", { key: "outra-chave" }),
    );
    expect(listener).not.toHaveBeenCalled();

    window.dispatchEvent(
      new StorageEvent("storage", { key: USER_STATE_STORAGE_KEY }),
    );
    expect(listener).toHaveBeenCalledTimes(1);

    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();

    window.dispatchEvent(
      new StorageEvent("storage", { key: USER_STATE_STORAGE_KEY }),
    );
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
