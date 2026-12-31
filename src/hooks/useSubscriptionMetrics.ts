import { useMemo } from 'react';
import type {
  Subscription,
  SubscriptionCategory,
} from '../types/subscription';
import { CATEGORY_LABELS, getMonthlyPrice } from '../utils/format';

export interface CategoryBreakdownItem {
  category: SubscriptionCategory;
  label: string;
  count: number;
  monthlyTotal: number;
  annualTotal: number;
  percentage: number;
}

export interface UpcomingChargeItem {
  subscription: Subscription;
  daysUntil: number | null;
}

export interface SubscriptionMetrics {
  totalCount: number;
  activeCount: number;
  pausedCount: number;
  cancelledCount: number;
  monthlyTotal: number;
  annualProjection: number;
  categoryBreakdown: CategoryBreakdownItem[];
  upcomingCharges: UpcomingChargeItem[];
}

function getStartOfTodayMs(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.getTime();
}

function getIsoDateMs(isoDate: string): number | null {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day).getTime();
}

export function useSubscriptionMetrics(
  subscriptions: Subscription[],
  upcomingLimit = 3,
): SubscriptionMetrics {
  return useMemo(() => {
    const active = subscriptions.filter((item) => item.status === 'activa');
    const pausedCount = subscriptions.filter(
      (item) => item.status === 'pausada',
    ).length;
    const cancelledCount = subscriptions.filter(
      (item) => item.status === 'cancelada',
    ).length;

    const monthlyTotal = active.reduce(
      (sum, item) => sum + getMonthlyPrice(item),
      0,
    );
    const annualProjection = monthlyTotal * 12;

    const categoryMap = new Map<
      SubscriptionCategory,
      { count: number; monthlyTotal: number }
    >();

    for (const item of active) {
      const current = categoryMap.get(item.category) ?? {
        count: 0,
        monthlyTotal: 0,
      };
      categoryMap.set(item.category, {
        count: current.count + 1,
        monthlyTotal: current.monthlyTotal + getMonthlyPrice(item),
      });
    }

    const categoryBreakdown: CategoryBreakdownItem[] = Array.from(
      categoryMap.entries(),
    )
      .map(([category, totals]) => ({
        category,
        label: CATEGORY_LABELS[category],
        count: totals.count,
        monthlyTotal: totals.monthlyTotal,
        annualTotal: totals.monthlyTotal * 12,
        percentage:
          monthlyTotal > 0 ? (totals.monthlyTotal / monthlyTotal) * 100 : 0,
      }))
      .sort((a, b) => b.monthlyTotal - a.monthlyTotal);

    const todayMs = getStartOfTodayMs();
    const upcomingCharges: UpcomingChargeItem[] = [...active]
      .sort((a, b) => {
        const aMs = getIsoDateMs(a.nextBillingDate) ?? Number.MAX_SAFE_INTEGER;
        const bMs = getIsoDateMs(b.nextBillingDate) ?? Number.MAX_SAFE_INTEGER;
        return aMs - bMs;
      })
      .slice(0, upcomingLimit)
      .map((subscription) => {
        const targetMs = getIsoDateMs(subscription.nextBillingDate);
        const daysUntil =
          targetMs === null
            ? null
            : Math.round((targetMs - todayMs) / (1000 * 60 * 60 * 24));
        return { subscription, daysUntil };
      });

    return {
      totalCount: subscriptions.length,
      activeCount: active.length,
      pausedCount,
      cancelledCount,
      monthlyTotal,
      annualProjection,
      categoryBreakdown,
      upcomingCharges,
    };
  }, [subscriptions, upcomingLimit]);
}