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
    className:
      'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/80',
    dotClassName: 'bg-emerald-500 dark:bg-emerald-400',
  },
  pausada: {
    label: 'Pausada',
    className:
      'bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/80',
    dotClassName: 'bg-amber-500 dark:bg-amber-400',
  },
  cancelada: {
    label: 'Cancelada',
    className:
      'bg-zinc-100 text-zinc-600 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:ring-zinc-700',
    dotClassName: 'bg-zinc-400 dark:bg-zinc-500',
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