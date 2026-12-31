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
    <article className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {title}
        </p>
        {icon && (
          <span className="text-zinc-400 dark:text-zinc-500" aria-hidden="true">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {subtitle}
        </p>
      )}
    </article>
  );
}