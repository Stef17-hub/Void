import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/FeedbackState';
import { SummaryStatCard } from '../components/SummaryStatCard';
import { usePreferences } from '../hooks/usePreferences';
import { useSubscriptionMetrics } from '../hooks/useSubscriptionMetrics';
import type { Subscription } from '../types/subscription';
import { formatCurrency } from '../utils/format';

interface SummaryPageProps {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function SummaryPage({
  subscriptions,
  isLoading,
  error,
  onRetry,
}: SummaryPageProps) {
  const { currency } = usePreferences();
  const metrics = useSubscriptionMetrics(subscriptions);

  const cycleSummary = useMemo(() => {
    const active = subscriptions.filter((item) => item.status === 'activa');
    return {
      mensual: active.filter((item) => item.cycle === 'mensual').length,
      anual: active.filter((item) => item.cycle === 'anual').length,
    };
  }, [subscriptions]);

  const averageMonthlyCost =
    metrics.activeCount > 0 ? metrics.monthlyTotal / metrics.activeCount : 0;
  const topCategory = metrics.categoryBreakdown[0];

  if (isLoading) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Resumen
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Análisis detallado de tu gasto recurrente por categoría y estado.
          </p>
        </header>
        <LoadingState message="Calculando resumen..." />
      </section>
    );
  }

  if (error) {
    return (
      <section className="space-y-6">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Resumen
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
            Resumen
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Análisis detallado de tu gasto recurrente por categoría y estado.
          </p>
        </div>

        <Link
          to="/suscripciones"
          className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Ver suscripciones
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryStatCard
          title="Gasto mensual"
          value={formatCurrency(metrics.monthlyTotal, currency)}
          subtitle="Suscripciones activas"
        />
        <SummaryStatCard
          title="Proyección anual"
          value={formatCurrency(metrics.annualProjection, currency)}
          subtitle="Estimación 12 meses"
        />
        <SummaryStatCard
          title="Media por servicio"
          value={formatCurrency(averageMonthlyCost, currency)}
          subtitle="Gasto mensual medio"
        />
        <SummaryStatCard
          title="Categoría principal"
          value={topCategory ? topCategory.label : '—'}
          subtitle={
            topCategory
              ? `${Math.round(topCategory.percentage)}% del gasto activo`
              : 'Sin servicios activos'
          }
        />
      </div>

      <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white transition-colors dark:border-zinc-800 dark:bg-zinc-900">
        <div className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Desglose completo por categoría
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Cálculo normalizado basado únicamente en suscripciones activas.
          </p>
        </div>

        {metrics.categoryBreakdown.length === 0 ? (
          <p className="px-5 py-8 text-sm text-zinc-500 dark:text-zinc-400">
            No hay suscripciones activas para mostrar en el desglose.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-100 bg-zinc-50 text-xs font-medium text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Categoría</th>
                  <th className="px-5 py-3">Servicios</th>
                  <th className="px-5 py-3 text-right">Mensual</th>
                  <th className="px-5 py-3 text-right">Anual</th>
                  <th className="px-5 py-3 text-right">Peso</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {metrics.categoryBreakdown.map((item) => (
                  <tr key={item.category}>
                    <td className="px-5 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                      {item.label}
                    </td>
                    <td className="px-5 py-3 text-zinc-600 dark:text-zinc-400">
                      {item.count}
                    </td>
                    <td className="px-5 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(item.monthlyTotal, currency)}
                    </td>
                    <td className="px-5 py-3 text-right text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(item.annualTotal, currency)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                        <span className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-zinc-100 sm:inline-block dark:bg-zinc-800">
                          <span
                            className="block h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                            style={{
                              width: `${Math.min(item.percentage, 100)}%`,
                            }}
                          />
                        </span>
                        {Math.round(item.percentage)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Distribución por ciclo (activas)
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Facturación mensual</dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {cycleSummary.mensual}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Facturación anual</dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {cycleSummary.anual}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Estado del catálogo
          </h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Activas</dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.activeCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Pausadas</dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.pausedCount}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-zinc-600 dark:text-zinc-400">Canceladas</dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.cancelledCount}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <dt className="font-medium text-zinc-700 dark:text-zinc-300">
                Total registradas
              </dt>
              <dd className="font-semibold text-zinc-900 dark:text-zinc-100">
                {metrics.totalCount}
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}