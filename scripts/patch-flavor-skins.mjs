/**
 * Patches React skin pages with flavor text hooks and FlavorTip.
 */
import fs from 'fs';
import path from 'path';

const ROOT = path.join(process.cwd(), 'app');
const SKINS = [
  { id: 'cosmic', file: 'cosmic/page.tsx', accent: '#ff6b00' },
  { id: 'cyberpunk', file: 'cyberpunk/page.tsx', accent: '#ff2d95' },
  { id: 'ocean', file: 'ocean/page.tsx', accent: '#2dd4bf' },
  { id: 'dino', file: 'dino/page.tsx', accent: '#84cc16' },
  { id: 'safari', file: 'safari/page.tsx', accent: '#22c55e' },
];

for (const { id, file, accent } of SKINS) {
  const fp = path.join(ROOT, file);
  let src = fs.readFileSync(fp, 'utf8');

  if (!src.includes('useMemoryGameFlavor')) {
    src = src.replace(
      /import { GRID_LEVEL_BY_ID, type GridLevelId } from '@\/lib\/gamification\/gridProgression';/,
      `import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';\nimport { FlavorTip } from '@/components/game/FlavorTip';\nimport { useMemoryGameFlavor } from '@/hooks/useMemoryGameFlavor';`
    );

    src = src.replace(
      /const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification\(\);/,
      `const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification();\n  const { showStartFlavor, showWinFlavor, onMismatch, resetMismatchCounter } = useMemoryGameFlavor('${id}');`
    );

    src = src.replace(
      /setGameState\('playing'\);\n\n    toast\.success\(`\$\{config\.label\}[^`]+`[^;]+;/s,
      `setGameState('playing');\n    resetMismatchCounter();\n    showStartFlavor(levelId);`
    );

    src = src.replace(
      /toast\.success\(`[^`]*\$BONGA`[^;]+;/,
      'showWinFlavor(result, finalMoves);'
    );

    src = src.replace(
      /(setFlippedCards\(\[\]\);\s+setIsProcessing\(false\);\s+\}, \d+\);\s+\}\s+\}\s+, \[flippedCards)/,
      `$1`
    );
    // mismatch branch - add onMismatch before setTimeout in else
    src = src.replace(
      /(\} else \{\s+)(setTimeout\(\(\) => \{)/,
      `$1onMismatch();\n        $2`
    );

    src = src.replace(
      /(<GridLevelSelector)/,
      `<div className="max-w-md mx-auto mb-6">\n              <FlavorTip skin="${id}" accent="${accent}" />\n            </div>\n\n            $1`
    );

    src = src.replace(
      /<TitleGamificationHub accent=\{([A-Z_]+)\} \/>/,
      `<TitleGamificationHub accent={$1} skinId="${id}" />`
    );

    src = src.replace(
      /<BongaShopModal open=\{shopOpen\} onClose=\{\(\) => setShopOpen\(false\)\} accent=\{([A-Z_]+)\} \/>/,
      `<BongaShopModal open={shopOpen} onClose={() => setShopOpen(false)} accent={$1} skinId="${id}" />`
    );
  }

  fs.writeFileSync(fp, src);
  console.log('Patched', file);
}