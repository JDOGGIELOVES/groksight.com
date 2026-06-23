#!/usr/bin/env node
/**
 * Copy Bonga Bonk Miner treasury settings → GrokSight Vercel env file.
 *
 * Usage:
 *   node scripts/sync-bonk-miner-treasury.mjs
 *   node scripts/sync-bonk-miner-treasury.mjs --miner-dir C:\Users\geohi\bonga-bonk-miner
 *
 * Reads:  <miner>/.treasury/treasury-keypair.json
 * Writes: .groksight-vercel-env.txt  (gitignored — paste into Vercel)
 */
import { readFileSync, existsSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { Keypair } from '@solana/web3.js';
import bs58 from 'bs58';

const minerDir =
  process.argv.includes('--miner-dir')
    ? process.argv[process.argv.indexOf('--miner-dir') + 1]
    : resolve(process.env.USERPROFILE ?? process.env.HOME ?? '', 'bonga-bonk-miner');

const keyPath = join(minerDir, '.treasury', 'treasury-keypair.json');

if (!existsSync(keyPath)) {
  console.error(`\nTreasury key not found at:\n  ${keyPath}\n`);
  console.error('In Bonk Miner folder run: npm run treasury:setup');
  console.error('Or export manually: npm run treasury:export-key\n');
  process.exit(1);
}

const secret = Uint8Array.from(JSON.parse(readFileSync(keyPath, 'utf8')));
const kp = Keypair.fromSecretKey(secret);
const publicKey = kp.publicKey.toBase58();
const privateKeyB58 = bs58.encode(secret);

const BONGA_MINT = '7YoAymCyauHAXus3snMEKcLgRx546MrHuBW3EuUNKKQs';

const lines = [
  '# Paste these into Vercel → groksight.com → Settings → Environment Variables',
  '# Then redeploy. Mark BONGA_TREASURY_SECRET_KEY as Sensitive.',
  '',
  `NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta`,
  `NEXT_PUBLIC_BONGA_MINT_ADDRESS=${BONGA_MINT}`,
  `BONGA_MINT_ADDRESS=${BONGA_MINT}`,
  `NEXT_PUBLIC_BONGA_DECIMALS=9`,
  `BONGA_TOKEN_DECIMALS=9`,
  `NEXT_PUBLIC_TREASURY_PUBLIC_KEY=${publicKey}`,
  `TREASURY_PUBLIC_KEY=${publicKey}`,
  `BONGA_TREASURY_SECRET_KEY=${privateKeyB58}`,
  '',
  '# Optional: same key name Bonk Miner uses (GrokSight accepts either):',
  `# TREASURY_PRIVATE_KEY=${privateKeyB58}`,
  '',
  '# Optional: Helius RPC (copy from Bonk Miner Vercel if you have one):',
  '# SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY',
  '# NEXT_PUBLIC_SOLANA_RPC_URL=https://mainnet.helius-rpc.com/?api-key=YOUR_KEY',
  '',
];

const outPath = join(process.cwd(), '.groksight-vercel-env.txt');
writeFileSync(outPath, lines.join('\n'), 'utf8');

console.log('\n=== Bonk Miner treasury → GrokSight ===\n');
console.log('Treasury public:', publicKey);
console.log('$BONGA mint:      ', BONGA_MINT);
console.log('Network:          mainnet-beta');
console.log('\nVercel env file written to:');
console.log(outPath);
console.log('\nNext steps:');
console.log('  1. Open that file locally (do NOT commit it)');
console.log('  2. Vercel → groksight.com → Settings → Environment Variables');
console.log('  3. Add each line (name=value)');
console.log('  4. Redeploy groksight.com\n');