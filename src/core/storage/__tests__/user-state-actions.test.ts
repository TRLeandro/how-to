import { beforeEach, describe, expect, it } from "vitest";
import {
  getUserStateSnapshot,
  markRecipeCompleted,
  toggleRecipeFavorite,
  toRecipeStateKey,
} from "@/core/storage/user-state";

describe("user-state ações e estabilidade de snapshot (useSyncExternalStore)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("retorna referência estável em getUserStateSnapshot quando localStorage não mudou", () => {
    const snap1 = getUserStateSnapshot();
    const snap2 = getUserStateSnapshot();
    expect(snap1).toBe(snap2);
  });

  it("alterna favoritos e marca receitas concluídas sem duplicatas", () => {
    const key = toRecipeStateKey("excel", "soma");
    expect(key).toBe("excel:soma");

    const afterFav = toggleRecipeFavorite(key);
    expect(afterFav.favorites).toEqual(["excel:soma"]);

    const afterComplete1 = markRecipeCompleted(key);
    expect(afterComplete1.completedRecipes).toEqual(["excel:soma"]);

    const afterComplete2 = markRecipeCompleted(key);
    expect(afterComplete2).toBe(afterComplete1);
    expect(afterComplete2.completedRecipes).toEqual(["excel:soma"]);

    const afterUnfav = toggleRecipeFavorite(key);
    expect(afterUnfav.favorites).toEqual([]);
    expect(afterUnfav.completedRecipes).toEqual(["excel:soma"]);
  });
});
