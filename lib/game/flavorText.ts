import type { GridLevelDef, GridLevelId } from '@/lib/gamification/gridProgression';
import type { SkinId } from '@/lib/gamification/types';
import type { WinResultWithGrid } from '@/lib/gamification/engine';

type FlavorLine = { grok?: string; bonga?: string; text?: string };

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatGrokBonga(line: FlavorLine): { title: string; description?: string } {
  if (line.text) return { title: line.text };
  if (line.grok && line.bonga) return { title: line.grok, description: line.bonga };
  return { title: line.grok ?? line.bonga ?? '…' };
}

const TIPS: Record<SkinId, FlavorLine[]> = {
  cosmic: [
    { grok: 'The Mnemonic Void only stabilizes when pairs agree.', bonga: 'Also: snacks help. I brought snacks.' },
    { text: 'Truth Streaks don\'t reset on hope — match clean, launch loud.' },
    { grok: 'House Attack Radio predates this realm. Do not question the playlist.', bonga: 'I tried. It won.' },
    { bonga: 'Duplicate a tile in your mind before you flip. That\'s free $BONGA energy.', grok: 'That is not how physics works.' },
    { text: 'Perfect games authorize Starship launches. Grok does not bluff.' },
    { grok: 'Mars Colony Outpost 7 pings players who unlock 8×8.', bonga: 'It\'s a job offer. Accept it.' },
  ],
  farm: [
    { bonga: 'Sir Clucks-a-Lot is watching your streak. No pressure.', grok: 'He is always watching.' },
    { text: 'The barn remembers kind flippers. The trough remembers generous winners.' },
    { grok: 'Animal Streaks reward patience — the goats approve of rhythm.', bonga: 'Goats approve of everything if you have carrots.' },
    { text: 'Daily eggs spawn at the Chicken Coop Vault. Bonga hid bonus coins in three of them. Probably.' },
    { bonga: 'Hayfield Grid Omega grows when you earn it. No shortcuts through my hay.' },
    { grok: 'Farm is the soft landing after cosmic velocity. Breathe here.' },
  ],
  cyberpunk: [
    { text: 'Rain on the board is noise. Matching is signal. Grok prefers signal.' },
    { bonga: 'Shop burns power Neon City. Your purchases literally glow.', grok: 'Thermodynamics with style.' },
    { text: 'Fast flips are taxi maneuvers — the city rewards reflex.' },
    { grok: 'Alley 7-Ghost opens for legends only. Allegedly.', bonga: 'I sell maps. Allegedly maps.' },
    { bonga: 'Mismatch dims noodles. Match restores lanterns. Eat noodles after.' },
    { text: 'Synth intensity rises with streaks. DJ Sally is listening.' },
  ],
  ocean: [
    { grok: 'GrokSub slows time during streaks so you can think.', bonga: 'I slow bubbles so they look prettier.' },
    { text: 'Whale accountants track your $BONGA. Be polite to turtles.' },
    { bonga: 'Ledger Trench gets deeper every grid tier. Deeper = richer.', grok: 'And darker. Bring patience.' },
    { text: 'Sonar pings on match are dolphins confirming your route.' },
    { grok: 'The Kraken Assist is a rumor.', bonga: 'The Kraken Assist is a feature.' },
    { text: 'Calm sessions still pay — the reef rewards memory, not panic.' },
  ],
  dino: [
    { bonga: 'Ledger the T-Rex says hi. He does not say it quietly.', grok: 'He is not my fault.' },
    { text: 'Volcanoes erupt on perfect games. Bonga insisted. Grok allowed.' },
    { grok: 'Do not click restore backup without reading the changelog.', bonga: '…Anyway, welcome to the Cretaceous.' },
    { text: 'Amber nests crack open after wins. That sound is $BONGA hatching.' },
    { bonga: 'Meteor showers build character.', grok: 'Meteor showers build frustration.' },
    { text: 'The Amber Oracle whispers once per perfect 8×8. Maybe.' },
  ],
  safari: [
    { grok: 'The Pride Mother watches starter grids. Respect the grasslands first.', bonga: 'I bribed her with $BONGA. Respect is cheaper.' },
    { text: 'Meerkat Ledger Rock tracks speed across the whole multiverse.' },
    { bonga: 'Thunderfall glows when the Full Safari Moon nears.', grok: 'We have not seen it yet. Keep trying.' },
    { text: 'Apex Ridge is 8×8 territory. Lions do not grade on a curve.' },
    { grok: 'Gorillas hoot when you hesitate. Motivational, theoretically.', bonga: 'It works on me.' },
    { text: 'Waterfall victories shower $BONGA mist. Wear metaphorical rain gear.' },
  ],
};

const START: Record<SkinId, FlavorLine[]> = {
  cosmic: [
    { grok: 'Board armed. Shuffle integrity: nominal.', bonga: 'Orange glow: maximum. Let\'s mint some memories.' },
    { text: 'Starship launch sequence begins when the last pair clicks.' },
  ],
  farm: [
    { grok: 'Barnyard grid online. Animal Streak meter: hungry.', bonga: 'Ducks are ready. Trough is thirsty.' },
    { text: 'Visit the farmyard — Grok brought the hat, Bonga brought the chaos.' },
  ],
  cyberpunk: [
    { grok: 'Holographic grid synced. Noodle district lanterns: hopeful.', bonga: 'Neon ash levels: spicy. Flip fast, look cool.' },
    { text: 'Rain optional. Matching mandatory.' },
  ],
  ocean: [
    { grok: 'GrokSub descending. Sonar: active.', bonga: 'Bubbles: armed. Whales: watching.' },
    { text: 'The reef remembers what you forget — prove it wrong.' },
  ],
  dino: [
    { grok: 'Temporal grid stable. Volcanoes: enthusiastic.', bonga: 'Ledger is parked outside. Try not to startle him.' },
    { text: 'Cretaceous clearance granted. Roar on match (optional).' },
  ],
  safari: [
    { grok: 'Savanna grid open. Documentary voice: engaged.', bonga: 'Meerkats placed bets on your first flip. No pressure.' },
    { text: 'Thunderfall is listening. Match like the jungle depends on it.' },
  ],
};

const WIN: Record<SkinId, FlavorLine[]> = {
  cosmic: [
    { grok: 'Orbital alignment confirmed.', bonga: '$BONGA released from the Mnemonic Belt!' },
    { text: 'Starship victory authorized — Grok is genuinely impressed.' },
    { bonga: 'I may have duplicated a bonus coin. Grok may pretend not to notice.' },
  ],
  farm: [
    { bonga: 'Harvest complete! The barn throws confetti hay.', grok: 'Animal Streak archived with pride.' },
    { text: 'Sir Clucks-a-Lot approves this clearing time.' },
    { grok: 'Perfect farmers tip the hat. You earned the tip.' },
  ],
  cyberpunk: [
    { text: 'Neon sync complete — city blocks rebooted in your honor.' },
    { bonga: 'Flying taxi victory lap queued.', grok: 'Noodle district: fully lit.' },
    { grok: 'Pattern recognized. Cyberpunk respects speed and recall.' },
  ],
  ocean: [
    { grok: 'Reef stabilized. Sonar choir: harmonized.', bonga: 'Bubbles delivered your $BONGA to the surface.' },
    { text: 'CFO Moby issued one approving bass note.' },
    { grok: 'Trench depth cleared. Deeper grids await when you\'re ready.' },
  ],
  dino: [
    { bonga: 'ERA SYNC! Volcano Array celebrates!', grok: 'Species catalog updated. Science thanks you.' },
    { text: 'Amber nest cracked — that sound was intentional.' },
    { grok: 'Ledger nodded. That is high praise from a T-Rex.' },
  ],
  safari: [
    { grok: 'Wild sync complete. Thunderfall ripples gold.', bonga: 'Meerkats updating your ledger entry now.' },
    { text: 'The savanna exhales — you matched every border dispute.' },
    { bonga: 'Pride Mother says you may return to Apex Ridge anytime.' },
  ],
};

const MISMATCH: Record<SkinId, FlavorLine[]> = {
  cosmic: [
    { grok: 'Signal noise. Observe, then recommit.', bonga: 'Even rockets miss the pad once. Flip again.' },
    { text: 'The void shrugged. Your Truth Streak pauses, not your destiny.' },
  ],
  farm: [
    { bonga: 'Those weren\'t twins. The goats judged silently.', grok: 'Animal Streak reset — barn still believes in you.' },
    { text: 'Mismatches are mud on boots. Wipe and continue.' },
  ],
  cyberpunk: [
    { text: 'Glitch in the matrix. Noodles dimmed artistically.' },
    { grok: 'Static, not failure.', bonga: 'Style points deducted. Cool points recoverable.' },
  ],
  ocean: [
    { grok: 'Current shifted. Breathe.', bonga: 'Shelly the crab auditor sighed. She\'ll survive.' },
    { text: 'Sonar echo wrong — dolphins suggest another look.' },
  ],
  dino: [
    { text: 'Meteor Choir sings one note of disappointment.' },
    { bonga: 'Ledger did not eat you. Count as win.', grok: 'Paradox rejected. Try again.' },
  ],
  safari: [
    { grok: 'Hesitation detected. Gorillas hooted.', bonga: 'Lion still waiting. So are we.' },
    { text: 'The jungle blinks. You blink back. Flip again.' },
  ],
};

const GRID_UNLOCK: Partial<Record<GridLevelId, Partial<Record<SkinId, FlavorLine>>>> = {
  '4x4': {
    cosmic: { grok: 'Lattice clearance: Tier II.', bonga: 'More stars, more $BONGA. Grok says merit. I say party.' },
    farm: { bonga: 'The barn expanded overnight!', grok: 'Fair county fair rules apply.' },
    cyberpunk: { text: 'New city block online — holograms doubled.' },
    ocean: { grok: 'Descended one reef terrace.', bonga: 'Whales upgraded your clearance.' },
    dino: { bonga: 'Fossil table cracked wider!', grok: 'Older species incoming.' },
    safari: { text: 'Grasslands mastered — Canopy Tribunal awaits.' },
  },
  '5x5': {
    cosmic: { grok: 'Starlink node density increased.', bonga: 'Grok calls it training. I call it payday.' },
    farm: { text: 'Hayfield terraces unlocked — more animals auditioned.' },
    cyberpunk: { bonga: 'Skyline gained altitude.', grok: 'Flip speed recommendations: higher.' },
    ocean: { text: 'Dolphin Gardens opened a new channel.' },
    dino: { grok: 'Volcano Array rumble: approving.', bonga: 'Bigger grid, bigger eggs.' },
    safari: { text: 'Meerkats nod — mid-tier savanna is yours.' },
  },
  '6x6': {
    cosmic: { text: 'Mars graduation track unlocked.' },
    farm: { bonga: 'Whole county fair mode!', grok: 'Trough treasury reinforced.' },
    cyberpunk: { grok: 'Megabuilding tier visible.', bonga: 'Neon billboards know your name now.' },
    ocean: { grok: 'Ledger Trench mid-depth.', bonga: 'Pressure up, payouts up.' },
    dino: { text: 'Cretaceous basin widening — Ledger approves.' },
    safari: { grok: 'Canopy Tribunal schedules your hearing.', bonga: 'You\'ll ace it.' },
  },
  '7x7': {
    cosmic: { grok: 'Deep-band telemetry unlocked.', bonga: 'Wormhole Annex rumors intensify.' },
    farm: { text: 'Barn cathedral scale — Grok\'s hat stays on.' },
    cyberpunk: { bonga: 'Alley 7-Ghost flickers on your map.', grok: 'Do not trust Bonga\'s map.' },
    ocean: { grok: 'Whale Ridge clearance granted.', bonga: 'Accountants cheer in bass.' },
    dino: { text: 'Amber Oracle stirs in her resin.' },
    safari: { text: 'Apex Ridge in sight — lions watch respectfully.' },
  },
  '8x8': {
    cosmic: { grok: 'Full orbital bandwidth.', bonga: 'Maximum void. Maximum $BONGA. Go legend.' },
    farm: { bonga: 'Harvest Moon Jackpot territory!', grok: 'Perfect runs may make Grok dance.' },
    cyberpunk: { text: 'Skyneedle summit grid — Shadow Duel Fridays await.' },
    ocean: { grok: 'Trench floor.', bonga: 'Kraken Assist: theoretically possible.' },
    dino: { grok: 'Amber Oracle may speak once.', bonga: 'I have a notebook ready.' },
    safari: { text: 'Full Safari Moon one step closer — Thunderfall listens.' },
  },
};

const THEME_UNLOCK: Partial<Record<SkinId, FlavorLine>> = {
  cyberpunk: { grok: 'Neon City border open.', bonga: 'Passage stamped. Rain shaders included free.' },
  ocean: { grok: 'GrokSub welcomes you to the Ledger Trench.', bonga: 'Bubbles! Whales! Accountants!' },
  dino: { bonga: 'Cretaceous restore authorized!', grok: '…Volcanoes included. Of course.' },
  safari: { grok: 'Savanna transit granted.', bonga: 'Meerkats already tracking your speed.' },
};

const LEVEL_UP: Record<SkinId, FlavorLine[]> = {
  cosmic: [{ grok: 'Level up — Starlink Lattice humming.', bonga: 'New card backs mean new flex.' }],
  farm: [{ bonga: 'Level up! Coop vault upgraded.', grok: 'Theme boost multiplier online.' }],
  cyberpunk: [{ text: 'Level up — neon ash budget increased.' }],
  ocean: [{ grok: 'Level up — reef honors your depth.', bonga: 'Bigger bubbles, bigger bonuses.' }],
  dino: [{ bonga: 'Level up! Amber nests deepen.', grok: 'Catalog expanded.' }],
  safari: [{ grok: 'Level up — documentary narrator impressed.', bonga: 'Meerkats raise your bid.' }],
};

export function getFlavorTip(skin: SkinId): { title: string; description?: string } {
  return formatGrokBonga(pick(TIPS[skin]));
}

export function getStartFlavor(skin: SkinId, config: GridLevelDef): { title: string; description?: string } {
  const line = formatGrokBonga(pick(START[skin]));
  return {
    title: `${config.label} · ${config.pairsLabel}`,
    description: line.description ? `${line.title} — ${line.description}` : line.title,
  };
}

export function getWinFlavor(
  skin: SkinId,
  result: WinResultWithGrid,
  finalMoves: number
): { title: string; description?: string } {
  const line = formatGrokBonga(pick(WIN[skin]));
  const stats = `+${result.bongaGained} $BONGA · +${result.xpGained} XP · ${finalMoves} moves${result.perfect ? ' · PERFECT' : ''}`;
  return {
    title: line.title,
    description: line.description ? `${line.description} ${stats}` : stats,
  };
}

export function getMismatchFlavor(skin: SkinId, counter: { current: number }): { title: string; description?: string } | null {
  counter.current += 1;
  if (counter.current % 3 !== 0) return null;
  return formatGrokBonga(pick(MISMATCH[skin]));
}

export function getGridUnlockFlavor(
  skin: SkinId,
  gridId: GridLevelId,
  level: GridLevelDef
): { title: string; description: string } {
  const lore = gridId !== '3x3' ? GRID_UNLOCK[gridId]?.[skin] : undefined;
  const line = lore ? formatGrokBonga(lore) : formatGrokBonga({ grok: `Grid unlocked: ${level.label}`, bonga: `${level.pairsLabel} — go deeper.` });
  return {
    title: `🔓 ${level.label} unlocked!`,
    description: line.description ? `${line.title} — ${line.description}` : line.title,
  };
}

export function getThemeUnlockFlavor(themeId: SkinId): { title: string; description: string } | null {
  const lore = THEME_UNLOCK[themeId];
  if (!lore) return null;
  const line = formatGrokBonga(lore);
  return {
    title: `Realm passage: ${themeId}!`,
    description: line.description ? `${line.title} — ${line.description}` : line.title,
  };
}

export function getLevelUpFlavor(skin: SkinId, level: number): { title: string; description?: string } {
  const line = formatGrokBonga(pick(LEVEL_UP[skin]));
  return {
    title: `Level ${level}!`,
    description: line.description ? `${line.title} — ${line.description}` : line.title,
  };
}