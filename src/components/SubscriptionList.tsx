import type { ReactNode } from 'react';
import type {
  Currency,
  Subscription,
  SubscriptionStatus,
} from '../types/subscription';
import { EmptyState } from './FeedbackState';
import { SubscriptionCard } from './SubscriptionCard';

interface SubscriptionListProps {
  subscriptions: Subscription[];
  currency?: Currency;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onView?: (id: string) => void;
  onEdit?: (subscription: Subscription) => void;
  onDelete?: (subscription: Subscription) => void;
  onChangeStatus?: (id: string, nextStatus: SubscriptionStatus) => void;
}

export function SubscriptionList({
  subscriptions,
  currency = 'EUR',
  emptyTitle = 'No hay suscripciones para mostrar',
  emptyDescription = 'Cuando añadas o ajustes los filtros, tus servicios aparecerán aquí.',
  emptyAction,
  onView,
  onEdit,
  onDelete,
  onChangeStatus,
}: SubscriptionListProps) {
  if (subscriptions.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {subscriptions.map((subscription) => (
        <SubscriptionCard
          key={subscription.id}
          subscription={subscription}
          currency={currency}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onChangeStatus={onChangeStatus}
        />
      ))}
    </div>
  );
}