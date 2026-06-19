import type { CardBackId } from './types';

export interface CardBackDef {
  id: CardBackId;
  name: string;
  description: string;
  cssClass: string;
}

export const CARD_BACKS: Record<CardBackId, CardBackDef> = {
  default: {
    id: 'default',
    name: 'Classic',
    description: 'The original GrokSight card face.',
    cssClass: '',
  },
  ember: {
    id: 'ember',
    name: 'Ember Core',
    description: 'Unlocked at Level 2.',
    cssClass: 'gs-cardback-ember',
  },
  neon: {
    id: 'neon',
    name: 'Neon Pulse',
    description: 'Unlocked at Level 5.',
    cssClass: 'gs-cardback-neon',
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora Veil',
    description: 'Unlocked at Level 8.',
    cssClass: 'gs-cardback-aurora',
  },
  void: {
    id: 'void',
    name: 'Void Lattice',
    description: 'Unlocked at Level 12.',
    cssClass: 'gs-cardback-void',
  },
  golden: {
    id: 'golden',
    name: 'Golden Streak',
    description: 'Reward for a 7-day login streak achievement.',
    cssClass: 'gs-cardback-golden',
  },
  holo: {
    id: 'holo',
    name: 'Holo Mastery',
    description: 'Reward for mastering every theme.',
    cssClass: 'gs-cardback-holo',
  },
  legendary: {
    id: 'legendary',
    name: 'Legendary Perfect',
    description: 'Perfect game in every skin.',
    cssClass: 'gs-cardback-legendary',
  },
  prism: {
    id: 'prism',
    name: 'Prism Shard',
    description: 'Shop exclusive — refracting crystal face.',
    cssClass: 'gs-cardback-prism',
  },
  plasma: {
    id: 'plasma',
    name: 'Plasma Grid',
    description: 'Shop exclusive — cyber plasma weave.',
    cssClass: 'gs-cardback-plasma',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Bloom',
    description: 'Shop exclusive — dark floral pattern.',
    cssClass: 'gs-cardback-midnight',
  },
  bonga_coin: {
    id: 'bonga_coin',
    name: 'BONGA Crest',
    description: 'Shop exclusive — official $BONGA crest.',
    cssClass: 'gs-cardback-bonga-coin',
  },
};

export function getCardBackClass(id: CardBackId): string {
  return CARD_BACKS[id]?.cssClass ?? '';
}