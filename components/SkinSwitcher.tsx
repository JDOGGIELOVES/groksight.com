"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useGamification } from "@/context/GamificationContext";
import { SHOP_BY_ID } from "@/lib/gamification";

export type SkinId = "cosmic" | "farm" | "cyberpunk" | "ocean" | "dino" | "safari";

const SKINS = [
  {
    id: "cosmic" as const,
    href: "/cosmic",
    emoji: "🚀",
    name: "Cosmic SpaceX",
    tag: "Deep space · orange glow",
    activeClass: "border-orange-400/60 bg-orange-500/10 shadow-[0_0_20px_rgba(255,107,0,0.15)]",
    activeLabel: "text-orange-300/90",
  },
  {
    id: "farm" as const,
    href: "/game/farm",
    emoji: "🐄",
    name: "Farm Animals",
    tag: "Sunny barnyard · animal sounds",
    activeClass: "border-green-400/60 bg-green-500/10 shadow-[0_0_20px_rgba(74,222,128,0.12)]",
    activeLabel: "text-green-300/90",
  },
  {
    id: "cyberpunk" as const,
    href: "/cyberpunk",
    emoji: "🌃",
    name: "Cyberpunk Neon",
    tag: "Rain · synth · neon city",
    activeClass: "border-fuchsia-400/60 bg-fuchsia-500/10 shadow-[0_0_24px_rgba(255,45,149,0.2)]",
    activeLabel: "text-fuchsia-300/90",
  },
  {
    id: "ocean" as const,
    href: "/ocean",
    emoji: "🐠",
    name: "Underwater Ocean",
    tag: "Calm reefs · bubbles · whales",
    activeClass: "border-teal-400/60 bg-teal-500/10 shadow-[0_0_24px_rgba(45,212,191,0.18)]",
    activeLabel: "text-teal-200/90",
  },
  {
    id: "dino" as const,
    href: "/dino",
    emoji: "🦖",
    name: "Dino Prehistoric",
    tag: "Jungle · roars · volcanoes",
    activeClass: "border-lime-500/60 bg-lime-600/10 shadow-[0_0_24px_rgba(249,115,22,0.2)]",
    activeLabel: "text-lime-200/90",
  },
  {
    id: "safari" as const,
    href: "/safari",
    emoji: "🦁",
    name: "Jungle Safari",
    tag: "Vines · roars · wild energy",
    activeClass: "border-emerald-500/60 bg-emerald-600/10 shadow-[0_0_24px_rgba(34,197,94,0.2)]",
    activeLabel: "text-emerald-200/90",
  },
];

interface Props {
  active: SkinId;
  variant?: "dark" | "light";
}

const THEME_SHOP_IDS: Record<string, string> = {
  cyberpunk: "theme-cyberpunk",
  ocean: "theme-ocean",
  dino: "theme-dino",
  safari: "theme-safari",
};

export function SkinSwitcher({ active, variant = "dark" }: Props) {
  const { isThemeUnlocked } = useGamification();

  const remember = (id: string) => {
    localStorage.setItem("gs-preferred-skin", id);
  };

  const handleLockedClick = (skinId: string, e: MouseEvent) => {
    e.preventDefault();
    const shopId = THEME_SHOP_IDS[skinId];
    const price = shopId ? SHOP_BY_ID[shopId]?.price : 0;
    toast.info("Theme locked", {
      description: price
        ? `Unlock in the $BONGA Shop for ${price.toLocaleString()} $BONGA.`
        : "Unlock this theme in the $BONGA Shop.",
      duration: 4500,
    });
  };

  const labelClass = variant === "dark" ? "text-white/45" : "text-slate-600";
  const baseClass =
    variant === "dark"
      ? "border-white/10 bg-black/40 hover:border-white/25"
      : "border-slate-300 bg-white/80 hover:border-slate-400";

  return (
    <div className="w-full max-w-6xl mx-auto">
      <p className={`text-[10px] font-mono tracking-[0.35em] uppercase mb-3 ${labelClass}`}>
        Choose your skin
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3">
        {SKINS.map((skin) => {
          const isActive = skin.id === active;
          const locked = !isThemeUnlocked(skin.id);
          return (
            <Link
              key={skin.id}
              href={locked ? "#" : skin.href}
              onClick={(e) => {
                if (locked) {
                  handleLockedClick(skin.id, e);
                  return;
                }
                remember(skin.id);
              }}
              className={`rounded-2xl border p-4 text-left transition-all duration-300 relative ${
                isActive ? skin.activeClass : baseClass
              } ${isActive ? "pointer-events-none" : locked ? "opacity-60" : "hover:scale-[1.02]"}`}
              aria-current={isActive ? "page" : undefined}
              aria-disabled={locked && !isActive ? true : undefined}
            >
              {locked && !isActive && (
                <span className="absolute top-3 right-3 text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/50 border border-white/15 text-white/70">
                  🔒 SHOP
                </span>
              )}
              <span className="text-2xl">{skin.emoji}</span>
              <div
                className={`mt-2 font-semibold text-sm ${
                  variant === "dark" ? "text-white" : "text-slate-900"
                }`}
              >
                {skin.name}
              </div>
              <div
                className={`text-[11px] mt-0.5 ${
                  variant === "dark" ? "text-white/50" : "text-slate-500"
                }`}
              >
                {skin.tag}
              </div>
              {isActive && (
                <div className={`text-[10px] font-mono mt-2 tracking-widest ${skin.activeLabel}`}>
                  ● ACTIVE
                </div>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}