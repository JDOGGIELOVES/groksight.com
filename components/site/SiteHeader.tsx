'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { WalletHeader } from '@/components/wallet/WalletHeader';
import { NAV_LINK_ROWS, NAV_LINKS } from '@/lib/site/content';

type NavLink = (typeof NAV_LINKS)[number];

function isNavActive(pathname: string, href: string) {
  return pathname === href || (href !== '/' && pathname.startsWith(href));
}

function HeaderNavLink({
  link,
  pathname,
  onClick,
  className = '',
}: {
  link: NavLink;
  pathname: string;
  onClick?: () => void;
  className?: string;
}) {
  const active = isNavActive(pathname, link.href);
  const isPlay = link.label === 'Play';

  return (
    <Link
      href={link.href}
      onClick={onClick}
      className={
        isPlay
          ? `px-4 py-1.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition shadow-lg shadow-orange-500/25 whitespace-nowrap ${className}`
          : `px-2.5 xl:px-3 py-1.5 rounded-lg text-sm transition whitespace-nowrap ${
              active ? 'text-orange-300 bg-white/10' : 'text-white/70 hover:text-white hover:bg-white/5'
            } ${className}`
      }
    >
      {link.label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#0a0f1e]/80 backdrop-blur-md sticky top-0">
      <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="text-2xl" aria-hidden>
            🧠
          </span>
          <span className="font-semibold text-white tracking-tight">
            Grok<span className="text-orange-400 group-hover:text-orange-300 transition">Sight</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <WalletHeader
            compact
            accent={{
              chip: '#ff6b00',
              button:
                '!bg-orange-500 hover:!bg-orange-400 !text-black !border-transparent !font-semibold !shadow-orange-500/30',
              address: '#fb923c',
              border: 'rgba(255,107,0,0.25)',
            }}
          />

          <button
            type="button"
            className="lg:hidden p-2 rounded-lg border border-white/15 text-white/80"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen(!open)}
          >
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <nav
        className="hidden lg:block border-t border-white/8 max-w-6xl mx-auto px-5"
        aria-label="Main navigation"
      >
        {NAV_LINK_ROWS.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`flex flex-wrap items-center justify-center gap-x-0.5 gap-y-1 ${
              rowIndex === 0 ? 'pt-2 pb-1' : 'pb-3'
            }`}
          >
            {row.map((link) => (
              <HeaderNavLink key={link.href} link={link} pathname={pathname} />
            ))}
          </div>
        ))}
      </nav>

      {open && (
        <nav className="lg:hidden border-t border-white/10 px-5 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <HeaderNavLink
              key={link.href}
              link={link}
              pathname={pathname}
              onClick={() => setOpen(false)}
              className={
                link.label === 'Play'
                  ? '!px-4 !py-3 text-center w-full'
                  : '!px-4 !py-3 w-full'
              }
            />
          ))}
        </nav>
      )}
    </header>
  );
}