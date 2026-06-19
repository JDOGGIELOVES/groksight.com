import Link from 'next/link';
import { NAV_LINKS, REALMS, SITE_NAME } from '@/lib/site/content';

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#0a0f1e]/90 mt-auto">
      <div className="max-w-6xl mx-auto px-5 py-12 grid md:grid-cols-3 gap-10">
        <div>
          <p className="text-lg font-semibold text-white mb-2">
            Grok<span className="text-orange-400">Sight</span> Memory
          </p>
          <p className="text-sm text-white/50 leading-relaxed">
            Play-to-earn crypto memory match game. Six realms, one $BONGA wallet. Made with Grok.
          </p>
        </div>

        <div>
          <p className="text-xs font-mono tracking-widest text-white/40 uppercase mb-3">Explore</p>
          <ul className="space-y-2">
            {NAV_LINKS.filter((l) => l.label !== 'Play').map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-white/60 hover:text-orange-300 transition">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-mono tracking-widest text-white/40 uppercase mb-3">Realms</p>
          <ul className="space-y-2">
            {REALMS.map((realm) => (
              <li key={realm.slug}>
                <Link
                  href={`/realms/${realm.slug}`}
                  className="text-sm text-white/60 hover:text-orange-300 transition"
                >
                  {realm.emoji} {realm.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-5 py-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/35 font-mono">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        <span>MADE WITH GROK · $BONGA ON SOLANA</span>
      </div>
    </footer>
  );
}