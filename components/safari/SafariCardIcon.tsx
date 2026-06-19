import React from "react";

interface Props {
  type: string;
  className?: string;
}

const EMOJI: Record<string, string> = {
  LION: "🦁",
  TIGER: "🐯",
  ELEPHANT: "🐘",
  GORILLA: "🦍",
  ZEBRA: "🦓",
  GIRAFFE: "🦒",
  MONKEY: "🐒",
  PARROT: "🦜",
  SNAKE: "🐍",
  CROCODILE: "🐊",
};

/** Card icons — standard emoji for real animals; custom art where emoji lacks a match. */
export function SafariCardIcon({ type, className }: Props) {
  const size = className ?? "text-5xl leading-none";

  if (type === "GROK") {
    return (
      <span className={`relative inline-flex items-center justify-center ${size}`} aria-hidden="true">
        <span>🤖</span>
        <span className="absolute -top-2 -right-3 text-2xl">🧢</span>
        <span className="absolute -bottom-1 -left-2 text-xl">🔭</span>
      </span>
    );
  }

  if (type === "PANTHER") {
    return (
      <svg viewBox="0 0 64 64" className={className ?? "w-14 h-14"} fill="#1c1917" aria-hidden="true">
        <path d="M10 44c4-10 14-16 24-14 8 2 14 8 16 16 0 6-4 10-10 12-10 2-20-2-26-10-4-6-4-12-2-16 2-4 6-6 10-4-8 2-14 8-16 16z" />
        <path d="M36 30c6-6 14-6 20 2 3 5 2 10-2 14-3-8-6-14-12-16-3-1-6 0-8 2-1 4 0 8 2 12 2-6 2-12 0-16z" />
        <circle cx="50" cy="34" r="2.2" fill="#422006" />
        <path d="M8 46c-7 1-9 6-6 10 3-4 5-7 6-10z" opacity="0.85" />
      </svg>
    );
  }

  const emoji = EMOJI[type];
  if (emoji) {
    return <span className={size}>{emoji}</span>;
  }

  return <span className={size}>🦁</span>;
}