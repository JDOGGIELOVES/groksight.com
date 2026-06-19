import React from "react";

interface Props {
  type: string;
  color?: string;
  className?: string;
}

function SvgIcon({
  children,
  color,
  className,
}: {
  children: React.ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className ?? "w-14 h-14"}
      fill={color ?? "currentColor"}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/**
 * Species-accurate side-profile silhouettes — each icon matches its label.
 */
export function DinoCardIcon({ type, color, className }: Props) {
  const eye = "#1a2e14";

  switch (type) {
    case "GROK":
      return <span className={className ?? "text-5xl leading-none"}>🤖</span>;

    case "TREX":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M6 46c4-8 10-14 20-16 8-2 14 2 18 10 2 6 0 12-6 16-8 6-18 8-28 4-6-2-10-6-12-10-2-6 0-12 6-16 4-4 10-6 16-4 6 2 10 8 10 14 0 4-4 8-10 10z" />
          <path d="M38 20c8 0 14 6 16 14 1 4 0 8-2 12-4-8-8-14-14-16-4-2-8-2-10 0-2 4-2 8 0 10 2-6 4-12 6-20z" opacity="0.9" />
          <circle cx="48" cy="26" r="2.2" fill={eye} />
          <path d="M34 38c-1 3-1 6 1 8-1-3-1-6 1-8M38 38c0 3 1 6 3 8-1-3-2-6-3-8" opacity="0.75" />
          <path d="M4 44c-5 1-7 5-5 9 3-3 5-6 5-9z" />
        </SvgIcon>
      );

    case "TRICERA":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M8 44c2-6 8-10 16-10 2-10 10-18 20-16 8 2 12 10 12 18 0 6-4 10-10 12-8 2-16 0-22-4-6-4-8-10-6-16 2-6 8-10 14-8-6 0-12 4-16 10z" />
          <path d="M6 36c-8-2-12 2-10 8 3-3 7-5 10-5 3 0 5 2 6 4-5-2-8-4-10-7z" />
          <path d="M8 30 L4 20 M10 28 L6 16 M12 32 L10 18" stroke={color ?? "currentColor"} strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="16" cy="32" rx="9" ry="7" opacity="0.85" />
          <circle cx="20" cy="34" r="1.8" fill={eye} />
        </SvgIcon>
      );

    case "RAPTOR":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M10 48c6-12 16-18 26-16 10 2 16 10 16 20 0 6-4 10-10 12-10 2-20-2-26-10-4-6-4-12-2-16 2-4 6-6 10-4-6-2-12 0-14 4z" />
          <path d="M36 30c6-6 14-6 20 2 3 5 2 10-2 14-3-8-6-14-12-16-3-1-6 0-8 2-1 4 0 8 2 12 2-6 2-12 0-16z" />
          <circle cx="50" cy="34" r="2" fill={eye} />
          <path d="M22 46 L18 56 M26 46 L24 58" stroke={color ?? "currentColor"} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M8 46c-7 1-9 6-6 10 3-4 5-7 6-10z" opacity="0.85" />
        </SvgIcon>
      );

    case "STEGO":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M6 44c2-6 10-10 18-8 6-8 14-12 22-8 8 4 12 12 10 20-2 6-8 10-16 10-10 0-18-4-24-10-4-6-4-12 0-16 4-4 10-6 16-4-8 2-14 8-16 16z" />
          <path d="M20 30 L18 14 M24 28 L24 12 M28 30 L30 13 M32 32 L36 15 M36 34 L42 18 M44 36 L50 22" stroke={color ?? "currentColor"} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M52 38 L58 30 M54 40 L60 34 M56 42 L62 38" stroke={color ?? "currentColor"} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="12" cy="40" r="2" fill={eye} />
        </SvgIcon>
      );

    case "PTERO":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M32 34c-10-2-20-8-26-18-2-4 0-10 8-12 5-2 9 0 11 4 3-8 8-12 16-10 5 2 8 6 9 12 8-6 16-4 22 4 8 6 12 14 10 22-2 6-8 10-14 12-8 2-16 2-24 0-6-2-10-6-12-10-4 4-10 8-18 10-6 2-12 2-16 0-4-2-6-6-4-10 2-4 6-6 10-6 2-4 2-6 0z" />
          <path d="M34 24c3-8 8-12 14-10 4 1 6 4 7 8-5-3-10-3-14 0-2 2-4 4-5 6 2-2 4-4 8-4 2 0 4 2 4 5-2-3-4-5-8-5-3 0-5 2-6 5z" opacity="0.8" />
          <circle cx="40" cy="22" r="2" fill={eye} />
          <path d="M44 24 L50 22" stroke={eye} strokeWidth="1.5" strokeLinecap="round" />
        </SvgIcon>
      );

    case "BRACHIO":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M26 54c-2-6 0-12 6-14 4-14 8-24 12-32 2-6 4-10 6-12 2 3 2 8 0 14-2 6-4 12-6 18 6-10 12-18 18-22 6-4 12-4 16 2 4 6 4 14 0 20-4 6-12 8-20 6-8-2-14-8-16-16-2 6-4 12-8 16 2 4 6 6 10 4 4-2 6-6 6-10 0-4-2-6-4-6z" />
          <ellipse cx="16" cy="16" rx="6" ry="5" />
          <circle cx="18" cy="15" r="1.8" fill={eye} />
          <path d="M28 54 L28 60 M38 54 L38 60 M48 54 L48 60 M20 54 L20 60" stroke={color ?? "currentColor"} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        </SvgIcon>
      );

    case "ANKYLO":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M4 42c2-8 10-14 20-12 6-4 14-4 20 2 6 6 8 14 6 22-2 6-8 10-16 10-10 0-18-4-24-10-4-6-4-12 0-16 4-4 10-6 16-4-8 0-14 6-16 14-2-6 0-12 4-16 2-4 6-6 10-4-4-2-8-2-12 0-4 2-6 6-6 10z" />
          <path d="M12 36h4v4h-4zM20 34h4v4h-4zM28 34h4v4h-4zM36 36h4v4h-4zM42 38h4v4h-4z" opacity="0.45" />
          <circle cx="10" cy="40" r="2" fill={eye} />
          <ellipse cx="58" cy="38" rx="6" ry="5" />
        </SvgIcon>
      );

    case "SPINO":
      return (
        <SvgIcon color={color} className={className}>
          <path d="M8 46c4-10 14-16 24-14 10 2 16 10 18 20 0 6-4 10-10 12-10 2-20-2-26-10-4-6-4-12-2-16 2-4 6-6 10-4-8 2-14 8-16 16z" />
          <path d="M26 32 L28 6 L30 6 L32 6 L34 32 M28 10 L34 10 M27 16 L35 16 M26 22 L36 22 M26 28 L36 28" stroke={color ?? "currentColor"} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M38 32c6-2 10 0 14 6 2 5 1 10-3 14-2-8-2-14 2-18 2-3 5-4 8-2 2 5 2 10-1 14-3 4-8 6-12 4-4 0-8-2-10-6z" opacity="0.9" />
          <circle cx="48" cy="34" r="2" fill={eye} />
          <path d="M50 38c4 2 6 5 7 9" fill="none" stroke={color ?? "currentColor"} strokeWidth="2" strokeLinecap="round" />
        </SvgIcon>
      );

    case "FOSSIL":
      return <span className={className ?? "text-5xl leading-none"}>🦴</span>;

    case "FERN":
      return <span className={className ?? "text-5xl leading-none"}>🌿</span>;

    case "VOLCANO":
      return <span className={className ?? "text-5xl leading-none"}>🌋</span>;

    default:
      return <span className={className ?? "text-5xl leading-none"}>🦕</span>;
  }
}

/** T-Rex silhouette for win animation (matches T-Rex card). */
export function DinoWinTrex({ className }: { className?: string }) {
  return <DinoCardIcon type="TREX" color="#ea580c" className={className ?? "w-24 h-24"} />;
}