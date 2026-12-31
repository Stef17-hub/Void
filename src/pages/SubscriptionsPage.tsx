import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorState, LoadingState } from '../components/FeedbackState';
import { SubscriptionFilters } from '../components/SubscriptionFilters';
import { SubscriptionFormModal } from '../components/SubscriptionFormModal';
import { SubscriptionList } from '../components/SubscriptionList';
import { usePreferences } from '../hooks/usePreferences';
import { useSubscriptionFilters } from '../hooks/useSubscriptionFilters';
import type { Subscription, SubscriptionStatus } from '../types/subscription';
import type { SubscriptionPayload } from '../utils/validation';

interface SubscriptionsPageProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onCreate: (payload: SubscriptionPayload) => void;
  onUpdate: (id: string, payload: SubscriptionPayload) => void;
  onChangeStatus: (id: string, nextStatus: SubscriptionStatus) => void;
  onDelete: (id: string) => void;
  onRestoreSamples: () => void;
}

export function SubscriptionsPage({
  subscriptions,
  isLoading,
  error,
  onRetry,
  onCreate,
  onUpdate,
  onChangeStatus,
  onDelete,
  onRestoreSamples,
}: SubscriptionsPageProps) {
  const { currency } = usePreferences();
  const navigate = useNavigate();
  const [toDelete, setToDelete] = useState<Subscription | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toEdit, setToEdit] = useState<Subscription | null>(null);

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

  const handleOpenCreate = useCallback(() => {
    setToEdit(null);
    setIsCreateOpen(true);
  }, []);

  const handleOpenEdit = useCallback((subscription: Subscription) => {
    setIsCreateOpen(false);
    setToEdit(subscription);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsCreateOpen(false);
    setToEdit(null);
  }, []);

  const handleFormSubmit = useCallback(
    (payload: SubscriptionPayload) => {
      if (toEdit) {
        onUpdate(toEdit.id, payload);
      } else {
        onCreate(payload);
      }
      setIsCreateOpen(false);
      setToEdit(null);
    },
    [toEdit, onCreate, onUpdate],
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Suscripciones
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Busca, filtra y gestiona todos tus servicios recurrentes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          + Nueva suscripción
        </button>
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
        onEdit={handleOpenEdit}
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
            : 'Crea tu primera suscripción o restaura los ejemplos para probar.'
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
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleOpenCreate}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Nueva suscripción
              </button>
              <button
                type="button"
                onClick={onRestoreSamples}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Restaurar ejemplos
              </button>
            </div>
          )
        }
      />

      <SubscriptionFormModal
        isOpen={isCreateOpen || toEdit !== null}
        initialSubscription={toEdit ?? undefined}
        onSubmit={handleFormSubmit}
        onClose={handleCloseForm}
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