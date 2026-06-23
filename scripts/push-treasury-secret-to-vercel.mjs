#!/usr/bin/env node
/**
 * Push Bonk Miner treasury base58 secret to Vercel (never prints the key).
 * Usage: node scripts/push-treasury-secret-to-vercel.mjs
 */
import { readFileSync, existsSync } from 'fs';
import { join, resolve } from 'path';
import { spawnSync } from 'child_process';
import bs58 from 'bs58';

const minerDir = resolve(process.env.USERPROFILE ?? process.env.HOME ?? '', 'bonga-bonk-miner');
const keyPath = join(minerDir, '.treasury', 'treasury-keypair.json');

if (!existsSync(keyPath)) {
  console.error('Treasury keypair not found. Run npm run treasury:setup in Bonk Miner.');
  process.exit(1);
}

const secret = Uint8Array.from(JSON.parse(readFileSync(keyPath, 'utf8')));
const privateKeyB58 = bs58.encode(secret);

for (const env of ['production', 'preview']) {
  const rm = spawnSync('npx', ['vercel', 'env', 'rm', 'BONGA_TREASURY_SECRET_KEY', env, '--yes'], {
    stdio: 'inherit',
    shell: true,
  });
  if (rm.status !== 0) {
    console.warn(`Note: could not rm BONGA_TREASURY_SECRET_KEY (${env}) — may not exist yet`);
  }

  const add = spawnSync(
    'npx',
    ['vercel', 'env', 'add', 'BONGA_TREASURY_SECRET_KEY', env],
    { input: privateKeyB58 + '\n', stdio: ['pipe', 'inherit', 'inherit'], shell: true }
  );
  if (add.status !== 0) {
    console.error(`Failed to add BONGA_TREASURY_SECRET_KEY for ${env}`);
    process.exit(1);
  }
  console.log(`Updated BONGA_TREASURY_SECRET_KEY (${env})`);
}

console.log('\nDone. Redeploy: npx vercel --prod --yes\n');