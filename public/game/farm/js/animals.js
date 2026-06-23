/**
 * GrokSight Animal Match — Farm animal deck + illustrated card art
 */

const ANIMALS = [
  { id: 'cow', name: 'Cow', emoji: '🐄', color: '#D4A574' },
  { id: 'dog', name: 'Dog', emoji: '🐕', color: '#E8A862' },
  { id: 'cat', name: 'Cat', emoji: '🐈', color: '#FFAB5C' },
  { id: 'frog', name: 'Frog', emoji: '🐸', color: '#5FD068' },
  { id: 'pig', name: 'Pig', emoji: '🐷', color: '#FFB3D9' },
  { id: 'chicken', name: 'Chicken', emoji: '🐔', color: '#FFE566' },
  { id: 'sheep', name: 'Sheep', emoji: '🐑', color: '#F8F8FF' },
  { id: 'horse', name: 'Horse', emoji: '🐴', color: '#C67C4E' },
  { id: 'duck', name: 'Duck', emoji: '🦆', color: '#FFE44D' },
  { id: 'goat', name: 'Goat', emoji: '🐐', color: '#E8E0D8' },
  { id: 'turkey', name: 'Turkey', emoji: '🦃', color: '#8B5E3C' },
  { id: 'rabbit', name: 'Rabbit', emoji: '🐰', color: '#FFD4E0' },
  { id: 'rooster', name: 'Rooster', emoji: '🐓', color: '#FF6B4A' },
  { id: 'donkey', name: 'Donkey', emoji: '🫏', color: '#B0B8C4' },
  { id: 'mouse', name: 'Mouse', emoji: '🐭', color: '#C8C0B8' },
  { id: 'owl', name: 'Owl', emoji: '🦉', color: '#A67C52' },
  { id: 'bee', name: 'Bee', emoji: '🐝', color: '#FFD43B' },
  { id: 'llama', name: 'Llama', emoji: '🦙', color: '#F5E6D0' },
];

const ART = {
  outline: '#3D4F5F',
  stroke: 3,
};

function svgWrap(body) {
  return `<svg viewBox="0 0 128 128" class="animal-art" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g>${body}</g></svg>`;
}

function eyes(lx, ly, rx, ry, r = 8) {
  const hl = (cx, cy) => `
    <circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="#fff" stroke="${ART.outline}" stroke-width="2"/>
    <circle cx="${cx + 1.5}" cy="${cy + 0.5}" r="${r * 0.58}" fill="#2D3436"/>
    <circle cx="${cx + 3}" cy="${cy - 2.5}" r="${r * 0.26}" fill="#fff"/>`;
  return hl(lx, ly) + hl(rx, ry);
}

function blush(lx, ly, rx, ry) {
  return `
    <ellipse cx="${lx}" cy="${ly}" rx="5" ry="3" fill="#FFB8C6" opacity="0.65"/>
    <ellipse cx="${rx}" cy="${ry}" rx="5" ry="3" fill="#FFB8C6" opacity="0.65"/>`;
}

function getAnimalSVG(animal) {
  const svgs = {
    cow: svgWrap(`
      <ellipse cx="64" cy="108" rx="34" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="78" rx="38" ry="30" fill="#E8C9A0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="78" rx="30" ry="22" fill="#D4A574"/>
      <ellipse cx="48" cy="72" rx="9" ry="11" fill="#5D4037" opacity="0.35"/>
      <ellipse cx="78" cy="76" rx="8" ry="10" fill="#5D4037" opacity="0.3"/>
      <ellipse cx="64" cy="48" rx="28" ry="24" fill="#E8C9A0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="48" rx="22" ry="19" fill="#D4A574"/>
      <ellipse cx="38" cy="32" rx="10" ry="12" fill="#E8C9A0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="90" cy="32" rx="10" ry="12" fill="#E8C9A0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="38" cy="32" rx="6" ry="8" fill="#FFB8C6" opacity="0.5"/>
      <ellipse cx="90" cy="32" rx="6" ry="8" fill="#FFB8C6" opacity="0.5"/>
      ${eyes(52, 46, 76, 46, 8)}
      <ellipse cx="64" cy="58" rx="12" ry="9" fill="#FFB8C6" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="60" cy="58" r="2" fill="#3D4F5F"/>
      <circle cx="68" cy="58" r="2" fill="#3D4F5F"/>
      ${blush(44, 54, 84, 54)}
      <path d="M58 64 Q64 68 70 64" stroke="${ART.outline}" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="42" y="100" width="10" height="16" rx="4" fill="#C49A6C" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="76" y="100" width="10" height="16" rx="4" fill="#C49A6C" stroke="${ART.outline}" stroke-width="2"/>
    `),

    dog: svgWrap(`
      <ellipse cx="64" cy="108" rx="30" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="76" rx="32" ry="26" fill="#F0C090" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="76" rx="26" ry="20" fill="#E8A862"/>
      <ellipse cx="64" cy="44" rx="26" ry="22" fill="#F0C090" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="44" rx="20" ry="17" fill="#E8A862"/>
      <ellipse cx="36" cy="50" rx="12" ry="18" fill="#D9954A" stroke="${ART.outline}" stroke-width="2" transform="rotate(-15 36 50)"/>
      <ellipse cx="92" cy="50" rx="12" ry="18" fill="#D9954A" stroke="${ART.outline}" stroke-width="2" transform="rotate(15 92 50)"/>
      ${eyes(52, 42, 76, 42, 7)}
      <ellipse cx="64" cy="54" rx="9" ry="7" fill="#3D4F5F"/>
      <ellipse cx="64" cy="62" rx="10" ry="8" fill="#FF8FAB" stroke="${ART.outline}" stroke-width="1.8"/>
      <path d="M64 68 Q58 76 52 72" stroke="#FF6B8A" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${blush(46, 50, 82, 50)}
      <path d="M50 96 L54 108 M70 96 L74 108" stroke="#D9954A" stroke-width="5" stroke-linecap="round"/>
    `),

    cat: svgWrap(`
      <ellipse cx="64" cy="108" rx="28" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="78" rx="28" ry="24" fill="#FFC47A" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="78" rx="22" ry="18" fill="#FFAB5C"/>
      <circle cx="64" cy="48" r="24" fill="#FFC47A" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="48" r="18" fill="#FFAB5C"/>
      <polygon points="40,30 34,10 50,26" fill="#FFAB5C" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="88,30 94,10 78,26" fill="#FFAB5C" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="42,28 38,14 48,24" fill="#FFB8C6" opacity="0.6"/>
      <polygon points="86,28 90,14 80,24" fill="#FFB8C6" opacity="0.6"/>
      ${eyes(52, 46, 76, 46, 7)}
      <ellipse cx="64" cy="56" rx="4" ry="3" fill="#FFB8C6"/>
      <path d="M48 56 L36 52 M48 60 L34 62 M80 56 L92 52 M80 60 L94 62" stroke="${ART.outline}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M58 62 Q64 66 70 62" stroke="${ART.outline}" stroke-width="2" fill="none"/>
      ${blush(44, 54, 84, 54)}
      <path d="M64 66 Q64 74 58 72" stroke="#FF8FAB" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    `),

    frog: svgWrap(`
      <ellipse cx="64" cy="108" rx="32" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="82" rx="36" ry="26" fill="#7AE582" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="82" rx="28" ry="20" fill="#5FD068"/>
      <ellipse cx="64" cy="82" rx="18" ry="8" fill="#4ABF5C" opacity="0.4"/>
      <circle cx="40" cy="44" r="20" fill="#7AE582" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="88" cy="44" r="20" fill="#7AE582" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="40" cy="44" r="14" fill="#fff" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="88" cy="44" r="14" fill="#fff" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="40" cy="46" r="8" fill="#2D3436"/>
      <circle cx="88" cy="46" r="8" fill="#2D3436"/>
      <circle cx="44" cy="40" r="3.5" fill="#fff"/>
      <circle cx="92" cy="40" r="3.5" fill="#fff"/>
      <ellipse cx="64" cy="68" rx="14" ry="5" fill="#4ABF5C" opacity="0.5"/>
      <path d="M52 76 Q64 84 76 76" stroke="#2D6A4F" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="78" rx="10" ry="6" fill="#5FD068" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="98" cy="78" rx="10" ry="6" fill="#5FD068" stroke="${ART.outline}" stroke-width="2"/>
      ${blush(50, 72, 78, 72)}
    `),

    pig: svgWrap(`
      <ellipse cx="64" cy="108" rx="32" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="76" rx="34" ry="28" fill="#FFD0E8" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="76" rx="27" ry="22" fill="#FFB3D9"/>
      <circle cx="64" cy="44" r="26" fill="#FFD0E8" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="44" r="20" fill="#FFB3D9"/>
      <ellipse cx="38" cy="52" rx="8" ry="12" fill="#FF9EC8" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="90" cy="52" rx="8" ry="12" fill="#FF9EC8" stroke="${ART.outline}" stroke-width="2"/>
      ${eyes(52, 40, 76, 40, 7)}
      <ellipse cx="64" cy="52" rx="14" ry="10" fill="#FF8FAB" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="58" cy="52" r="2.5" fill="#3D4F5F"/>
      <circle cx="70" cy="52" r="2.5" fill="#3D4F5F"/>
      <ellipse cx="64" cy="54" rx="5" ry="3" fill="#FF6B8A"/>
      ${blush(44, 48, 84, 48)}
      <path d="M58 60 Q64 66 70 60" stroke="${ART.outline}" stroke-width="2" fill="none"/>
      <path d="M88 72 Q96 64 100 72 Q96 80 88 72" fill="#FF9EC8" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M48 96 L52 106 M76 96 L80 106" stroke="#FF9EC8" stroke-width="4" stroke-linecap="round"/>
    `),

    chicken: svgWrap(`
      <ellipse cx="64" cy="108" rx="28" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="28" ry="22" fill="#FFF099" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="22" ry="17" fill="#FFE566"/>
      <circle cx="64" cy="48" r="22" fill="#FFF099" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="48" r="17" fill="#FFE566"/>
      <path d="M52 28 L64 12 L76 28 Z" fill="#FF4757" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M56 28 L64 18 L72 28" fill="#FF6B6B"/>
      <circle cx="64" cy="30" r="5" fill="#FF4757" stroke="${ART.outline}" stroke-width="1.5"/>
      ${eyes(56, 46, 72, 46, 5)}
      <path d="M76 50 L90 46 L82 56 Z" fill="#FF8C42" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 96 L62 108 M66 96 L70 108" stroke="#FF8C42" stroke-width="4" stroke-linecap="round"/>
      ${blush(50, 52, 78, 52)}
      <path d="M40 78 Q30 70 36 82" stroke="#FFE566" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M88 78 Q98 70 92 82" stroke="#FFE566" stroke-width="6" fill="none" stroke-linecap="round"/>
    `),

    sheep: svgWrap(`
      <ellipse cx="64" cy="108" rx="32" ry="6" fill="#000" opacity="0.08"/>
      <circle cx="64" cy="58" r="36" fill="#fff" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="40" cy="48" r="16" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="88" cy="48" r="16" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="64" cy="32" r="16" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="48" cy="68" r="14" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="80" cy="68" r="14" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="32" cy="62" r="12" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <circle cx="96" cy="62" r="12" fill="#fff" stroke="#E8E8F0" stroke-width="2"/>
      <ellipse cx="64" cy="58" rx="16" ry="14" fill="#4A4A5A" stroke="${ART.outline}" stroke-width="2"/>
      ${eyes(56, 54, 72, 54, 5)}
      <ellipse cx="64" cy="64" rx="6" ry="4" fill="#3D4F5F"/>
      ${blush(50, 60, 78, 60)}
      <rect x="48" y="92" width="8" height="14" rx="3" fill="#4A4A5A" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="72" y="92" width="8" height="14" rx="3" fill="#4A4A5A" stroke="${ART.outline}" stroke-width="2"/>
    `),

    horse: svgWrap(`
      <ellipse cx="64" cy="108" rx="32" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="66" cy="78" rx="32" ry="24" fill="#E0A878" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="66" cy="78" rx="25" ry="18" fill="#C67C4E"/>
      <ellipse cx="72" cy="42" rx="24" ry="20" fill="#E0A878" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="72" cy="42" rx="18" ry="15" fill="#C67C4E"/>
      <path d="M48 28 L40 8 L56 24 Z" fill="#8B5E3C" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M52 30 L46 16 L58 26" fill="#A0522D"/>
      <path d="M58 24 Q72 18 82 28 Q76 36 64 34" fill="#5D4037" stroke="${ART.outline}" stroke-width="2"/>
      ${eyes(64, 40, 80, 40, 6)}
      <ellipse cx="88" cy="46" rx="8" ry="5" fill="#FFB8C6" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M82 48 L92 44" stroke="${ART.outline}" stroke-width="2" stroke-linecap="round"/>
      ${blush(60, 46, 84, 46)}
      <rect x="48" y="96" width="8" height="16" rx="2" fill="#A0522D" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="72" y="96" width="8" height="16" rx="2" fill="#A0522D" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M90 72 L104 68 L100 78" fill="#5D4037" stroke="${ART.outline}" stroke-width="1.5"/>
    `),

    duck: svgWrap(`
      <ellipse cx="64" cy="108" rx="28" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="30" ry="22" fill="#FFF176" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="24" ry="17" fill="#FFE44D"/>
      <circle cx="64" cy="46" r="22" fill="#FFF176" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="46" r="17" fill="#FFE44D"/>
      ${eyes(56, 44, 72, 44, 6)}
      <path d="M74 48 L96 44 L86 56 Z" fill="#FF8C42" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M78 50 L92 47 L84 54" fill="#FF6B2B"/>
      ${blush(50, 50, 78, 50)}
      <ellipse cx="64" cy="98" rx="14" ry="5" fill="#FF8C42" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M36 76 Q24 68 30 80" stroke="#FFE44D" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M92 76 Q104 68 98 80" stroke="#FFE44D" stroke-width="5" fill="none" stroke-linecap="round"/>
    `),

    goat: svgWrap(`
      <ellipse cx="64" cy="108" rx="28" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="78" rx="28" ry="24" fill="#F5F0EA" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="78" rx="22" ry="18" fill="#E8E0D8"/>
      <ellipse cx="64" cy="46" rx="22" ry="20" fill="#F5F0EA" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="46" rx="17" ry="15" fill="#E8E0D8"/>
      <path d="M40 36 Q28 16 44 30" stroke="#C8BDB0" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M88 36 Q100 16 84 30" stroke="#C8BDB0" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M42 34 Q30 20 40 28" stroke="#A09080" stroke-width="3" fill="none"/>
      <path d="M86 34 Q98 20 88 28" stroke="#A09080" stroke-width="3" fill="none"/>
      ${eyes(54, 44, 74, 44, 6)}
      <ellipse cx="64" cy="54" rx="5" ry="4" fill="#3D4F5F"/>
      <path d="M58 60 L52 72 L64 66 L76 72 L70 60" fill="#D0C8C0" stroke="${ART.outline}" stroke-width="1.5"/>
      ${blush(46, 50, 82, 50)}
      <rect x="50" y="96" width="7" height="14" rx="2" fill="#A09080" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="71" y="96" width="7" height="14" rx="2" fill="#A09080" stroke="${ART.outline}" stroke-width="2"/>
    `),

    turkey: svgWrap(`
      <ellipse cx="64" cy="108" rx="30" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="30" ry="24" fill="#A67C52" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="24" ry="18" fill="#8B5E3C"/>
      <circle cx="64" cy="48" r="22" fill="#A67C52" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="48" r="17" fill="#8B5E3C"/>
      <path d="M64 20 Q52 8 64 4 Q76 8 64 20" fill="#FF4757" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="64" cy="28" rx="12" ry="6" fill="#FF6B6B" stroke="${ART.outline}" stroke-width="1.5"/>
      ${eyes(56, 46, 72, 46, 5)}
      <path d="M58 56 L52 68 Q64 64 76 68 L70 56" fill="#FF4757" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M20 72 Q8 56 16 44 Q28 52 24 68" fill="#5D4037" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M108 72 Q120 56 112 44 Q100 52 104 68" fill="#6D4C41" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M32 80 Q20 74 24 86" fill="#8B5E3C" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M96 80 Q108 74 104 86" fill="#8B5E3C" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M54 96 L58 108 M66 96 L70 108" stroke="#FF8C42" stroke-width="4" stroke-linecap="round"/>
    `),

    rabbit: svgWrap(`
      <ellipse cx="64" cy="108" rx="26" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="82" rx="26" ry="22" fill="#FFE8F0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="82" rx="20" ry="16" fill="#FFD4E0"/>
      <circle cx="64" cy="56" r="20" fill="#FFE8F0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="56" r="15" fill="#FFD4E0"/>
      <ellipse cx="48" cy="24" rx="10" ry="26" fill="#FFE8F0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="80" cy="24" rx="10" ry="26" fill="#FFE8F0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="48" cy="24" rx="6" ry="18" fill="#FFB8C6" opacity="0.5"/>
      <ellipse cx="80" cy="24" rx="6" ry="18" fill="#FFB8C6" opacity="0.5"/>
      ${eyes(56, 54, 72, 54, 6)}
      <ellipse cx="64" cy="62" rx="5" ry="4" fill="#FFB8C6" stroke="${ART.outline}" stroke-width="1.5"/>
      <rect x="60" y="64" width="3" height="5" rx="1" fill="#fff" stroke="${ART.outline}" stroke-width="1"/>
      <rect x="65" y="64" width="3" height="5" rx="1" fill="#fff" stroke="${ART.outline}" stroke-width="1"/>
      ${blush(48, 58, 80, 58)}
      <circle cx="90" cy="80" r="8" fill="#FFD4E0" stroke="${ART.outline}" stroke-width="2"/>
    `),

    rooster: svgWrap(`
      <ellipse cx="64" cy="108" rx="26" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="26" ry="22" fill="#FF8C69" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="20" ry="16" fill="#FF6B4A"/>
      <circle cx="64" cy="50" r="20" fill="#FF8C69" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="50" r="15" fill="#FF6B4A"/>
      <path d="M50 26 L64 8 L78 26 Z" fill="#FF4757" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M54 26 L64 14 L74 26" fill="#FF6B6B"/>
      ${eyes(56, 48, 72, 48, 5)}
      <path d="M74 50 L92 42" stroke="#FF8C42" stroke-width="3" stroke-linecap="round"/>
      <path d="M88 40 L96 38 L92 46 Z" fill="#FF8C42" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M40 72 Q28 64 34 78" stroke="#3D7DD6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M88 72 Q100 64 94 78" stroke="#3D7DD6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M54 96 L58 108 M66 96 L70 108" stroke="#FF8C42" stroke-width="4" stroke-linecap="round"/>
      ${blush(50, 54, 78, 54)}
    `),

    donkey: svgWrap(`
      <ellipse cx="64" cy="108" rx="30" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="78" rx="30" ry="24" fill="#D0D8E0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="78" rx="24" ry="18" fill="#B0B8C4"/>
      <ellipse cx="64" cy="46" rx="22" ry="20" fill="#D0D8E0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="46" rx="17" ry="15" fill="#B0B8C4"/>
      <ellipse cx="40" cy="36" rx="10" ry="22" fill="#D0D8E0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="88" cy="36" rx="10" ry="22" fill="#D0D8E0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="40" cy="36" rx="6" ry="14" fill="#FFB8C6" opacity="0.4"/>
      <ellipse cx="88" cy="36" rx="6" ry="14" fill="#FFB8C6" opacity="0.4"/>
      ${eyes(54, 44, 74, 44, 6)}
      <ellipse cx="64" cy="54" rx="8" ry="6" fill="#8E99A8" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M58 58 L52 68 L64 64 L76 68 L70 58" fill="#9AA4B2" stroke="${ART.outline}" stroke-width="1.5"/>
      ${blush(46, 50, 82, 50)}
      <rect x="50" y="96" width="8" height="14" rx="2" fill="#8E99A8" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="70" y="96" width="8" height="14" rx="2" fill="#8E99A8" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M30 68 L18 72" stroke="#B0B8C4" stroke-width="4" stroke-linecap="round"/>
    `),

    mouse: svgWrap(`
      <ellipse cx="64" cy="108" rx="24" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="24" ry="20" fill="#E0D8D0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="18" ry="14" fill="#C8C0B8"/>
      <circle cx="64" cy="54" r="18" fill="#E0D8D0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="54" r="14" fill="#C8C0B8"/>
      <circle cx="40" cy="36" r="16" fill="#E0D8D0" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="88" cy="36" r="16" fill="#E0D8D0" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="40" cy="36" r="10" fill="#FFB8C6" opacity="0.45"/>
      <circle cx="88" cy="36" r="10" fill="#FFB8C6" opacity="0.45"/>
      ${eyes(56, 52, 72, 52, 6)}
      <ellipse cx="64" cy="60" rx="5" ry="4" fill="#FFB8C6" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M52 62 L40 60 M52 66 L38 68 M76 62 L88 60 M76 66 L90 68" stroke="${ART.outline}" stroke-width="1.5" stroke-linecap="round"/>
      ${blush(48, 56, 80, 56)}
      <path d="M88 78 Q100 72 104 82" stroke="#C8C0B8" stroke-width="4" fill="none" stroke-linecap="round"/>
    `),

    owl: svgWrap(`
      <ellipse cx="64" cy="108" rx="28" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="78" rx="28" ry="30" fill="#C49A6C" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="78" rx="22" ry="24" fill="#A67C52"/>
      <path d="M36 68 Q24 56 30 44 Q40 52 36 68" fill="#C49A6C" stroke="${ART.outline}" stroke-width="2"/>
      <path d="M92 68 Q104 56 98 44 Q88 52 92 68" fill="#C49A6C" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="64" cy="48" r="28" fill="#C49A6C" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="48" r="22" fill="#A67C52"/>
      <circle cx="48" cy="46" r="14" fill="#fff" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="80" cy="46" r="14" fill="#fff" stroke="${ART.outline}" stroke-width="2"/>
      <circle cx="48" cy="48" r="7" fill="#2D3436"/>
      <circle cx="80" cy="48" r="7" fill="#2D3436"/>
      <circle cx="51" cy="44" r="3" fill="#fff"/>
      <circle cx="83" cy="44" r="3" fill="#fff"/>
      <path d="M58 28 L64 16 L70 28" fill="#A67C52" stroke="${ART.outline}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M64 56 L64 64" stroke="#FF8C42" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 64 L68 64 L64 70 Z" fill="#FF8C42" stroke="${ART.outline}" stroke-width="1.5"/>
      <path d="M48 58 Q40 54 44 50" stroke="#8B6914" stroke-width="2" fill="none"/>
      <path d="M80 58 Q88 54 84 50" stroke="#8B6914" stroke-width="2" fill="none"/>
      ${blush(40, 56, 88, 56)}
    `),

    bee: svgWrap(`
      <ellipse cx="64" cy="108" rx="26" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="68" rx="22" ry="18" fill="#FFE566" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <rect x="44" y="58" width="40" height="7" rx="2" fill="#2D3436"/>
      <rect x="44" y="70" width="40" height="7" rx="2" fill="#2D3436"/>
      <ellipse cx="64" cy="68" rx="16" ry="12" fill="#FFD43B"/>
      <circle cx="64" cy="40" r="18" fill="#FFE566" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <circle cx="64" cy="40" r="13" fill="#FFD43B"/>
      ${eyes(56, 38, 72, 38, 5)}
      <path d="M58 48 Q64 54 70 48" stroke="${ART.outline}" stroke-width="2" fill="none"/>
      ${blush(48, 44, 80, 44)}
      <ellipse cx="28" cy="62" rx="18" ry="10" fill="#B8E0FF" opacity="0.7" stroke="${ART.outline}" stroke-width="1.5" transform="rotate(-25 28 62)"/>
      <ellipse cx="100" cy="62" rx="18" ry="10" fill="#B8E0FF" opacity="0.7" stroke="${ART.outline}" stroke-width="1.5" transform="rotate(25 100 62)"/>
      <path d="M64 84 L64 96" stroke="#2D3436" stroke-width="2"/>
      <path d="M60 96 Q64 102 68 96" stroke="#2D3436" stroke-width="2" fill="none"/>
    `),

    llama: svgWrap(`
      <ellipse cx="64" cy="108" rx="26" ry="6" fill="#000" opacity="0.08"/>
      <ellipse cx="64" cy="80" rx="24" ry="26" fill="#FFF8F0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="80" rx="18" ry="20" fill="#F5E6D0"/>
      <ellipse cx="64" cy="40" rx="18" ry="22" fill="#FFF8F0" stroke="${ART.outline}" stroke-width="${ART.stroke}"/>
      <ellipse cx="64" cy="40" rx="13" ry="16" fill="#F5E6D0"/>
      <ellipse cx="50" cy="18" rx="6" ry="18" fill="#FFF8F0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="78" cy="18" rx="6" ry="18" fill="#FFF8F0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="50" cy="18" rx="3" ry="10" fill="#FFB8C6" opacity="0.45"/>
      <ellipse cx="78" cy="18" rx="3" ry="10" fill="#FFB8C6" opacity="0.45"/>
      ${eyes(56, 38, 72, 38, 6)}
      <ellipse cx="64" cy="48" rx="6" ry="5" fill="#D4C4B0" stroke="${ART.outline}" stroke-width="1.5"/>
      ${blush(48, 44, 80, 44)}
      <path d="M52 56 Q64 62 76 56" stroke="#C4B4A0" stroke-width="3" fill="none"/>
      <rect x="50" y="100" width="7" height="12" rx="2" fill="#D4C4B0" stroke="${ART.outline}" stroke-width="2"/>
      <rect x="71" y="100" width="7" height="12" rx="2" fill="#D4C4B0" stroke="${ART.outline}" stroke-width="2"/>
      <ellipse cx="64" cy="30" rx="14" ry="8" fill="#FFF8F0" stroke="#E8D8C8" stroke-width="1.5"/>
    `),
  };

  return svgs[animal.id] || `<span class="animal-emoji-fallback">${animal.emoji}</span>`;
}