'use client';

import { Web3Provider } from '@/context/Web3Context';
import WalletConnectModal from '@/components/ui/WalletConnectModal';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Web3Provider>
      {children}
      <WalletConnectModal />
    </Web3Provider>
  );
}
