import Link from 'next/link';
import { REALMS, type RealmSlug } from '@/lib/site/content';

const HUB: RealmSlug = 'cosmic';

/** Narrative layout: Cosmic center, realms orbit */
const ORBIT: { id: RealmSlug; angle: number }[] = [
  { id: 'farm', angle: 0 },
  { id: 'cyberpunk', angle: 60 },
  { id: 'ocean', angle: 120 },
  { id: 'dino', angle: 180 },
  { id: 'safari', angle: 240 },
];

export function MultiverseMap() {
  const hub = REALMS.find((r) => r.id === HUB)!;

  return (
    <div className="relative mx-auto max-w-lg aspect-square">
      {/* Lattice ring */}
      <div
        className="absolute inset-[12%] rounded-full border border-dashed border-orange-400/25"
        aria-hidden
      />
      <div
        className="absolute inset-[22%] rounded-full border border-white/10"
        aria-hidden
      />

      {/* Hub — Cosmic */}
      <Link
        href={`/realms/${hub.slug}`}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center justify-center w-28 h-28 md:w-32 md:h-32 rounded-full border-2 border-orange-400/50 bg-gradient-to-br from-orange-500/30 to-purple-600/30 hover:scale-105 transition shadow-lg shadow-orange-500/20"
        title={hub.name}
      >
        <span className="text-3xl">{hub.emoji}</span>
        <span className="text-[10px] font-mono text-orange-200/90 mt-1 uppercase tracking-wider">
          Lattice Core
        </span>
      </Link>

      {/* Orbiting realms */}
      {ORBIT.map(({ id, angle }) => {
        const realm = REALMS.find((r) => r.id === id)!;
        const rad = (angle * Math.PI) / 180;
        const radius = 42;
        const x = 50 + radius * Math.sin(rad);
        const y = 50 - radius * Math.cos(rad);

        return (
          <Link
            key={id}
            href={`/realms/${realm.slug}`}
            className="absolute z-10 flex flex-col items-center justify-center w-20 h-20 md:w-24 md:h-24 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/20 bg-white/5 hover:bg-white/10 hover:scale-105 transition backdrop-blur-sm"
            style={{ left: `${x}%`, top: `${y}%` }}
            title={realm.name}
          >
            <span className="text-2xl">{realm.emoji}</span>
            <span className="text-[9px] font-mono text-white/50 mt-0.5">{realm.shortName}</span>
          </Link>
        );
      })}

      {/* Connector lines (decorative) */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" aria-hidden>
        {ORBIT.map(({ angle }) => {
          const rad = (angle * Math.PI) / 180;
          const radius = 42;
          const x2 = 50 + radius * Math.sin(rad);
          const y2 = 50 - radius * Math.cos(rad);
          return (
            <line
              key={angle}
              x1="50%"
              y1="50%"
              x2={`${x2}%`}
              y2={`${y2}%`}
              stroke="rgba(255,107,0,0.4)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          );
        })}
      </svg>

      <p className="absolute -bottom-2 left-0 right-0 text-center text-[10px] font-mono text-white/35 tracking-widest uppercase">
        Starlink Lattice · click a realm
      </p>
    </div>
  );
}