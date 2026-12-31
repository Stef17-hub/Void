import { usePreferences } from '../hooks/usePreferences';
import type { Currency } from '../types/subscription';

export function PreferencesControls() {
  const { theme, currency, toggleTheme, setCurrency } = usePreferences();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="currency-select" className="sr-only">
        Moneda de visualización
      </label>
      <select
        id="currency-select"
        value={currency}
        onChange={(event) => setCurrency(event.target.value as Currency)}
        title="Cambia la moneda de visualización (sin conversión de tipo de cambio)"
        className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-600 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
      >
        <option value="EUR">EUR (€)</option>
        <option value="USD">USD ($)</option>
      </select>

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
        }
        aria-pressed={theme === 'dark'}
        className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
      >
        {theme === 'dark' ? 'Claro' : 'Oscuro'}
      </button>
    </div>
  );
}