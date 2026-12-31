import type { SubscriptionStatus } from '../types/subscription';

interface StatusBadgeProps {
  status: SubscriptionStatus;
}

const STATUS_CONFIG: Record<
  SubscriptionStatus,
  { label: string; className: string; dotClassName: string }
> = {
  activa: {
    label: 'Activa',
    className: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    dotClassName: 'bg-emerald-500',
  },
  pausada: {
    label: 'Pausada',
    className: 'bg-amber-50 text-amber-700 ring-amber-200',
    dotClassName: 'bg-amber-500',
  },
  cancelada: {
    label: 'Cancelada',
    className: 'bg-zinc-100 text-zinc-600 ring-zinc-200',
    dotClassName: 'bg-zinc-400',
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dotClassName}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}