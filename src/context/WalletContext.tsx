import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import useWalletHook from '../hooks/useWallet';
import { WalletContextState } from '../types/wallet.types';

// Create context with default values
const WalletContext = createContext<WalletContextState>({
  wallet: null,
  connected: false,
  publicKey: null,
  balance: 0,
  isLoading: false,
  error: null,
  connect: async () => {},
  connectToPhantomDirectly: async () => {},
  disconnect: async () => {},
  signTransaction: async (transaction) => { throw new Error('Not implemented'); },
  signAllTransactions: async (transactions) => { throw new Error('Not implemented'); },
  sendTransaction: async (transaction) => { throw new Error('Not implemented'); },
  signMessage: async (message) => { throw new Error('Not implemented'); },
  isTransactionPending: false,
  isSignaturePending: false
});

// Hook to use the wallet context
export const useWallet = () => useContext(WalletContext);

interface WalletProviderProps {
  children: React.ReactNode;
}

// Wallet Provider component that will wrap the app
export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  // Use the existing wallet hook
  const walletState = useWalletHook();
  
  // Log wallet state changes for debugging
  useEffect(() => {
    console.log("WalletContext: Wallet state changed:", { 
      connected: walletState.connected,
      publicKey: walletState.publicKey?.toString(),
      balance: walletState.balance
    });
  }, [walletState.connected, walletState.publicKey, walletState.balance]);

  // Memoize the wallet context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => walletState, [
    walletState.wallet,
    walletState.connected, 
    walletState.publicKey,
    walletState.balance,
    walletState.isLoading,
    walletState.error,
    walletState.isTransactionPending,
    walletState.isSignaturePending
  ]);

  return (
    <WalletContext.Provider value={contextValue}>
      {children}
    </WalletContext.Provider>
  );
};

export default WalletContext;