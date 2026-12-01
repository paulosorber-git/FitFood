"use client";

import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type Theme = "dark" | "light" | "system";
export type ResolvedTheme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: ResolvedTheme;
}

const STORAGE_KEY = "opencalory-theme";
const DEFAULT_THEME: Theme = "dark";

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined" || !window.matchMedia) {
    return "dark";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribeSystemTheme(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }
  if (mediaQuery.addListener) {
    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }
  return () => {};
}

const noopSubscribe = () => () => {};

function readStoredTheme(storageKey: string): Theme | null {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "dark" || saved === "light" || saved === "system") return saved;
  } catch {
    // localStorage unavailable
  }
  return null;
}

function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === "system") {
    return getSystemTheme();
  }
  return theme;
}

let themeTransitionTimer: ReturnType<typeof setTimeout> | null = null;

function applyThemeClass(resolved: ResolvedTheme, animate = false) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const currentIsLight = root.classList.contains("light");
  const currentIsDark = root.classList.contains("dark");
  const changed =
    (resolved === "light" && !currentIsLight) ||
    (resolved === "dark" && !currentIsDark);

  if (animate && changed) {
    root.classList.add("theme-transitioning");
    if (themeTransitionTimer) {
      clearTimeout(themeTransitionTimer);
    }
    themeTransitionTimer = setTimeout(() => {
      root.classList.remove("theme-transitioning");
      themeTransitionTimer = null;
    }, 460);
  }

  root.classList.remove("light", "dark");
  root.classList.add(resolved);

  // Sync iOS Safari status-bar / bottom-bar tint with the active in-app theme
  const themeColor = resolved === "light" ? "#ffffff" : "#000000";
  const existing = document.querySelectorAll('meta[name="theme-color"]');
  if (existing.length > 0) {
    existing.forEach((meta) => {
      meta.setAttribute("content", themeColor);
    });
  } else {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = themeColor;
    document.head.appendChild(meta);
  }
}

export function ThemeProvider({
  children,
  defaultTheme = DEFAULT_THEME,
  storageKey = STORAGE_KEY,
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}) {
  // Saved choice is read from localStorage on the client only (server/hydration render uses
  // the default), which avoids a hydration mismatch without a setState-in-effect.
  const storedTheme = useSyncExternalStore(
    noopSubscribe,
    () => readStoredTheme(storageKey),
    () => null
  );
  const [chosenTheme, setChosenTheme] = useState<Theme | null>(null);
  const theme: Theme = chosenTheme ?? storedTheme ?? defaultTheme;

  // The OS preference is an external store: subscribe to it instead of mirroring it in state.
  const systemTheme = useSyncExternalStore<ResolvedTheme>(
    subscribeSystemTheme,
    getSystemTheme,
    () => "dark"
  );
  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    applyThemeClass(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = (newTheme: Theme) => {
    try {
      localStorage.setItem(storageKey, newTheme);
    } catch {
      // localStorage unavailable
    }
    applyThemeClass(resolveTheme(newTheme), true);
    setChosenTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

export function useOptionalTheme(): ThemeContextType | null {
  return useContext(ThemeContext) ?? null;
}
