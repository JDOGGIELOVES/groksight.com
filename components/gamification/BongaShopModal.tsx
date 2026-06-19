'use client';

import React from 'react';
import { BongaShop } from './BongaShop';
import type { SkinId } from '@/lib/gamification/types';
import type { SkinAccent } from './TitleGamificationHub';

interface BongaShopModalProps {
  open: boolean;
  onClose: () => void;
  accent: SkinAccent;
  skinId?: SkinId;
}

export function BongaShopModal({ open, onClose, accent, skinId }: BongaShopModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="$BONGA Shop"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close shop"
      />
      <div
        className="relative w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border p-5 sm:p-6 shadow-2xl"
        style={{ borderColor: accent.border, background: 'rgba(8,12,24,0.97)' }}
      >
        <div className="flex items-center justify-between mb-4 sticky top-0 z-10 pb-2 bg-[rgba(8,12,24,0.97)]">
          <h2 className="text-lg font-semibold tracking-tight">
            <span style={{ color: accent.secondary }}>$BONGA</span> Shop
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full text-xs border border-white/20 hover:bg-white/10 transition"
          >
            Close
          </button>
        </div>
        <BongaShop accent={accent} compact skinId={skinId} />
      </div>
    </div>
  );
}