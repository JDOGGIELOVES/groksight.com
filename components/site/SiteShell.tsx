import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

interface SiteShellProps {
  children: React.ReactNode;
  className?: string;
}

export function SiteShell({ children, className = '' }: SiteShellProps) {
  return (
    <div className={`min-h-screen relative overflow-hidden flex flex-col ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f1e] via-[#121a2e] to-[#1a1035]" />
      <div className="absolute inset-0 opacity-40 cosmic-bg pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-orange-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[300px] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />

      <SiteHeader />
      <main className="relative z-10 flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}