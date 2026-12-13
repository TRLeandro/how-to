"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/core/theme/theme-provider";

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        isDark ? "Alternar para tema claro" : "Alternar para tema escuro"
      }
      aria-pressed={isDark}
      className="transition-editorial inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface px-3 text-sm font-medium text-text hover:border-border-strong hover:bg-surface-elevated cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      )}
      <span className="hidden sm:inline" suppressHydrationWarning>
        {isDark ? "Claro" : "Escuro"}
      </span>
    </button>
  );
}
