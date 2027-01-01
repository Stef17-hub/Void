import { useCallback, useEffect, useState } from 'react';
import {
  createSubscriptionRequest,
  deleteSubscriptionRequest,
  getSubscriptions,
  resetSubscriptionsRequest,
  updateSubscriptionRequest,
  updateSubscriptionStatusRequest,
} from '../api/subscriptions';
import type { Subscription, SubscriptionStatus } from '../types/subscription';
import type { SubscriptionPayload } from '../utils/validation';

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSubscriptions() {
      try {
        const data = await getSubscriptions(controller.signal);
        if (controller.signal.aborted) return;

        setSubscriptions(data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          getErrorMessage(err, 'No se pudieron cargar las suscripciones.'),
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadSubscriptions();

    return () => {
      controller.abort();
    };
  }, [reloadKey]);

  const reload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((prev) => prev + 1);
  }, []);

  const addSubscription = useCallback(async (payload: SubscriptionPayload) => {
    const created = await createSubscriptionRequest(payload);
    setSubscriptions((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateSubscription = useCallback(
    async (id: string, payload: SubscriptionPayload) => {
      const updated = await updateSubscriptionRequest(id, payload);
      setSubscriptions((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      return updated;
    },
    [],
  );

  const updateStatus = useCallback(
    async (id: string, nextStatus: SubscriptionStatus) => {
      const updated = await updateSubscriptionStatusRequest(id, nextStatus);
      setSubscriptions((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      );
      return updated;
    },
    [],
  );

  const deleteSubscription = useCallback(async (id: string) => {
    await deleteSubscriptionRequest(id);
    setSubscriptions((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const restoreSamples = useCallback(async () => {
    const restored = await resetSubscriptionsRequest();
    setSubscriptions(restored);
    setError(null);
    return restored;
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