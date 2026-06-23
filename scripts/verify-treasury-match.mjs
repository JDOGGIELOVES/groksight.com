#!/usr/bin/env node
/** Verify Bonk Miner .treasury key matches GrokSight defaults (public key only). */
import { readFileSync } from 'fs';
import { join } from 'path';
import { Keypair } from '@solana/web3.js';

const minerKey = join(
  process.env.USERPROFILE ?? process.env.HOME ?? '',
  'bonga-bonk-miner',
  '.treasury',
  'treasury-keypair.json'
);

const expected = '8w1KpwzpAttJAonNHohTyAhzcw4iYuCrQPhppPRw5ASb';
const secret = Uint8Array.from(JSON.parse(readFileSync(minerKey, 'utf8')));
const pubkey = Keypair.fromSecretKey(secret).publicKey.toBase58();

console.log('Bonk Miner treasury:', pubkey);
console.log('GrokSight default:  ', expected);
console.log(pubkey === expected ? 'MATCH — same wallet' : 'MISMATCH — update config');