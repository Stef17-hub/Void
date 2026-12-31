import type {
  Currency,
  Subscription,
  SubscriptionStatus,
} from '../types/subscription';
import {
  CATEGORY_LABELS,
  CYCLE_LABELS,
  formatCurrency,
  formatShortDate,
  getMonthlyPrice,
} from '../utils/format';
import { StatusBadge } from './StatusBadge';

interface SubscriptionCardProps {
  subscription: Subscription;
  currency?: Currency;
  onView?: (id: string) => void;
  onEdit?: (subscription: Subscription) => void;
  onDelete?: (subscription: Subscription) => void;
  onChangeStatus?: (id: string, nextStatus: SubscriptionStatus) => void;
}

export function SubscriptionCard({
  subscription,
  currency = 'EUR',
  onView,
  onEdit,
  onDelete,
  onChangeStatus,
}: SubscriptionCardProps) {
  const monthlyPrice = getMonthlyPrice(subscription);
  const nextStatus: SubscriptionStatus =
    subscription.status === 'activa' ? 'pausada' : 'activa';
  const hasActions = Boolean(onView || onChangeStatus || onEdit || onDelete);

  return (
    <article className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
              {subscription.name}
            </h3>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {CATEGORY_LABELS[subscription.category]} ·{' '}
              {CYCLE_LABELS[subscription.cycle]}
            </p>
          </div>
          <StatusBadge status={subscription.status} />
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <div>
            <p className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {formatCurrency(subscription.price, currency)}
              <span className="ml-1 text-xs font-normal text-zinc-500 dark:text-zinc-400">
                / {subscription.cycle === 'anual' ? 'año' : 'mes'}
              </span>
            </p>
            {subscription.cycle === 'anual' && (
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Equivale a {formatCurrency(monthlyPrice, currency)} / mes
              </p>
            )}
          </div>

          <div className="text-right">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Próximo cobro
            </p>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {formatShortDate(subscription.nextBillingDate)}
            </p>
          </div>
        </div>

        {subscription.notes && (
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            {subscription.notes}
          </p>
        )}
      </div>

      {hasActions && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          {onView && (
            <button
              type="button"
              onClick={() => onView(subscription.id)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Ver detalle
            </button>
          )}
          {onChangeStatus && (
            <button
              type="button"
              onClick={() => onChangeStatus(subscription.id, nextStatus)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {subscription.status === 'activa' ? 'Pausar' : 'Activar'}
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(subscription)}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Editar
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(subscription)}
              className="ml-auto rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              Eliminar
            </button>
          )}
        </div>
      )}
    </article>
  );
}