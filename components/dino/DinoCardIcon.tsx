import React from "react";

interface Props {
  type: string;
  color?: string;
  className?: string;
}

const OUTLINE = "#1a2e14";
const EYE_WHITE = "#fffef5";
const EYE_PUPIL = "#1a2e14";
const BELLY = "#fef3c7";

function CartoonFrame({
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
      {children}
    </svg>
  );
}

function Eye({ cx, cy, r = 3.2 }: { cx: number; cy: number; r?: number }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={EYE_WHITE} stroke={OUTLINE} strokeWidth="1.2" />
      <circle cx={cx + 0.8} cy={cy} r={r * 0.55} fill={EYE_PUPIL} />
      <circle cx={cx + 1.4} cy={cy - 0.6} r={r * 0.22} fill="#fff" />
    </>
  );
}

/** Cute cartoon dinosaurs — multi-color, clearly identifiable species. */
export function DinoCardIcon({ type, color, className }: Props) {
  const primary = color ?? "#84cc16";

  switch (type) {
    case "GROK":
      return (
        <CartoonFrame className={className} label="Grok Explorer">
          <rect x="22" y="38" width="36" height="28" rx="8" fill="#f97316" stroke={OUTLINE} strokeWidth="2" />
          <rect x="28" y="44" width="24" height="14" rx="4" fill="#fdba74" stroke={OUTLINE} strokeWidth="1.2" />
          <path d="M30 28 L40 18 L50 28 Z" fill="#365314" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <rect x="34" y="24" width="12" height="5" rx="2" fill="#4d7c0f" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="40" cy="48" r="9" fill="#fed7aa" stroke={OUTLINE} strokeWidth="1.5" />
          <Eye cx={36} cy={47} r={2.6} />
          <Eye cx={44} cy={47} r={2.6} />
          <rect x="54" y="42" width="10" height="8" rx="2" fill="#475569" stroke={OUTLINE} strokeWidth="1.2" />
          <circle cx="58" cy="46" r="3" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="62" cy="46" r="3" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1" />
          <path d="M26 58 L22 66 M34 66 L30 74 M46 66 L42 74 M54 58 L50 66" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "TREX":
      return (
        <CartoonFrame className={className} label="T-Rex">
          <path
            d="M8 58 C10 50 18 46 28 48 L34 42 C38 36 46 32 54 34 C62 36 66 42 64 50 C62 56 54 60 44 60 L38 64 C30 68 18 66 12 60 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M28 50 C32 54 38 56 44 54 L42 60 C36 62 30 60 26 56 Z" fill={BELLY} stroke={OUTLINE} strokeWidth="1.2" />
          <path
            d="M44 34 C52 28 64 26 70 32 C74 36 74 44 68 50 C64 54 56 54 50 48 L48 40 C46 36 44 34 44 34 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M58 38 L66 36 L64 44 L56 44 Z" fill="#fff" stroke={OUTLINE} strokeWidth="1" />
          <path d="M62 40 L68 38 L66 44 L60 44 Z" fill="#fff" stroke={OUTLINE} strokeWidth="1" />
          <path d="M66 42 L72 40" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" />
          <Eye cx={62} cy={36} r={3.4} />
          <path d="M48 52 L50 58 M52 52 L54 58" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
          <path d="M14 54 L10 50 M16 56 L12 54" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
          <path d="M10 58 C6 58 4 62 6 66" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "TRICERA":
      return (
        <CartoonFrame className={className} label="Triceratops">
          <ellipse cx="40" cy="52" rx="22" ry="14" fill={primary} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="54" rx="14" ry="8" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <path
            d="M18 46 C10 40 8 30 14 24 C20 18 30 20 34 28 L36 38 C32 44 24 48 18 46 Z"
            fill="#65a30d"
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M14 30 L8 18 M18 26 L14 14 M22 28 L20 12" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M52 36 L58 24 L62 36 Z" fill="#ca8a04" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M58 34 L64 22 L68 34 Z" fill="#eab308" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M64 36 L70 26 L74 38 Z" fill="#ca8a04" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="22" cy="32" r="2.5" fill="#fde047" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="30" cy="28" r="2.5" fill="#f97316" stroke={OUTLINE} strokeWidth="1" />
          <circle cx="38" cy="26" r="2.5" fill="#fde047" stroke={OUTLINE} strokeWidth="1" />
          <Eye cx={48} cy={40} r={3.2} />
          <path d="M12 56 L8 62 M18 58 L14 66 M26 58 L22 66 M34 58 L30 66" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "RAPTOR":
      return (
        <CartoonFrame className={className} label="Velociraptor">
          <path
            d="M12 54 C16 46 26 42 36 44 L42 38 C48 32 58 30 64 36 C68 40 68 48 62 54 C56 60 44 62 34 58 L28 62 C20 66 12 62 10 56 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M24 50 C30 54 38 54 44 50 L40 56 C34 58 28 56 24 52 Z" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <path
            d="M42 36 C50 28 62 26 68 32 C72 36 70 44 62 48 C56 50 48 46 44 40 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M44 28 L48 18 L52 26 L56 16 L58 28 Z" fill="#4ade80" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />
          <Eye cx={60} cy={36} r={3} />
          <path d="M18 54 L14 64" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 64 L10 68 L16 68 Z" fill="#94a3b8" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M26 56 L22 66" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M8 52 C4 54 4 58 8 60" fill="none" stroke={OUTLINE} strokeWidth="2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "STEGO":
      return (
        <CartoonFrame className={className} label="Stegosaurus">
          <path
            d="M10 56 C14 48 24 44 34 46 C40 40 50 38 58 42 C64 46 66 54 62 60 C56 66 42 68 30 64 L22 66 C14 68 8 62 10 56 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="24" cy="54" rx="10" ry="6" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <path d="M22 44 L20 28 L26 44 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M28 42 L28 22 L34 42 Z" fill="#fb923c" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M34 44 L36 24 L42 44 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 46 L44 30 L48 46 Z" fill="#fb923c" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M46 48 L52 34 L56 48 Z" fill="#f97316" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M58 50 L64 62 L68 54 L72 66" fill="none" stroke={OUTLINE} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M70 58 L76 52 L78 60" fill="#78716c" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />
          <Eye cx={16} cy={50} r={3} />
          <path d="M14 60 L10 66 M22 62 L18 70 M30 62 L26 70" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "PTERO":
      return (
        <CartoonFrame className={className} label="Pterodactyl">
          <path
            d="M8 44 C18 36 30 32 40 34 C50 32 62 36 72 44 C68 48 58 50 48 48 L40 52 C30 54 18 52 12 48 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M40 34 C44 28 50 26 56 28 C60 30 60 36 56 40 C52 42 46 40 42 36 Z" fill={primary} stroke={OUTLINE} strokeWidth="1.8" />
          <path d="M48 26 L52 14 L56 26 Z" fill="#f472b6" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <Eye cx={54} cy={32} r={2.8} />
          <path d="M58 34 L64 32" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M16 44 L4 30 L12 42 Z" fill="#7dd3fc" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M64 44 L76 30 L68 42 Z" fill="#7dd3fc" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 46 L14 56 L22 48 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" opacity="0.85" />
          <path d="M56 46 L66 56 L58 48 Z" fill="#38bdf8" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" opacity="0.85" />
        </CartoonFrame>
      );

    case "BRACHIO":
      return (
        <CartoonFrame className={className} label="Brachiosaurus">
          <path d="M28 58 L32 58 L36 58 L40 58" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
          <path d="M44 58 L48 58 L52 58" stroke={OUTLINE} strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="40" cy="52" rx="18" ry="10" fill={primary} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="54" rx="12" ry="6" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <path
            d="M34 48 C34 38 32 28 30 20 C28 14 24 10 20 12 C16 14 16 20 18 26 C20 32 24 38 28 44"
            fill="none"
            stroke={primary}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M34 48 C34 38 32 28 30 20 C28 14 24 10 20 12"
            fill="none"
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="18" cy="14" rx="8" ry="7" fill={primary} stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="18" cy="16" rx="5" ry="4" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <Eye cx={20} cy={13} r={2.6} />
          <path d="M12 16 C10 18 10 22 14 22" fill="none" stroke={OUTLINE} strokeWidth="1.5" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "ANKYLO":
      return (
        <CartoonFrame className={className} label="Ankylosaurus">
          <path
            d="M8 54 C10 46 18 42 28 44 C34 40 44 40 52 44 C60 48 64 56 60 62 C54 68 40 70 28 66 L18 66 C10 64 6 58 8 54 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="30" cy="54" rx="12" ry="7" fill="#a8a29e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="16" y="46" width="6" height="5" rx="1.5" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="24" y="44" width="6" height="5" rx="1.5" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="32" y="44" width="6" height="5" rx="1.5" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <rect x="40" y="46" width="6" height="5" rx="1.5" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <Eye cx={14} cy={50} r={3} />
          <circle cx="66" cy="50" r="8" fill="#78716c" stroke={OUTLINE} strokeWidth="2" />
          <circle cx="66" cy="50" r="4" fill="#57534e" stroke={OUTLINE} strokeWidth="1" />
          <path d="M12 60 L8 66 M20 62 L16 70 M28 62 L24 70" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "SPINO":
      return (
        <CartoonFrame className={className} label="Spinosaurus">
          <path
            d="M10 56 C14 48 24 44 34 46 L40 40 C48 34 58 34 64 40 C68 44 68 52 62 58 C54 64 40 66 28 62 L18 64 C10 64 6 60 10 56 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M24 52 C30 56 38 56 44 52 L40 58 C34 60 28 58 24 54 Z" fill={BELLY} stroke={OUTLINE} strokeWidth="1" />
          <path
            d="M38 38 C46 32 58 30 66 36 C70 40 70 48 64 52 C58 54 50 50 46 44 Z"
            fill={primary}
            stroke={OUTLINE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M30 40 L32 14 L34 14 L36 14 L38 40 Z" fill="#ef4444" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M32 18 L36 18 M31 24 L37 24 M30 30 L38 30 M29 36 L39 36" stroke="#fca5a5" strokeWidth="1.2" strokeLinecap="round" />
          <Eye cx={60} cy={40} r={3} />
          <path d="M64 44 L70 46" stroke={OUTLINE} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M14 56 L10 64 M22 58 L18 66" stroke={OUTLINE} strokeWidth="2.2" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "FOSSIL":
      return (
        <CartoonFrame className={className} label="Fossil">
          <ellipse cx="40" cy="58" rx="28" ry="10" fill="#92400e" stroke={OUTLINE} strokeWidth="2" />
          <ellipse cx="40" cy="54" rx="22" ry="8" fill="#b45309" stroke={OUTLINE} strokeWidth="1.5" />
          <path
            d="M28 48 C30 40 36 34 44 32 C52 30 58 36 58 44 C58 50 52 54 44 52 C38 50 32 52 28 48 Z"
            fill="#fde68a"
            stroke={OUTLINE}
            strokeWidth="1.8"
            opacity="0.5"
          />
          <path d="M32 50 L36 38 L40 50 L44 36 L48 50" fill="none" stroke="#e7e5e4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="36" cy="38" r="3" fill="#e7e5e4" stroke={OUTLINE} strokeWidth="1.2" />
          <circle cx="44" cy="36" r="3" fill="#e7e5e4" stroke={OUTLINE} strokeWidth="1.2" />
          <path d="M30 50 L26 56 M48 50 L52 56" stroke="#e7e5e4" strokeWidth="3" strokeLinecap="round" />
        </CartoonFrame>
      );

    case "FERN":
      return (
        <CartoonFrame className={className} label="Jungle Fern">
          <path d="M40 68 L40 36" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 58 C28 54 18 48 14 38 C22 44 32 48 40 50" fill="#22c55e" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 50 C52 46 62 40 66 30 C58 38 48 42 40 44" fill="#4ade80" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 42 C30 38 22 30 20 20 C28 28 36 34 40 36" fill="#16a34a" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M40 36 C50 32 58 24 60 14 C52 22 44 28 40 30" fill="#22c55e" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="40" cy="24" r="4" fill="#15803d" stroke={OUTLINE} strokeWidth="1.2" />
          <circle cx="38" cy="23" r="1" fill="#86efac" />
          <circle cx="42" cy="23" r="1" fill="#86efac" />
        </CartoonFrame>
      );

    case "VOLCANO":
      return (
        <CartoonFrame className={className} label="Volcano">
          <path d="M14 62 L32 28 L40 38 L48 24 L66 62 Z" fill="#78716c" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
          <path d="M30 62 L38 42 L46 62 Z" fill="#1c1917" stroke={OUTLINE} strokeWidth="1.5" strokeLinejoin="round" />
          <ellipse cx="38" cy="48" rx="6" ry="5" fill="#ef4444" stroke={OUTLINE} strokeWidth="1.2" />
          <ellipse cx="38" cy="50" rx="4" ry="3" fill="#fbbf24" />
          <path d="M34 32 C36 24 40 18 44 12 C42 20 40 26 38 32" fill="#f97316" stroke={OUTLINE} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M44 20 C48 14 54 10 58 6 C54 12 50 18 46 24" fill="#fde047" stroke={OUTLINE} strokeWidth="1" strokeLinejoin="round" opacity="0.9" />
          <circle cx="36" cy="47" r="1.2" fill={OUTLINE} />
          <circle cx="40" cy="47" r="1.2" fill={OUTLINE} />
          <path d="M35 51 Q38 53 41 51" fill="none" stroke={OUTLINE} strokeWidth="1" strokeLinecap="round" />
        </CartoonFrame>
      );

    default:
      return (
        <CartoonFrame className={className} label="Dinosaur">
          <ellipse cx="40" cy="48" rx="20" ry="16" fill={primary} stroke={OUTLINE} strokeWidth="2" />
          <Eye cx={46} cy={44} r={3.2} />
          <path d="M20 48 C14 44 12 52 18 56" fill={primary} stroke={OUTLINE} strokeWidth="1.8" />
        </CartoonFrame>
      );
  }
}

/** T-Rex for win animation — matches T-Rex card art. */
export function DinoWinTrex({ className }: { className?: string }) {
  return <DinoCardIcon type="TREX" color="#ea580c" className={className ?? "w-24 h-24"} />;
}