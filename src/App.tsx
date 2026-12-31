import { useCallback, useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { ErrorState, LoadingState } from './components/FeedbackState';
import { Layout } from './components/Layout';
import { PreferencesControls } from './components/PreferencesControls';
import { SubscriptionFilters } from './components/SubscriptionFilters';
import { SubscriptionList } from './components/SubscriptionList';
import { SummaryStatCard } from './components/SummaryStatCard';
import { usePreferences } from './hooks/usePreferences';
import { useSubscriptionFilters } from './hooks/useSubscriptionFilters';
import { useSubscriptionMetrics } from './hooks/useSubscriptionMetrics';
import { useSubscriptions } from './hooks/useSubscriptions';
import type { Subscription } from './types/subscription';
import {
  CATEGORY_LABELS,
  formatCurrency,
  formatShortDate,
  getMonthlyPrice,
} from './utils/format';

function formatDaysUntil(daysUntil: number | null): string {
  if (daysUntil === null) return 'Fecha no disponible';
  if (daysUntil < 0) {
    const absDays = Math.abs(daysUntil);
    return absDays === 1 ? 'Hace 1 día' : `Hace ${absDays} días`;
  }
  if (daysUntil === 0) return 'Hoy';
  if (daysUntil === 1) return 'Mañana';
  return `En ${daysUntil} días`; }  export function App() { const { currency } = usePreferences();  const { subscriptions, isLoading, error, reload, updateStatus, deleteSubscription, restoreSamples, } = useSubscriptions();  const { search, setSearch, statusFilter, setStatusFilter, categoryFilter, setCategoryFilter, filteredSubscriptions, hasActiveFilters, resetFilters, } = useSubscriptionFilters(subscriptions);  const metrics = useSubscriptionMetrics(subscriptions); const [toDelete, setToDelete] = useState<Subscription | null>(null);  const handleConfirmDelete = useCallback(() => { if (!toDelete) return; deleteSubscription(toDelete.id); setToDelete(null); }, [toDelete, deleteSubscription]);  const handleCancelDelete = useCallback(() => { setToDelete(null); }, []);  const renderContent = () => { if (isLoading) { return <LoadingState message="Cargando tus suscripciones..." />; }  if (error) { return <ErrorState message={error} onRetry={reload} />; }  return ( <div className="space-y-8"> <div className="grid grid-cols-1 gap-4 sm:grid-cols-3"> <SummaryStatCard title="Gasto mensual normalizado" value={formatCurrency(metrics.monthlyTotal, currency)} subtitle="Solo suscripciones activas" /> <SummaryStatCard title="Proyección anual" value={formatCurrency(metrics.annualProjection, currency)} subtitle="Estimación en 12 meses" /> <SummaryStatCard title="Suscripciones activas" value={String(metrics.activeCount)} subtitle={`${metrics.pausedCount} pausadas · ${metrics.cancelledCount} canceladas`} /> </div>  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2"> <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900"> <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"> Desglose por categoría </h2> <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400"> Distribución del gasto mensual activo. </p>  {metrics.categoryBreakdown.length === 0 ? ( <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400"> No hay suscripciones activas para calcular el desglose. </p> ) : ( <ul className="mt-4 space-y-3"> {metrics.categoryBreakdown.map((item) => ( <li key={item.category} className="space-y-1.5"> <div className="flex items-center justify-between gap-2 text-sm"> <span className="font-medium text-zinc-800 dark:text-zinc-200"> {item.label} <span className="ml-1.5 text-xs font-normal text-zinc-500 dark:text-zinc-400"> ({item.count}) </span> </span> <span className="text-zinc-700 dark:text-zinc-300"> {formatCurrency(item.monthlyTotal, currency)} / mes <span className="ml-1.5 text-xs text-zinc-400 dark:text-zinc-500"> {Math.round(item.percentage)}% </span> </span> </div> <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"> <div className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100" style={{ width: `${Math.min(item.percentage, 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Próximos cobros
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Los 3 cargos activos más cercanos.
            </p>

            {metrics.upcomingCharges.length === 0 ? (
              <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
                No hay próximos cobros programados.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
                {metrics.upcomingCharges.map(({ subscription, daysUntil }) => (
                  <li
                    key={subscription.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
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
                  </li>
                ))}
              </ul>
            )}
          </article>
        </div>

        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Suscripciones
            </h2>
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
            onChangeStatus={updateStatus}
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
                  onClick={restoreSamples}
                  className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  Restaurar ejemplos
                </button>
              )
            }
          />
        </section>
      </div>
    );
  };

  return (
    <Layout activePath="/" rightSlot={<PreferencesControls />}>
      <section className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Resumen del gasto recurrente, próximos cobros y filtrado en vivo.
          </p>
        </div>

        {renderContent()}
      </section>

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
    </Layout>
  );
}

export default App;