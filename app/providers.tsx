'use client';

import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { useCallback, useMemo } from 'react';
import { toast } from 'sonner';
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

  const onWalletError = useCallback((error: Error) => {
    const msg = error.message?.toLowerCase() ?? '';
    if (msg.includes('user rejected') || msg.includes('cancel')) {
      toast.info('Wallet connection cancelled');
      return;
    }
    toast.error('Wallet error', { description: error.message });
  }, []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect onError={onWalletError}>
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