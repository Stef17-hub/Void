import { useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { Layout } from './components/Layout';
import { SubscriptionList } from './components/SubscriptionList';
import { SummaryStatCard } from './components/SummaryStatCard';
import type { Subscription, SubscriptionStatus } from './types/subscription';
import { formatCurrency, getMonthlyPrice } from './utils/format';

const PREVIEW_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1',
    name: 'Netflix',
    category: 'streaming',
    price: 12.99,
    cycle: 'mensual',
    nextBillingDate: '2027-01-15',
    status: 'activa',
    notes: 'Plan estándar',
    createdAt: '2026-12-31T14:00:00.000Z',
    updatedAt: '2026-12-31T14:00:00.000Z',
  },
  {
    id: 'sub-2',
    name: 'Google One',
    category: 'nube',
    price: 19.99,
    cycle: 'anual',
    nextBillingDate: '2027-03-20',
    status: 'activa',
    notes: '100 GB almacenamiento',
    createdAt: '2026-12-31T14:00:00.000Z',
    updatedAt: '2026-12-31T14:00:00.000Z',
  },
  {
    id: 'sub-3',
    name: 'Gimnasio Local',
    category: 'gimnasio',
    price: 34.9,
    cycle: 'mensual',
    nextBillingDate: '2027-01-05',
    status: 'pausada',
    createdAt: '2026-12-31T14:00:00.000Z',
    updatedAt: '2026-12-31T14:00:00.000Z',
  },
  {
    id: 'sub-4',
    name: 'Notion Plus',
    category: 'productividad',
    price: 96,
    cycle: 'anual',
    nextBillingDate: '2027-02-01',
    status: 'cancelada',
    createdAt: '2026-12-31T14:00:00.000Z',
    updatedAt: '2026-12-31T14:00:00.000Z',
  },
];

export function App() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(
    PREVIEW_SUBSCRIPTIONS,
  );
  const [toDelete, setToDelete] = useState<Subscription | null>(null);

  const activeSubscriptions = subscriptions.filter(
    (item) => item.status === 'activa',
  );
  const monthlyTotal = activeSubscriptions.reduce(
    (total, item) => total + getMonthlyPrice(item),
    0,
  );
  const annualProjection = monthlyTotal * 12;

  const handleChangeStatus = (id: string, nextStatus: SubscriptionStatus) => {
    setSubscriptions((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item,
      ),
    );
  };

  const handleConfirmDelete = () => {
    if (!toDelete) return;
    setSubscriptions((prev) => prev.filter((item) => item.id !== toDelete.id));
    setToDelete(null);
  };

  return (
    <Layout activePath="/">
      <section className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Vista previa de componentes
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Datos temporales para comprobar el diseño del Paso 6 antes de
            conectar hooks, rutas y la API REST.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryStatCard
            title="Gasto mensual normalizado"
            value={formatCurrency(monthlyTotal)}
            subtitle="Solo suscripciones activas"
          />
          <SummaryStatCard
            title="Proyección anual"
            value={formatCurrency(annualProjection)}
            subtitle="Estimación en 12 meses"
          />
          <SummaryStatCard
            title="Suscripciones activas"
            value={String(activeSubscriptions.length)}
            subtitle={`De ${subscriptions.length} registradas`}
          />
        </div>

        <SubscriptionList
          subscriptions={subscriptions}
          onChangeStatus={handleChangeStatus}
          onDelete={setToDelete}
          emptyAction={
            <button
              type="button"
              onClick={() => setSubscriptions(PREVIEW_SUBSCRIPTIONS)}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              Restaurar ejemplos
            </button>
          }
        />
      </section>

      <ConfirmModal
        isOpen={toDelete !== null}
        title="Eliminar suscripción"
        description={
          toDelete
            ? `¿Seguro que quieres eliminar "${toDelete.name}" de la vista previa?`
            : ''
        }
        confirmLabel="Eliminar"
        isDestructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </Layout>
  );
}

export default App;