import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import type { Currency } from '../types/subscription';

export type Theme = 'light' | 'dark';

export interface PreferencesContextValue {
  theme: Theme;
  currency: Currency;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setCurrency: (currency: Currency) => void;
}

const THEME_STORAGE_KEY = 'void:theme';
const CURRENCY_STORAGE_KEY = 'void:currency';

function readStoredTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === 'dark' || stored === 'light' ? stored : 'light';
  } catch {
    return 'light';
  }
}

function readStoredCurrency(): Currency {
  try {
    const stored = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    return stored === 'USD' || stored === 'EUR' ? stored : 'EUR';
  } catch {
    return 'EUR';
  }
}

export const PreferencesContext = createContext<
  PreferencesContextValue | undefined
>(undefined);

interface PreferencesProviderProps {
  children: ReactNode;
}

export function PreferencesProvider({ children }: PreferencesProviderProps) {
  const [theme, setTheme] = useState<Theme>(readStoredTheme);
  const [currency, setCurrency] = useState<Currency>(readStoredCurrency);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignora errores si LocalStorage no está disponible
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignora errores si LocalStorage no está disponible
    }
  }, [currency]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme,
      currency,
      setTheme,
      toggleTheme,
      setCurrency,
    }),
    [theme, currency, toggleTheme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}