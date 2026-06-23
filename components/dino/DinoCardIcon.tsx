import React from "react";

interface Props {
  type: string;
  color?: string;
  className?: string;
}

const OUTLINE = "#1c1917";
const EYE = "#1c1917";
const WHITE = "#fffef7";

function Frame({
  children,
  className,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className ?? "dino-card-art"}
      aria-hidden="true"
      role="img"
      aria-label={label}
    >
      <defs>
        <filter id="dino-art-shadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.8" floodOpacity="0.28" />
        </filter>
      </defs>
      <rect x="0" y="0" width="80" height="80" fill="transparent" />
      <g filter="url(#dino-art-shadow)">{children}</g>
    </svg>
  );
}

function GooglyEye({ x, y, size = 4.6 }: { x: number; y: number; size?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={size} fill={WHITE} stroke={OUTLINE} strokeWidth="1.6" />
      <circle cx={x + 1.2} cy={y + 0.3} r={size * 0.5} fill={EYE} />
      <circle cx={x + 2.2} cy={y - 1.2} r={size * 0.22} fill="#fff" />
    </g>
  );
}

function Blush({ lx, ly, rx, ry }: { lx: number; ly: number; rx: number; ry: number }) {
  return (
    <g opacity="0.7">
      <ellipse cx={lx} cy={ly} rx="4.5" ry="2.8" fill="#fda4af" />
      <ellipse cx={rx} cy={ry} rx="4.5" ry="2.8" fill="#fda4af" />
    </g>
  );
}

function Leg({ x, fill }: { x: number; fill: string }) {
  return (
    <ellipse cx={x} cy="68" rx="7" ry="9" fill={fill} stroke={OUTLINE} strokeWidth="1.8" />
  );
}

/**
 * Front-facing chibi dinosaurs — upright poses with big heads & stubby legs
 * so they read as dinos at card size (not sideways fish blobs).
 */
export function DinoCardIcon({ type, color, className }: Props) {
  const body = color ?? "#84cc16";
  const dark = "#3f6212";
  const belly = "#fef9c3";

  switch (type) {
    case "GROK":
      return (
        <Frame className={className} label="Grok Explorer">
          <rect x="24" y="34" width="32" height="30" rx="10" fill="#f97316" stroke={OUTLINE} strokeWidth="2" />
          <rect x="30" y="40" width="20" height="16" rx="5" fill="#fdba74" stroke={OUTLINE} strokeWidth="1.2" />
          <path d="M28 32 L40 20 L52 32 Z" fill="#365314" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <rect x="34" y="26" width="12" height="6" rx="2" fill="#4d7c0f" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="40" cy="44" r="10" fill="#ffedd5" stroke={OUTLINE} strokeWidth="1.8" />
          <GooglyEye x={35} y={43} size={3.6} />
          <GooglyEye x={45} y={43} size={3.6} />
          <Blush lx={30} ly={48} rx={50} ry={48} />
          <rect x="18" y="48" width="8" height="10" rx="2" fill="#64748b" stroke={OUTLINE} strokeWidth="1.2" />
          <circle cx="20" cy="52" r="2.5" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="24" cy="52" r="2.5" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1" />
          <Leg x={32} fill="#ea580c" />
          <Leg x={48} fill="#ea580c" />
        </Frame>
      );

    case "TREX":
      return (
        <Frame className={className} label="T-Rex">
          <path d="M34 58 Q18 54 14 42 Q12 34 20 30 Q28 28 34 36" fill={body} stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="40" cy="50" rx="17" ry="14" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="52" rx="11" ry="8" fill={belly} />
          <circle cx="40" cy="26" r="16" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <path d="M26 30 Q40 46 54 30 L54 24 Q40 14 26 24 Z" fill="#fff7ed" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M30 30 L32 24 M34 32 L36 22 M38 33 L40 20 M42 33 L44 22 M46 32 L48 24" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          <GooglyEye x={33} y={24} size={4.2} />
          <GooglyEye x={47} y={24} size={4.2} />
          <Blush lx={30} ly={30} rx={50} ry={30} />
          <path d="M36 34 Q40 37 44 34" fill="none" stroke={OUTLINE} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="24" cy="48" rx="5" ry="7" fill={dark} stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="56" cy="48" rx="5" ry="7" fill={dark} stroke={OUTLINE} strokeWidth="1.5" />
          <Leg x={30} fill={dark} />
          <Leg x={50} fill={dark} />
        </Frame>
      );

    case "TRICERA":
      return (
        <Frame className={className} label="Triceratops">
          <path d="M12 34 Q40 8 68 34 Q72 42 68 48 Q40 56 12 48 Q8 42 12 34 Z" fill="#ca8a04" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="22" cy="36" r="3" fill="#fde047" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="40" cy="30" r="3" fill="#f97316" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="58" cy="36" r="3" fill="#fde047" stroke={OUTLINE} strokeWidth="1" />
          <ellipse cx="40" cy="52" rx="20" ry="12" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="54" rx="13" ry="7" fill={belly} />
          <path d="M30 40 L26 18 M40 38 L40 12 M50 40 L54 18" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
          <circle cx="40" cy="44" r="11" fill="#65a30d" stroke={OUTLINE} strokeWidth="2" />
          <GooglyEye x={35} y={43} size={3} />
          <GooglyEye x={45} y={43} size={3} />
          <path d="M34 48 Q40 52 46 48" fill="none" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" />
          <Leg x={26} fill={dark} />
          <Leg x={38} fill={dark} />
          <Leg x={50} fill={dark} />
          <Leg x={62} fill={dark} />
        </Frame>
      );

    case "RAPTOR":
      return (
        <Frame className={className} label="Velociraptor">
          <path d="M34 18 L38 8 L42 18 L46 6 L50 18 Z" fill="#4ade80" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="40" cy="30" rx="11" ry="10" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <path d="M32 32 L48 32 L46 38 L34 38 Z" fill="#ecfccb" stroke={OUTLINE} strokeWidth="1.2" />
          <GooglyEye x={35} y={28} size={3.2} />
          <GooglyEye x={45} y={28} size={3.2} />
          <ellipse cx="40" cy="48" rx="10" ry="12" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="50" rx="6" ry="7" fill={belly} />
          <path d="M26 42 L18 30 L24 40 Z" fill={body} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M54 42 L62 30 L56 40 Z" fill={body} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22 52 L14 62 L20 58 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M58 52 L66 62 L60 58 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <Leg x={32} fill={dark} />
          <Leg x={48} fill={dark} />
        </Frame>
      );

    case "STEGO":
      return (
        <Frame className={className} label="Stegosaurus">
          <path d="M34 46 L30 14 L36 46 Z" fill="#fb923c" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M40 44 L40 10 L46 44 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M46 46 L50 16 L56 46 Z" fill="#fb923c" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M52 48 L58 22 L62 48 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="36" cy="54" rx="22" ry="10" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="36" cy="56" rx="14" ry="6" fill={belly} />
          <circle cx="18" cy="48" r="8" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <GooglyEye x={16} y={47} size={2.6} />
          <path d="M12 50 L8 46" stroke={OUTLINE} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M58 52 L72 44 L74 56 L64 58 Z" fill={dark} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="72" cy="48" r="3" fill="#78716c" stroke={OUTLINE} strokeWidth="1.2" />
          <Leg x={22} fill={dark} />
          <Leg x={34} fill={dark} />
          <Leg x={46} fill={dark} />
          <Leg x={58} fill={dark} />
        </Frame>
      );

    case "PTERO":
      return (
        <Frame className={className} label="Pterodactyl">
          <path d="M8 28 L24 18 L40 24 L56 18 L72 28 L64 36 L40 30 L16 36 Z" fill="#7dd3fc" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 36 L6 52 L18 40 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M64 36 L74 52 L62 40 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="40" cy="38" rx="10" ry="9" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <path d="M36 30 L40 18 L44 30 Z" fill="#f472b6" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <GooglyEye x={36} y={36} size={3} />
          <GooglyEye x={44} y={36} size={3} />
          <path d="M36 42 L44 42" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M34 44 Q40 48 46 44" fill="none" stroke={OUTLINE} strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="40" cy="54" rx="8" ry="10" fill={body} stroke={OUTLINE} strokeWidth="1.8" />
          <path d="M32 58 L28 66 M48 58 L52 66" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
        </Frame>
      );

    case "BRACHIO":
      return (
        <Frame className={className} label="Brachiosaurus">
          <path
            d="M40 48 C40 38 38 24 36 14 C34 8 30 6 26 8 C22 10 22 16 24 22 C26 28 30 36 34 44"
            fill="none"
            stroke={body}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M40 48 C40 38 38 24 36 14 C34 8 30 6 26 8"
            fill="none"
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="24" cy="10" r="9" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="24" cy="12" rx="5" ry="4" fill={belly} />
          <GooglyEye x={22} y={9} size={2.8} />
          <ellipse cx="42" cy="52" rx="16" ry="11" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="42" cy="54" rx="10" ry="6" fill={belly} />
          <Leg x={30} fill={dark} />
          <Leg x={42} fill={dark} />
          <Leg x={54} fill={dark} />
        </Frame>
      );

    case "ANKYLO":
      return (
        <Frame className={className} label="Ankylosaurus">
          <ellipse cx="36" cy="50" rx="20" ry="12" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="36" cy="52" rx="13" ry="7" fill="#d6d3d1" />
          <rect x="20" y="42" width="7" height="6" rx="2" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="29" y="40" width="7" height="6" rx="2" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="38" y="40" width="7" height="6" rx="2" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="47" y="42" width="7" height="6" rx="2" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="18" cy="46" r="9" fill="#78716c" stroke={OUTLINE} strokeWidth="2" />
          <GooglyEye x={16} y={45} size={2.8} />
          <circle cx="62" cy="46" r="10" fill="#57534e" stroke={OUTLINE} strokeWidth="2" />
          <circle cx="62" cy="46" r="5" fill="#44403c" stroke={OUTLINE} strokeWidth="1" />
          <Leg x={22} fill={dark} />
          <Leg x={34} fill={dark} />
          <Leg x={46} fill={dark} />
        </Frame>
      );

    case "SPINO":
      return (
        <Frame className={className} label="Spinosaurus">
          <path d="M36 14 L38 4 L40 4 L42 4 L44 14 Z" fill="#ef4444" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M37 8 L43 8 M36 12 L44 12" stroke="#fca5a5" strokeWidth="1.2" />
          <ellipse cx="40" cy="34" rx="12" ry="10" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <path d="M28 34 L52 34 L50 40 L30 40 Z" fill="#e0f2fe" stroke={OUTLINE} strokeWidth="1.2" />
          <GooglyEye x={35} y={32} size={3} />
          <GooglyEye x={45} y={32} size={3} />
          <path d="M48 36 L58 38 L56 42 L48 40 Z" fill={body} stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="38" cy="52" rx="14" ry="11" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="38" cy="54" rx="9" ry="6" fill={belly} />
          <Leg x={28} fill={dark} />
          <Leg x={48} fill={dark} />
        </Frame>
      );

    case "FOSSIL":
      return (
        <Frame className={className} label="Fossil">
          <ellipse cx="40" cy="62" rx="30" ry="9" fill="#92400e" stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="58" rx="24" ry="7" fill="#b45309" stroke={OUTLINE} strokeWidth="1.5" />
          <path
            d="M28 44 C30 34 38 28 48 28 C56 28 62 36 60 46 C58 54 50 58 40 56 C32 54 26 50 28 44 Z"
            fill="#fde68a"
            stroke={OUTLINE}
            strokeWidth="1.5"
            opacity="0.55"
          />
          <path d="M32 48 L36 30 L40 48 L44 28 L48 48" fill="none" stroke="#f5f5f4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="36" cy="30" r="4" fill="#f5f5f4" stroke={OUTLINE} strokeWidth="1.2" />
          <circle cx="44" cy="28" r="4" fill="#f5f5f4" stroke={OUTLINE} strokeWidth="1.2" />
          <path d="M30 48 L24 58 M48 48 L54 58" stroke="#f5f5f4" strokeWidth="4" strokeLinecap="round" />
        </Frame>
      );

    case "FERN":
      return (
        <Frame className={className} label="Jungle Fern">
          <path d="M40 70 L40 38" stroke="#166534" strokeWidth="4" strokeLinecap="round" />
          <path d="M40 60 C26 56 14 48 10 34 C20 42 32 48 40 52" fill="#22c55e" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M40 50 C54 46 66 36 70 22 C60 32 48 40 40 44" fill="#4ade80" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M40 42 C28 36 18 26 16 14 C26 24 34 32 40 36" fill="#16a34a" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M40 34 C52 28 62 18 64 8 C54 18 46 26 40 30" fill="#22c55e" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
        </Frame>
      );

    case "VOLCANO":
      return (
        <Frame className={className} label="Volcano">
          <path d="M10 64 L30 26 L40 38 L50 22 L70 64 Z" fill="#78716c" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M28 64 L40 40 L52 64 Z" fill="#292524" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="40" cy="48" rx="8" ry="7" fill="#ef4444" stroke={OUTLINE} strokeWidth="1.5" />
          <ellipse cx="40" cy="50" rx="5" ry="4" fill="#fbbf24" />
          <path d="M36 24 C38 14 40 8 44 4 C42 14 40 22 38 30" fill="#f97316" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M46 14 C50 8 56 4 60 2 C56 10 52 18 48 26" fill="#fde047" stroke={OUTLINE} strokeWidth="1" strokeLinejoin="round" />
        </Frame>
      );

    default:
      return (
        <Frame className={className} label="Dinosaur">
          <circle cx="40" cy="28" r="14" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <GooglyEye x={34} y={26} size={3.5} />
          <GooglyEye x={46} y={26} size={3.5} />
          <ellipse cx="40" cy="50" rx="14" ry="12" fill={body} stroke={OUTLINE} strokeWidth="2" />
          <Leg x={32} fill={dark} />
          <Leg x={48} fill={dark} />
        </Frame>
      );
  }
}

export function DinoWinTrex({ className }: { className?: string }) {
  return <DinoCardIcon type="TREX" color="#ea580c" className={className ?? "w-24 h-24"} />;
}