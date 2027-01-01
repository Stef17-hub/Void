import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/subscriptions';
import { ConfirmModal } from '../components/ConfirmModal';
import { ErrorState, LoadingState } from '../components/FeedbackState';
import { StatusBadge } from '../components/StatusBadge';
import { SubscriptionFormModal } from '../components/SubscriptionFormModal';
import { usePreferences } from '../hooks/usePreferences';
import type { Subscription, SubscriptionStatus } from '../types/subscription';
import {
  CATEGORY_LABELS,
  CYCLE_LABELS,
  formatCurrency,
  formatShortDate,
  getMonthlyPrice,
} from '../utils/format';
import type { SubscriptionPayload } from '../utils/validation';

interface SubscriptionDetailPageProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onUpdate: (id: string, payload: SubscriptionPayload) => Promise<Subscription>;
  onChangeStatus: (
    id: string,
    nextStatus: SubscriptionStatus,
  ) => Promise<Subscription>;
  onDelete: (id: string) => Promise<void>;
}

function formatDateTime(isoDateTime: string): string {
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) return isoDateTime;

  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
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

export function SubscriptionDetailPage({
  subscriptions,
  isLoading,
  error,
  onRetry,
  onUpdate,
  onChangeStatus,
  onDelete,
}: SubscriptionDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currency } = usePreferences();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const subscription = subscriptions.find((item) => item.id === id);

  const handleOpenEdit = useCallback(() => {
    setFormError(null);
    setActionError(null);
    setIsEditOpen(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    if (isSubmitting) return;
    setIsEditOpen(false);
    setFormError(null);
  }, [isSubmitting]);

  const handleEditSubmit = useCallback(
    (payload: SubscriptionPayload) => {
      if (!subscription || isSubmitting) return;

      void (async () => {
        setIsSubmitting(true);
        setFormError(null);

        try {
          await onUpdate(subscription.id, payload);
          setIsEditOpen(false);
        } catch (err) {
          setFormError(
            getErrorMessage(err, 'No se pudo actualizar la suscripción.'),
          );
        } finally {
          setIsSubmitting(false);
        }
      })();
    },
    [subscription, isSubmitting, onUpdate],
  );

  const handleToggleStatus = useCallback(() => {
    if (!subscription || isUpdatingStatus) return;

    const nextStatus: SubscriptionStatus =
      subscription.status === 'activa' ? 'pausada' : 'activa';

    void (async () => {
      setIsUpdatingStatus(true);
      setActionError(null);

      try {
        await onChangeStatus(subscription.id, nextStatus);
      } catch (err) {
        setActionError(
          getErrorMessage(err, 'No se pudo actualizar el estado.'),
        );
      } finally {
        setIsUpdatingStatus(false);
      }
    })();
  }, [subscription, isUpdatingStatus, onChangeStatus]);

  const handleConfirmDelete = useCallback(() => {
    if (!subscription || isDeleting) return;

    void (async () => {
      setIsDeleting(true);
      setActionError(null);

      try {
        await onDelete(subscription.id);
        setIsDeleteOpen(false);
        navigate('/suscripciones', { replace: true });
      } catch (err) {
        setActionError(
          getErrorMessage(err, 'No se pudo eliminar la suscripción.'),
        );
        setIsDeleteOpen(false);
      } finally {
        setIsDeleting(false);
      }
    })();
  }, [subscription, isDeleting, onDelete, navigate]);

  const handleCancelDelete = useCallback(() => {
    if (isDeleting) return;
    setIsDeleteOpen(false);
  }, [isDeleting]);

  if (isLoading) {
    return <LoadingState message="Cargando detalle de la suscripción..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (!subscription) {
    return (
      <section className="mx-auto flex max-w-md flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Suscripción no encontrada
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          No existe ningún servicio registrado con el identificador{' '}
          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
            {id}
          </span>
          .
        </p>
        <Link
          to="/suscripciones"
          className="mt-6 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Volver a suscripciones
        </Link>
      </section>
    );
  }

  const monthlyPrice = getMonthlyPrice(subscription);
  const annualPrice = monthlyPrice * 12;

  return (
    <section className="space-y-6">
      <Link
        to="/suscripciones"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
      >
        ← Volver a suscripciones
      </Link>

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

      <article className="rounded-xl border border-zinc-200 bg-white p-6 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5 dark:border-zinc-800">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                {subscription.name}
              </h1>
              <StatusBadge status={subscription.status} />
            </div>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {CATEGORY_LABELS[subscription.category]} · Ciclo{' '}
              {CYCLE_LABELS[subscription.cycle].toLowerCase()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleOpenEdit}
              disabled={isUpdatingStatus || isDeleting}
              className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Editar
            </button>
            <button
              type="button"
              onClick={handleToggleStatus}
              disabled={isUpdatingStatus || isDeleting}
              className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {isUpdatingStatus
                ? 'Actualizando...'
                : subscription.status === 'activa'
                  ? 'Pausar'
                  : 'Activar'}
            </button>
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              disabled={isUpdatingStatus || isDeleting}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              Eliminar
            </button>
          </div>
        </header>

        <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Importe del ciclo
            </dt>
            <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(subscription.price, currency)}
              <span className="ml-1 text-xs font-normal text-zinc-500 dark:text-zinc-400">
                / {subscription.cycle === 'anual' ? 'año' : 'mes'}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Equivalente mensual
            </dt>
            <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(monthlyPrice, currency)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Coste anual estimado
            </dt>
            <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatCurrency(annualPrice, currency)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Próximo cobro
            </dt>
            <dd className="mt-1 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {formatShortDate(subscription.nextBillingDate)}
            </dd>
          </div>
        </dl>

        <div className="mt-6 space-y-4 border-t border-zinc-100 pt-5 dark:border-zinc-800">
          <div>
            <h2 className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Notas
            </h2>
            <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
              {subscription.notes?.trim()
                ? subscription.notes
                : 'Sin observaciones registradas.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-xs text-zinc-500 dark:text-zinc-400">
            <p>
              Creada:{' '}
              <span className="text-zinc-700 dark:text-zinc-300">
                {formatDateTime(subscription.createdAt)}
              </span>
            </p>
            <p>
              Última actualización:{' '}
              <span className="text-zinc-700 dark:text-zinc-300">
                {formatDateTime(subscription.updatedAt)}
              </span>
            </p>
          </div>
        </div>
      </article>

      <SubscriptionFormModal
        isOpen={isEditOpen}
        initialSubscription={subscription}
        isSubmitting={isSubmitting}
        serverError={formError}
        onSubmit={handleEditSubmit}
        onClose={handleCloseEdit}
      />

      <ConfirmModal
        isOpen={isDeleteOpen}
        title="Eliminar suscripción"
        description={`¿Seguro que quieres eliminar "${subscription.name}" de la lista?`}
        confirmLabel="Eliminar"
        isDestructive
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </section>
  );
}