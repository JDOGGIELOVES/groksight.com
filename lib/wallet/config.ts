import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { clusterApiUrl } from '@solana/web3.js';

/** Same network as Bonga Bonk Miner — mainnet by default */
const NETWORK_RAW = process.env.NEXT_PUBLIC_SOLANA_NETWORK ?? 'mainnet-beta';

export const WALLET_NETWORK: WalletAdapterNetwork =
  NETWORK_RAW === 'devnet'
    ? WalletAdapterNetwork.Devnet
    : NETWORK_RAW === 'testnet'
      ? WalletAdapterNetwork.Testnet
      : WalletAdapterNetwork.Mainnet;

export const WALLET_ENDPOINT =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ??
  process.env.SOLANA_RPC_URL ??
  clusterApiUrl(WALLET_NETWORK);

/** SPL mint for $BONGA — shared with Bonga Bonk Miner */
export const BONGA_MINT_ADDRESS =
  process.env.NEXT_PUBLIC_BONGA_MINT_ADDRESS ?? '7YoAymCyauHAXus3snMEKcLgRx546MrHuBW3EuUNKKQs';

export const BONGA_DECIMALS = Number(
  process.env.NEXT_PUBLIC_BONGA_DECIMALS ?? process.env.BONGA_TOKEN_DECIMALS ?? '9'
);

/** Bonk Miner treasury public key (for display / verification) */
export const TREASURY_PUBLIC_KEY =
  process.env.NEXT_PUBLIC_TREASURY_PUBLIC_KEY ?? '8w1KpwzpAttJAonNHohTyAhzcw4iYuCrQPhppPRw5ASb';

export const SUPPORTED_WALLETS = ['Phantom', 'Solflare'] as const;

export function shortenAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

export function formatSol(lamports: number): string {
  return (lamports / 1_000_000_000).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

function explorerClusterParam(): string {
  return WALLET_NETWORK === WalletAdapterNetwork.Mainnet ? '' : `?cluster=${WALLET_NETWORK}`;
}

export function getExplorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}${explorerClusterParam()}`;
}

export function getExplorerAddressUrl(address: string): string {
  return `https://explorer.solana.com/address/${address}${explorerClusterParam()}`;
}

export function isBongaMintConfigured(): boolean {
  return Boolean(BONGA_MINT_ADDRESS && BONGA_MINT_ADDRESS.length >= 32);
}