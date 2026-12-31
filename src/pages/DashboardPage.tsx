import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/FeedbackState';
import { SummaryStatCard } from '../components/SummaryStatCard';
import { usePreferences } from '../hooks/usePreferences';
import { useSubscriptionMetrics } from '../hooks/useSubscriptionMetrics';
import type { Subscription } from '../types/subscription';
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatShortDate,
  getMonthlyPrice,
} from '../utils/format';

interface DashboardPageProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

function formatDaysUntil(daysUntil: number | null): string {
  if (daysUntil === null) return 'Fecha no disponible';
  if (daysUntil < 0) {
    const absDays = Math.abs(daysUntil);
    return absDays === 1 ? 'Hace 1 día' : `Hace ${absDays} días`;
  }
  if (daysUntil === 0) return 'Hoy';
  if (daysUntil === 1) return 'Mañana';
  return `En ${daysUntil} días`;
}

export function DashboardPage({
  subscriptions,
  isLoading,
  error,
  onRetry,
}: DashboardPageProps) {
  const { currency } = usePreferences();
  const metrics = useSubscriptionMetrics(subscriptions);

  const pausedLabel = metrics.pausedCount === 1 ? 'pausada' : 'pausadas';
  const cancelledLabel =
    metrics.cancelledCount === 1 ? 'cancelada' : 'canceladas';

  if (isLoading) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Resumen del gasto recurrente y próximos cobros.
          </p>
        </header>
        <LoadingState message="Cargando tus suscripciones..." />
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
        </header>
        <ErrorState message={error} onRetry={onRetry} />
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Resumen del gasto recurrente y próximos cobros.
          </p>
        </div>

        <Link
          to="/suscripciones"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Gestionar suscripciones
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryStatCard
          title="Gasto mensual normalizado"
          value={formatCurrency(metrics.monthlyTotal, currency)}
          subtitle="Solo suscripciones activas"
        />
        <SummaryStatCard
          title="Proyección anual"
          value={formatCurrency(metrics.annualProjection, currency)}
          subtitle="Estimación en 12 meses"
        />
        <SummaryStatCard
          title="Suscripciones activas"
          value={String(metrics.activeCount)}
          subtitle={`${metrics.pausedCount} ${pausedLabel} · ${metrics.cancelledCount} ${cancelledLabel}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Desglose por categoría
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Distribución del gasto mensual activo.
              </p>
            </div>
            <Link
              to="/resumen"
              className="text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Ver resumen
            </Link>
          </div>

          {metrics.categoryBreakdown.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
              No hay suscripciones activas para calcular el desglose.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {metrics.categoryBreakdown.map((item) => (
                <li key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-zinc-800 dark:text-zinc-200">
                      {item.label}
                      <span className="ml-1.5 text-xs font-normal text-zinc-500 dark:text-zinc-400">
                        ({item.count})
                      </span>
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(item.monthlyTotal, currency)} / mes
                      <span className="ml-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                        {Math.round(item.percentage)}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Próximos cobros
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                Los 3 cargos activos más cercanos.
              </p>
            </div>
            <Link
              to="/suscripciones"
              className="text-xs font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Ver todas
            </Link>
          </div>

          {metrics.upcomingCharges.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
              No hay próximos cobros programados.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {metrics.upcomingCharges.map(({ subscription, daysUntil }) => (
                <li key={subscription.id} className="first:pt-0 last:pb-0">
                  <Link
                    to={`/suscripciones/${subscription.id}`}
                    className="-mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {subscription.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {CATEGORY_LABELS[subscription.category]} ·{' '}
                        {formatShortDate(subscription.nextBillingDate)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(
                          getMonthlyPrice(subscription),
                          currency,
                        )}{' '}
                        / mes
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDaysUntil(daysUntil)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}