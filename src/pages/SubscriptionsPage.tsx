import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorState, LoadingState } from '../components/FeedbackState';
import { SubscriptionFilters } from '../components/SubscriptionFilters';
import { SubscriptionList } from '../components/SubscriptionList';
import { usePreferences } from '../hooks/usePreferences';
import { useSubscriptionFilters } from '../hooks/useSubscriptionFilters';
import type { Subscription, SubscriptionStatus } from '../types/subscription';

interface SubscriptionsPageProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onChangeStatus: (id: string, nextStatus: SubscriptionStatus) => void;
  onDelete: (id: string) => void;
  onRestoreSamples: () => void;
}

export function SubscriptionsPage({
  subscriptions,
  isLoading,
  error,
  onRetry,
  onChangeStatus,
  onDelete,
  onRestoreSamples,
}: SubscriptionsPageProps) {
  const { currency } = usePreferences();
  const navigate = useNavigate();
  const [toDelete, setToDelete] = useState<Subscription | null>(null);

  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    filteredSubscriptions,
    hasActiveFilters,
    resetFilters,
  } = useSubscriptionFilters(subscriptions);

  const handleView = useCallback(
    (id: string) => {
      navigate(`/suscripciones/${id}`);
    },
    [navigate],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!toDelete) return;
    onDelete(toDelete.id);
    setToDelete(null);
  }, [toDelete, onDelete]);

  const handleCancelDelete = useCallback(() => {
    setToDelete(null);
  }, []);

  if (isLoading) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Suscripciones
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Busca, filtra y gestiona todos tus servicios recurrentes.
          </p>
        </header>
        <LoadingState message="Cargando suscripciones..." />
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Suscripciones
          </h1>
        </header>
        <ErrorState message={error} onRetry={onRetry} />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Suscripciones
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Busca, filtra y gestiona todos tus servicios recurrentes.
        </p>
      </div>

      <SubscriptionFilters
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        resultsCount={filteredSubscriptions.length}
        totalCount={subscriptions.length}
      />

      <SubscriptionList
        subscriptions={filteredSubscriptions}
        currency={currency}
        onView={handleView}
        onChangeStatus={onChangeStatus}
        onDelete={setToDelete}
        emptyTitle={
          hasActiveFilters && subscriptions.length > 0
            ? 'Sin coincidencias'
            : 'No hay suscripciones registradas'
        }
        emptyDescription={
          hasActiveFilters && subscriptions.length > 0
            ? 'Prueba a cambiar la búsqueda o limpiar los filtros aplicados.'
            : 'Puedes restaurar las suscripciones de ejemplo para seguir probando.'
        }
        emptyAction={
          hasActiveFilters && subscriptions.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Limpiar filtros
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestoreSamples}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Restaurar ejemplos
            </button>
          )
        }
      />

      <ConfirmModal
        isOpen={toDelete !== null}
        title="Eliminar suscripción"
        description={
          toDelete
            ? `¿Seguro que quieres eliminar "${toDelete.name}" de la lista?`
            : ''
        }
        confirmLabel="Eliminar"
        isDestructive
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </section>
  );
}