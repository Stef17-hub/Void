import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../api/subscriptions';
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
  onCreate: (payload: SubscriptionPayload) => Promise<Subscription>;
  onUpdate: (id: string, payload: SubscriptionPayload) => Promise<Subscription>;
  onChangeStatus: (
    id: string,
    nextStatus: SubscriptionStatus,
  ) => Promise<Subscription>;
  onDelete: (id: string) => Promise<void>;
  onRestoreSamples: () => Promise<Subscription[]>;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.fieldErrors) {
      const details = Object.values(error.fieldErrors).join(' ');
      if (details) return `${error.message} ${details}`;
    }
    return error.message;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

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
    setFormError(null);
    setActionError(null);
    setToEdit(null);
    setIsCreateOpen(true);
  }, []);

  const handleOpenEdit = useCallback((subscription: Subscription) => {
    setFormError(null);
    setActionError(null);
    setIsCreateOpen(false);
    setToEdit(subscription);
  }, []);

  const handleCloseForm = useCallback(() => {
    if (isSubmitting) return;
    setIsCreateOpen(false);
    setToEdit(null);
    setFormError(null);
  }, [isSubmitting]);

  const handleFormSubmit = useCallback(
    (payload: SubscriptionPayload) => {
      if (isSubmitting) return;

      void (async () => {
        setIsSubmitting(true);
        setFormError(null);

        try {
          if (toEdit) {
            await onUpdate(toEdit.id, payload);
          } else {
            await onCreate(payload);
          }
          setIsCreateOpen(false);
          setToEdit(null);
        } catch (err) {
          setFormError(
            getErrorMessage(err, 'No se pudo guardar la suscripción.'),
          );
        } finally {
          setIsSubmitting(false);
        }
      })();
    },
    [isSubmitting, toEdit, onCreate, onUpdate],
  );

  const handleChangeStatus = useCallback(
    (id: string, nextStatus: SubscriptionStatus) => {
      void (async () => {
        setActionError(null);

        try {
          await onChangeStatus(id, nextStatus);
        } catch (err) {
          setActionError(
            getErrorMessage(err, 'No se pudo actualizar el estado.'),
          );
        }
      })();
    },
    [onChangeStatus],
  );

  const handleConfirmDelete = useCallback(() => {
    if (!toDelete) return;

    void (async () => {
      setActionError(null);

      try {
        await onDelete(toDelete.id);
      } catch (err) {
        setActionError(
          getErrorMessage(err, 'No se pudo eliminar la suscripción.'),
        );
      } finally {
        setToDelete(null);
      }
    })();
  }, [toDelete, onDelete]);

  const handleCancelDelete = useCallback(() => {
    setToDelete(null);
  }, []);

  const handleRestoreSamples = useCallback(() => {
    if (isRestoring) return;

    void (async () => {
      setIsRestoring(true);
      setActionError(null);

      try {
        await onRestoreSamples();
      } catch (err) {
        setActionError(
          getErrorMessage(err, 'No se pudieron restaurar los ejemplos.'),
        );
      } finally {
        setIsRestoring(false);
      }
    })();
  }, [isRestoring, onRestoreSamples]);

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

      {actionError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Cerrar aviso"
            className="shrink-0 rounded px-1.5 py-0.5 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/50"
          >
            ✕
          </button>
        </div>
      )}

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
        onChangeStatus={handleChangeStatus}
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
                onClick={handleRestoreSamples}
                disabled={isRestoring}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                {isRestoring ? 'Restaurando...' : 'Restaurar ejemplos'}
              </button>
            </div>
          )
        }
      />

      <SubscriptionFormModal
        isOpen={isCreateOpen || toEdit !== null}
        initialSubscription={toEdit ?? undefined}
        isSubmitting={isSubmitting}
        serverError={formError}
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