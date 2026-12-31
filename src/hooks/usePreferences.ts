import { useContext } from 'react';
import { PreferencesContext } from '../context/PreferencesContext';
import type { PreferencesContextValue } from '../context/PreferencesContext';

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);

  if (!context) {
    throw new Error(
      'usePreferences debe usarse dentro de <PreferencesProvider>.',
    );
  }

  return context;
}