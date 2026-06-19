import fs from 'fs';

const skins = [
  { file: 'app/ocean/page.tsx', accent: 'OCEAN_ACCENT', chip: '#2dd4bf', toast: 'Match sea creatures. Clear the reef to claim rewards.', skin: 'ocean' },
  { file: 'app/dino/page.tsx', accent: 'DINO_ACCENT', chip: '#84cc16', toast: 'Match dinosaurs. Clear the jungle to earn rewards.', skin: 'dino' },
  { file: 'app/safari/page.tsx', accent: 'SAFARI_ACCENT', chip: '#10b981', toast: 'Match jungle wildlife. Clear the board to earn rewards.', skin: 'safari' },
];

const importBlock = `import { GridLevelSelector } from '@/components/gamification/GridLevelSelector';
import { GridProgressChip } from '@/components/gamification/GridProgressChip';
import { TitleGamificationHub } from '@/components/gamification/TitleGamificationHub';
import { useGamification } from '@/context/GamificationContext';
import { buildMemoryDeck } from '@/lib/game/memoryDeck';
import { GRID_LEVEL_BY_ID, type GridLevelId } from '@/lib/gamification/gridProgression';`;

for (const s of skins) {
  let c = fs.readFileSync(s.file, 'utf8');
  if (c.includes('GridLevelSelector')) {
    console.log('skip', s.file);
    continue;
  }
  c = c.replace(
    /import \{ TitleGamificationHub \} from '@\/components\/gamification\/TitleGamificationHub';\nimport \{ useGamification \} from '@\/context\/GamificationContext';/,
    importBlock
  );
  c = c.replace(/const DIFFICULTIES = \{[\s\S]*?\};\n\n/, '');
  c = c.replace(
    /const \{ onWin, cardBackClass, canStartGame \} = useGamification\(\);/,
    'const { onWin, cardBackClass, canStartGame, isGridUnlocked, getGridProgress } = useGamification();'
  );
  c = c.replace(
    /const \[difficulty, setDifficulty\] = useState<'easy' \| 'medium' \| 'hard'>\('easy'\);/,
    "const [gridLevelId, setGridLevelId] = useState<GridLevelId>('3x3');"
  );
  c = c.replace(
    /const generateCards = useCallback\(\(size: number\) => \{[\s\S]*?\}, \[\]\);\n\n  const startGame = useCallback\(\(diff: 'easy' \| 'medium' \| 'hard'\) => \{[\s\S]*?\}, \[generateCards, canStartGame\]\);/,
    `const generateCards = useCallback((levelId: GridLevelId) => {
    const level = GRID_LEVEL_BY_ID[levelId];
    return buildMemoryDeck(CARD_THEMES, level.pairs, (theme, id) => ({
      id,
      value: theme.value,
      flipped: false,
      matched: false,
    }));
  }, []);

  const startGame = useCallback((levelId: GridLevelId) => {
    const rate = canStartGame();
    if (!rate.allowed) {
      toast.info('Take a short break', { description: rate.reason });
      return;
    }
    if (!isGridUnlocked(levelId)) {
      const prog = getGridProgress(levelId);
      toast.info('Grid locked', {
        description: prog
          ? \`Win \${prog.level.label} \${prog.required} times to unlock \${prog.nextLevel?.label}.\`
          : 'Keep playing to unlock this grid.',
      });
      return;
    }
    const config = GRID_LEVEL_BY_ID[levelId];
    setGridLevelId(levelId);
    setCards(generateCards(levelId));
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setGameState('playing');
    toast.success(\`\${config.label} · \${config.pairsLabel}\`, {
      description: '${s.toast}',
    });
  }, [generateCards, canStartGame, isGridUnlocked, getGridProgress]);`
  );
  c = c.replace(
    /const pairs = DIFFICULTIES\[difficulty\]\.cards;\n      const result = onWin\(\{ moves: finalMoves, pairs, difficulty \}, '[^']+'\);/,
    `const level = GRID_LEVEL_BY_ID[gridLevelId];
      const result = onWin({ moves: finalMoves, pairs: level.pairs, gridLevelId }, '${s.skin}');`
  );
  c = c.replace(/}, \[moves, streak, difficulty, onWin\]\);/g, '}, [moves, streak, gridLevelId, onWin]);');
  c = c.replace(
    /const currentConfig = DIFFICULTIES\[difficulty\];\n  const progress = Math\.floor\(\(matches \/ currentConfig\.cards\) \* 100\);/,
    'const currentConfig = GRID_LEVEL_BY_ID[gridLevelId];\n  const progress = Math.floor((matches / currentConfig.pairs) * 100);'
  );
  c = c.replace(
    /<div className="flex flex-col sm:flex-row gap-3 justify-center mb-1[02]">[\s\S]*?<\/div>\n\n            <div className="mb-8 max-w-md mx-auto">/,
    `<GridLevelSelector
              accent={${s.accent}}
              selectedId={gridLevelId}
              onSelect={setGridLevelId}
              onStart={startGame}
            />

            <div className="mb-8 max-w-md mx-auto">`
  );
  c = c.replace(
    /<div className="text-right">\n                <div className="font-mono text-sm text-white\/50">MOVES \{moves\}<\/div>/,
    `<div className="text-right">
                <GridProgressChip levelId={gridLevelId} accentColor="${s.chip}" />
                <div className="font-mono text-sm text-white/50 mt-1">MOVES {moves}</div>`
  );
  c = c.replace(/repeat\(\$\{currentConfig\.size\}, 1fr\)/g, 'repeat(${currentConfig.cols}, 1fr)');
  c = c.replace(
    /CARD_THEMES\.find\(\(t\) => t\.value === card\.value\)!/g,
    "CARD_THEMES.find((t) => t.value === card.value.split('~')[0])!"
  );
  c = c.replace(/currentConfig\.cards/g, 'currentConfig.pairs');
  c = c.replace(/startGame\(difficulty\)/g, 'startGame(gridLevelId)');
  fs.writeFileSync(s.file, c);
  console.log('patched', s.file);
}