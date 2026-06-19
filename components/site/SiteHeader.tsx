'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { NAV_LINKS } from '@/lib/site/content';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-white/10 bg-[#0a0f1e]/80 backdrop-blur-md sticky top-0">
      <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <span className="text-2xl" aria-hidden>
            🧠
          </span>
          <span className="font-semibold text-white tracking-tight">
            Grok<span className="text-orange-400 group-hover:text-orange-300 transition">Sight</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            const isPlay = link.label === 'Play';
            return (
              <Link
                key={link.href}
                href={link.href}
                className={
                  isPlay
                    ? 'ml-2 px-4 py-2 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition shadow-lg shadow-orange-500/25'
                    : `px-3 py-2 rounded-lg text-sm transition ${
                        active ? 'text-orange-300 bg-white/10' : 'text-white/70 hover:text-white hover:bg-white/5'
                      }`
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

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

      {open && (
        <nav className="lg:hidden border-t border-white/10 px-5 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`px-4 py-3 rounded-xl text-sm ${
                link.label === 'Play'
                  ? 'bg-orange-500 text-white font-semibold text-center'
                  : 'text-white/80 hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}