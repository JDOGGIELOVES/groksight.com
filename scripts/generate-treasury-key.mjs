#!/usr/bin/env node
/**
 * Generate a Solana treasury keypair for GrokSight $BONGA claims.
 *
 * Usage:
 *   node scripts/generate-treasury-key.mjs
 *
 * Copy the JSON array into Vercel → BONGA_TREASURY_SECRET_KEY (Sensitive).
 * NEVER commit the output to git. Fund this wallet on devnet before claims work.
 */
import { Keypair } from '@solana/web3.js';
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const kp = Keypair.generate();
const secretJson = JSON.stringify(Array.from(kp.secretKey));

console.log('\n=== GrokSight Treasury Wallet (DEVNET) ===\n');
console.log('Public address (fund this with devnet SOL + $BONGA):');
console.log(kp.publicKey.toBase58());
console.log('\nSecret key — paste into Vercel as BONGA_TREASURY_SECRET_KEY:');
console.log(secretJson);
console.log('\n⚠️  Save this somewhere safe. It is NOT stored in Vercel until you add it.\n');

const outPath = resolve(__dirname, '../.treasury-key.json');
writeFileSync(outPath, JSON.stringify({ publicKey: kp.publicKey.toBase58(), secretKey: Array.from(kp.secretKey) }, null, 2));
console.log(`Also saved locally to: ${outPath}`);
console.log('(.treasury-key.json is gitignored — delete after copying to Vercel)\n');