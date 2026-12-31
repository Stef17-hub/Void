import type {
  CategoryFilter,
  StatusFilter,
} from '../hooks/useSubscriptionFilters';
import type { SubscriptionCategory } from '../types/subscription';
import { CATEGORY_LABELS } from '../utils/format';

interface SubscriptionFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  categoryFilter: CategoryFilter;
  onCategoryChange: (value: CategoryFilter) => void;
  hasActiveFilters: boolean;
  onReset: () => void;
  resultsCount: number;
  totalCount: number;
}

const STATUS_OPTIONS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'todas', label: 'Todos los estados' },
  { value: 'activa', label: 'Activa' },
  { value: 'pausada', label: 'Pausada' },
  { value: 'cancelada', label: 'Cancelada' },
];

const CATEGORY_ENTRIES = Object.entries(CATEGORY_LABELS) as [
  SubscriptionCategory,
  string,
][];

export function SubscriptionFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  hasActiveFilters,
  onReset,
  resultsCount,
  totalCount,
}: SubscriptionFiltersProps) {
  return (
    <div className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="filter-search"
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Buscar
          </label>
          <input
            id="filter-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Nombre o nota..."
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
          />
        </div>

        <div>
          <label
            htmlFor="filter-status"
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Estado
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(event) =>
              onStatusChange(event.target.value as StatusFilter)
            }
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
          >
            Categoría
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(event) =>
              onCategoryChange(event.target.value as CategoryFilter)
            }
            className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-800"
          >
            <option value="todas">Todas las categorías</option>
            {CATEGORY_ENTRIES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Mostrando{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {resultsCount}
          </span>{' '}
          de{' '}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">
            {totalCount}
          </span>{' '}
          suscripciones
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}