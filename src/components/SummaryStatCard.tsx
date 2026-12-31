import type { ReactNode } from 'react';

interface SummaryStatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
}

export function SummaryStatCard({
  title,
  value,
  subtitle,
  icon,
}: SummaryStatCardProps) {
  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-zinc-500">{title}</p>
        {icon && (
          <span className="text-zinc-400" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>}
    </article>
  );
}