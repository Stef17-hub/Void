import type { ReactNode } from 'react';

interface NavItem {
  label: string;
  path: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', path: '/' },
  { label: 'Suscripciones', path: '/suscripciones' },
  { label: 'Resumen', path: '/resumen' },
];

export interface NavbarProps {
  activePath?: string;
  onNavigate?: (path: string) => void;
  rightSlot?: ReactNode;
}

export function Navbar({
  activePath = '/',
  onNavigate,
  rightSlot,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur transition-colors dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="flex items-center gap-2 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            <span
              className="inline-block h-2.5 w-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100"
              aria-hidden="true"
            />
            Void
          </button>

          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activePath === item.path;

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate?.(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {rightSlot && (
          <div className="flex items-center gap-2">{rightSlot}</div>
        )}
      </div>
    </header>
  );
}