import Link from 'next/link';

interface CTAButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
}

export function CTAButton({ href, children, variant = 'primary', className = '' }: CTAButtonProps) {
  const base =
    variant === 'primary'
      ? 'bg-orange-500 hover:bg-orange-400 text-white shadow-lg shadow-orange-500/30'
      : 'bg-white/10 hover:bg-white/15 text-white border border-white/20';

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition ${base} ${className}`}
    >
      {children}
    </Link>
  );
}