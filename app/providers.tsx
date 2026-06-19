'use client';

import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { useMemo } from 'react';
import { Toaster } from 'sonner';
import '@solana/wallet-adapter-react-ui/styles.css';
import { BackgroundMusicProvider } from '@/context/BackgroundMusicContext';
import { GamificationProvider } from '@/context/GamificationContext';
import { WALLET_ENDPOINT, WALLET_NETWORK } from '@/lib/wallet/config';

export function Providers({ children }: { children: React.ReactNode }) {
  const endpoint = WALLET_ENDPOINT;
  const wallets = useMemo(
    () => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network: WALLET_NETWORK })],
    []
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <GamificationProvider>
            <BackgroundMusicProvider>
              {children}
              <Toaster position="top-center" richColors closeButton />
            </BackgroundMusicProvider>
          </GamificationProvider>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
