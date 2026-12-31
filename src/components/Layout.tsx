import type { ReactNode } from 'react';
import { Navbar, type NavbarProps } from './Navbar';

interface LayoutProps extends NavbarProps {
  children: ReactNode;
}

export function Layout({
  children,
  activePath,
  onNavigate,
  rightSlot,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100">
      <Navbar
        activePath={activePath}
        onNavigate={onNavigate}
        rightSlot={rightSlot}
      />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}