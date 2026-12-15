import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { secureStorage, type KeyValueStorage } from "../storage/secureStorage";
import { createTheme, type Theme } from "./tokens";

export const LARGE_TEXT_STORAGE_KEY = "ai-coach.large_text";

type ThemeContextValue = {
  theme: Theme;
  largeText: boolean;
  toggleLargeText: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
  storage?: KeyValueStorage;
};

export function ThemeProvider({ children, storage = secureStorage }: ThemeProviderProps) {
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    let active = true;
    storage
      .getItem(LARGE_TEXT_STORAGE_KEY)
      .then((value) => {
        if (active && value === "1") {
          setLargeText(true);
        }
      })
      .catch(() => {
        // Настройка масштаба не критична: при ошибке остаётся стандартный размер.
      });
    return () => {
      active = false;
    };
  }, [storage]);

  const toggleLargeText = useCallback(() => {
    setLargeText((previous) => {
      const next = !previous;
      storage.setItem(LARGE_TEXT_STORAGE_KEY, next ? "1" : "0").catch(() => {
        // Игнорируем ошибку сохранения настройки — режим работает до перезапуска.
      });
      return next;
    });
  }, [storage]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme: createTheme(largeText), largeText, toggleLargeText }),
    [largeText, toggleLargeText]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme должен использоваться внутри ThemeProvider");
  }
  return context;
}
