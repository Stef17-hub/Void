import { useCallback, useEffect, useState } from 'react';
import type { Subscription, SubscriptionStatus } from '../types/subscription';
import type { SubscriptionPayload } from '../utils/validation';

const SAMPLE_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1',
    name: 'Netflix',
    category: 'streaming',
    price: 12.99,
    cycle: 'mensual',
    nextBillingDate: '2027-01-15',
    status: 'activa',
    notes: 'Plan estándar',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-2',
    name: 'Spotify Duo',
    category: 'streaming',
    price: 14.99,
    cycle: 'mensual',
    nextBillingDate: '2027-01-08',
    status: 'activa',
    notes: 'Plan compartido',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-3',
    name: 'Google One',
    category: 'nube',
    price: 19.99,
    cycle: 'anual',
    nextBillingDate: '2027-03-20',
    status: 'activa',
    notes: '100 GB almacenamiento',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-4',
    name: 'GitHub Copilot',
    category: 'software',
    price: 100,
    cycle: 'anual',
    nextBillingDate: '2027-01-28',
    status: 'activa',
    notes: 'Suscripción individual',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-5',
    name: 'Gimnasio Local',
    category: 'gimnasio',
    price: 34.9,
    cycle: 'mensual',
    nextBillingDate: '2027-01-05',
    status: 'pausada',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
  {
    id: 'sub-6',
    name: 'Notion Plus',
    category: 'productividad',
    price: 96,
    cycle: 'anual',
    nextBillingDate: '2027-02-01',
    status: 'cancelada',
    createdAt: '2026-12-31T16:00:00.000Z',
    updatedAt: '2026-12-31T16:00:00.000Z',
  },
];

function createSubscriptionId(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `sub-${Date.now()}`;
}

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Simula la carga inicial asíncrona que se sustituirá por fetch en el Paso 12
  useEffect(() => {
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (cancelled) return;
      setSubscriptions(SAMPLE_SUBSCRIPTIONS);
      setError(null);
      setIsLoading(false);
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((prev) => prev + 1);
  }, []);

  const addSubscription = useCallback((payload: SubscriptionPayload) => {
    const now = new Date().toISOString();
    const newSubscription: Subscription = {
      id: createSubscriptionId(),
      name: payload.name,
      category: payload.category,
      price: payload.price,
      cycle: payload.cycle,
      nextBillingDate: payload.nextBillingDate,
      status: payload.status,
      createdAt: now,
      updatedAt: now,
      ...(payload.notes ? { notes: payload.notes } : {}),
    };

    setSubscriptions((prev) => [newSubscription, ...prev]);
    return newSubscription;
  }, []);

  const updateSubscription = useCallback(
    (id: string, payload: SubscriptionPayload) => {
      setSubscriptions((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;

          const updated: Subscription = {
            ...item,
            name: payload.name,
            category: payload.category,
            price: payload.price,
            cycle: payload.cycle,
            nextBillingDate: payload.nextBillingDate,
            status: payload.status,
            updatedAt: new Date().toISOString(),
          };

          if (payload.notes) {
            updated.notes = payload.notes;
          } else {
            delete updated.notes;
          }

          return updated;
        }),
      );
    },
    [],
  );

  const updateStatus = useCallback(
    (id: string, nextStatus: SubscriptionStatus) => {
      setSubscriptions((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: nextStatus,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      );
    },
    [],
  );

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restoreSamples = useCallback(() => {
    setSubscriptions(SAMPLE_SUBSCRIPTIONS);
    setError(null);
  }, []);

  return {
    subscriptions,
    isLoading,
    error,
    reload,
    addSubscription,
    updateSubscription,
    updateStatus,
    deleteSubscription,
    restoreSamples,
  };
}