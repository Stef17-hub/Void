export type SubscriptionCategory =
  | 'streaming'
  | 'productividad'
  | 'nube'
  | 'gimnasio'
  | 'software'
  | 'otros';

export type BillingCycle = 'mensual' | 'anual';

export type SubscriptionStatus = 'activa' | 'pausada' | 'cancelada';

export type Currency = 'EUR' | 'USD';

export interface Subscription {
  readonly id: string;
  name: string;
  category: SubscriptionCategory;
  price: number;
  cycle: BillingCycle;
  nextBillingDate: string; // Formato YYYY-MM-DD
  status: SubscriptionStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}