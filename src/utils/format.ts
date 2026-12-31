import type {
  BillingCycle,
  Currency,
  Subscription,
  SubscriptionCategory,
} from '../types/subscription';

export const CATEGORY_LABELS: Record<SubscriptionCategory, string> = {
  streaming: 'Streaming',
  productividad: 'Productividad',
  nube: 'Nube',
  gimnasio: 'Gimnasio',
  software: 'Software',
  otros: 'Otros',
};

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  mensual: 'Mensual',
  anual: 'Anual',
};

export function getMonthlyPrice(
  subscription: Pick<Subscription, 'price' | 'cycle'>,
): number {
  return subscription.cycle === 'anual'
    ? subscription.price / 12
    : subscription.price;
}

export function formatCurrency(
  amount: number,
  currency: Currency = 'EUR',
): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;

  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}