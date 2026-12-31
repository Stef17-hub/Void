import { useCallback, useMemo, useState } from 'react';
import type {
  Subscription,
  SubscriptionCategory,
  SubscriptionStatus,
} from '../types/subscription';

export type StatusFilter = SubscriptionStatus | 'todas';
export type CategoryFilter = SubscriptionCategory | 'todas';

export function useSubscriptionFilters(subscriptions: Subscription[]) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todas');
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>('todas');

  const filteredSubscriptions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return subscriptions.filter((item) => {
      if (statusFilter !== 'todas' && item.status !== statusFilter) {
        return false;
      }

      if (categoryFilter !== 'todas' && item.category !== categoryFilter) {
        return false;
      }

      if (normalizedSearch.length > 0) {
        const matchesName = item.name.toLowerCase().includes(normalizedSearch);
        const matchesNotes = (item.notes ?? '')
          .toLowerCase()
          .includes(normalizedSearch);
        return matchesName || matchesNotes;
      }

      return true;
    });
  }, [subscriptions, search, statusFilter, categoryFilter]);

  const hasActiveFilters = useMemo(
    () =>
      search.trim().length > 0 ||
      statusFilter !== 'todas' ||
      categoryFilter !== 'todas',
    [search, statusFilter, categoryFilter],
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setStatusFilter('todas');
    setCategoryFilter('todas');
  }, []);

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    filteredSubscriptions,
    hasActiveFilters,
    resetFilters,
  };
}