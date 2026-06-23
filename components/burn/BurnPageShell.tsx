'use client';

import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { FlameEffects } from './FlameEffects';

interface BurnPageShellProps {
  children: React.ReactNode;
  flameIntensity?: number;
}

export function BurnPageShell({ children, flameIntensity = 1 }: BurnPageShellProps) {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col burn-page-bg">
      <FlameEffects intensity={flameIntensity} />
      <div className="burn-heat-haze" aria-hidden />
      <SiteHeader />
      <main className="relative z-10 flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}