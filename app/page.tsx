"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useGamification } from "@/context/GamificationContext";
import { SHOP_BY_ID } from "@/lib/gamification";

const SKINS = [
  {
    id: "cosmic",
    href: "/cosmic",
    emoji: "🚀",
    title: "Cosmic Memory",
    subtitle: "SpaceX · Deep Space",
    description:
      "Match cosmic icons across the void. House Attack Radio, Truth Streaks, $BONGA rewards, and Starship launches.",
    badge: "Original",
    accent: "from-orange-500/20 to-purple-600/20",
    border: "hover:border-orange-400/60",
  },
  {
    id: "farm",
    href: "/game/farm",
    emoji: "🐄",
    title: "Animal Match",
    subtitle: "Sunny Farmyard",
    description:
      "Match cute farm animals on the sunny barnyard. House Attack Radio, Animal Streaks, and Grok the friendly farmer.",
    badge: "Farm",
    accent: "from-green-400/25 to-sky-300/25",
    border: "hover:border-green-400/60",
  },
  {
    id: "cyberpunk",
    href: "/cyberpunk",
    emoji: "🌃",
    title: "Cyberpunk Neon",
    subtitle: "Rain · Synth · Neon City",
    description:
      "Match holographic icons in a rainy megacity. Neon visuals, flying-car victories, and Grok in the city.",
    badge: "Neon",
    accent: "from-fuchsia-500/25 via-purple-600/20 to-cyan-400/20",
    border: "hover:border-fuchsia-400/60",
  },
  {
    id: "ocean",
    href: "/ocean",
    emoji: "🐠",
    title: "Underwater Ocean",
    subtitle: "Reefs · Bubbles · Whales",
    description:
      "Match sea creatures in calm coral reefs. Underwater vibes, dolphin victories, and Grok Sub AI.",
    badge: "Ocean",
    accent: "from-teal-500/25 via-cyan-500/20 to-pink-400/15",
    border: "hover:border-teal-400/60",
  },
  {
    id: "dino",
    href: "/dino",
    emoji: "🦖",
    title: "Dino Prehistoric",
    subtitle: "Jungle · Volcanoes · Roars",
    description:
      "Match dinosaurs across lush prehistoric jungles. Volcanoes, fossils, and Grok the time-traveling explorer.",
    badge: "Dino",
    accent: "from-lime-600/25 via-amber-700/20 to-orange-500/20",
    border: "hover:border-lime-500/60",
  },
  {
    id: "safari",
    href: "/safari",
    emoji: "🦁",
    title: "Jungle Safari",
    subtitle: "Vines · Waterfalls · Wild",
    description:
      "Match lions, elephants, gorillas, and jungle wildlife. Waterfalls, vines, and Grok the safari explorer.",
    badge: "New Skin",
    accent: "from-emerald-600/25 via-green-700/20 to-amber-600/20",
    border: "hover:border-emerald-500/60",
  },
] as const;

const SKIN_KEY = "gs-preferred-skin";

const THEME_SHOP_IDS: Record<string, string> = {
  cyberpunk: "theme-cyberpunk",
  ocean: "theme-ocean",
  dino: "theme-dino",
  safari: "theme-safari",
};

export default function SkinHub() {
  const { isThemeUnlocked } = useGamification();
  const [lastSkin, setLastSkin] = useState<string | null>(null);

  useEffect(() => {
    setLastSkin(localStorage.getItem(SKIN_KEY));
  }, []);

  const rememberSkin = (id: string) => {
    localStorage.setItem(SKIN_KEY, id);
  };

  const continueSkin = SKINS.find((s) => s.id === lastSkin);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0f1e] via-[#121a2e] to-[#1a3a2a]" />
      <div className="absolute inset-0 opacity-40 cosmic-bg pointer-events-none" />

      <main className="relative z-10 max-w-4xl mx-auto px-6 py-16 md:py-24">
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.35em] text-orange-400/80 mb-3 font-mono">
            GROKSIGHT.COM
          </p>
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-white mb-3">
            Grok<span className="text-orange-400">Sight</span>
          </h1>
          <p className="text-lg md:text-xl text-white/70 max-w-xl mx-auto">
            Pick your skin — six worlds from cosmic void to jungle safari. Same Grok, different vibe.
          </p>
        </div>

        {continueSkin && (
          <div className="mb-8 flex justify-center">
            <Link
              href={continueSkin.href}
              onClick={() => rememberSkin(continueSkin.id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-sm text-white/90 hover:bg-white/15 transition"
            >
              Continue with {continueSkin.emoji} {continueSkin.title}
            </Link>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-5 md:gap-6 max-w-6xl mx-auto">
          {SKINS.map((skin) => {
            const locked = !isThemeUnlocked(skin.id);
            const shopId = THEME_SHOP_IDS[skin.id];
            const price = shopId ? SHOP_BY_ID[shopId]?.price : 0;

            return (
            <Link
              key={skin.id}
              href={locked ? "#" : skin.href}
              onClick={(e) => {
                if (locked) {
                  e.preventDefault();
                  toast.info("Unlock in $BONGA Shop", {
                    description: price
                      ? `${skin.title} — ${price.toLocaleString()} $BONGA in any skin's Shop tab.`
                      : "Earn $BONGA by playing, then unlock in the Shop.",
                    duration: 5000,
                  });
                  return;
                }
                rememberSkin(skin.id);
              }}
              className={`group block rounded-3xl border border-white/15 bg-gradient-to-br ${skin.accent} backdrop-blur-sm p-6 md:p-8 transition-all duration-300 ${skin.border} ${locked ? "opacity-65" : "hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/30"} relative`}
            >
              {locked && (
                <span className="absolute top-4 right-4 text-[10px] font-mono px-2.5 py-1 rounded-full bg-black/50 border border-white/15 text-white/75">
                  🔒 {price ? `${price.toLocaleString()} $BONGA` : "SHOP"}
                </span>
              )}
              <div className="flex items-start justify-between mb-5">
                <span className="text-5xl">{skin.emoji}</span>
                <span className="text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-white/10 text-white/70 border border-white/10">
                  {skin.badge}
                </span>
              </div>
              <h2 className="text-2xl font-semibold text-white mb-1">{skin.title}</h2>
              <p className="text-sm text-orange-300/90 font-mono mb-4">{skin.subtitle}</p>
              <p className="text-sm text-white/65 leading-relaxed mb-6">{skin.description}</p>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-white group-hover:gap-3 transition-all">
                Play {skin.title}
                <span aria-hidden>→</span>
              </span>
            </Link>
          );
          })}
        </div>

        <p className="text-center text-xs text-white/35 mt-12 font-mono tracking-widest">
          MADE WITH GROK · SWITCH SKINS ANYTIME IN-GAME
        </p>
      </main>
    </div>
  );
}