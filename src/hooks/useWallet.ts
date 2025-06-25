import { useState, useEffect, useCallback } from 'react';
import { 
  Connection, 
  PublicKey, 
  Transaction, 
  SendOptions,
  LAMPORTS_PER_SOL,
  TransactionSignature
} from '@solana/web3.js';
import { 
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  LedgerWalletAdapter,
  CloverWalletAdapter,
  TorusWalletAdapter,
  AlphaWalletAdapter
} from '@solana/wallet-adapter-wallets';
import { WalletReadyState, WalletAdapter } from '@solana/wallet-adapter-base';
import { WalletContextState, WalletConnectionStatus } from '../types/wallet.types';
import { SOLANA_NETWORKS } from '../config/solana.config';
import { useNetwork } from '../context/NetworkContext';

// Define our extended wallet adapter type that includes the methods we need
interface ExtendedWalletAdapter extends WalletAdapter {
  signTransaction(transaction: Transaction): Promise<Transaction>;
  signAllTransactions(transactions: Transaction[]): Promise<Transaction[]>;
}

// Define the structure of our global wallet state
interface GlobalWalletState {
  connected: boolean;
  publicKey: PublicKey | null;
  balance: number;
  address: string;
}

// Define the listener type
type WalletStateListener = (state: GlobalWalletState) => void;

// Create a global state for wallet connection to ensure consistency across components
let _globalWalletState: GlobalWalletState = {
  connected: false,
  publicKey: null,
  balance: 0,
  address: ''
};

// Create a typed list of listeners
const walletStateListeners: WalletStateListener[] = [];

// Function to update global wallet state and notify listeners
const updateGlobalWalletState = (newState: Partial<GlobalWalletState>): void => {
  _globalWalletState = { ..._globalWalletState, ...newState };
  walletStateListeners.forEach(listener => listener(_globalWalletState));
};

/**
 * Custom hook for wallet functionality with global state management
 * @returns Wallet state and functions
 */
export const useWallet = (): WalletContextState => {
  const { network } = useNetwork();
  const [adapter, setAdapter] = useState<ExtendedWalletAdapter | null>(null);
  const [walletAdapters, setWalletAdapters] = useState<Record<string, ExtendedWalletAdapter>>({});
  
  // Use global wallet state to ensure consistency
  const [publicKey, setPublicKey] = useState<PublicKey | null>(_globalWalletState.publicKey);
  const [connected, setConnected] = useState<boolean>(_globalWalletState.connected);
  const [connectionStatus, setConnectionStatus] = useState<WalletConnectionStatus>(
    _globalWalletState.connected ? WalletConnectionStatus.CONNECTED : WalletConnectionStatus.DISCONNECTED
  );
  const [balance, setBalance] = useState<number>(_globalWalletState.balance);
  
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTransactionPending, setIsTransactionPending] = useState<boolean>(false);
  const [isSignaturePending, setIsSignaturePending] = useState<boolean>(false);

  // Create a connection based on the selected network
  const connection = new Connection(SOLANA_NETWORKS[network].endpoint, 'confirmed');

  // Subscribe to global wallet state changes
  useEffect(() => {
    const handleWalletStateChange = (state: GlobalWalletState) => {
      console.log("Global wallet state updated:", state);
      setPublicKey(state.publicKey);
      setConnected(state.connected);
      setConnectionStatus(state.connected ? WalletConnectionStatus.CONNECTED : WalletConnectionStatus.DISCONNECTED);
      setBalance(state.balance);
    };

    walletStateListeners.push(handleWalletStateChange);
    
    // Apply initial state
    handleWalletStateChange(_globalWalletState);
    
    return () => {
      const index = walletStateListeners.indexOf(handleWalletStateChange);
      if (index > -1) walletStateListeners.splice(index, 1);
    };
  }, []);

  // Initialize available wallets
  useEffect(() => {
    const initWallets = async () => {
      try {
        console.log("Initializing wallet adapters for network:", network);
        
        // Create wallet adapters
        const phantomAdapter = new PhantomWalletAdapter();
        const solflareAdapter = new SolflareWalletAdapter();
        const ledgerAdapter = new LedgerWalletAdapter();
        const cloverAdapter = new CloverWalletAdapter();
        const torusAdapter = new TorusWalletAdapter();
        const alphaAdapter = new AlphaWalletAdapter();
        
        // Store adapters by name for easy access - use type casting to ensure our extended type
        const adapters: Record<string, ExtendedWalletAdapter> = {
          'phantom': phantomAdapter as unknown as ExtendedWalletAdapter,
          'solflare': solflareAdapter as unknown as ExtendedWalletAdapter,
          'ledger': ledgerAdapter as unknown as ExtendedWalletAdapter,
          'clover': cloverAdapter as unknown as ExtendedWalletAdapter,
          'torus': torusAdapter as unknown as ExtendedWalletAdapter,
          'alpha': alphaAdapter as unknown as ExtendedWalletAdapter
        };
        
        setWalletAdapters(adapters);
        
        // Log available wallets
        console.log("Available wallet adapters:", 
          Object.entries(adapters).map(([name, adapter]) => ({
            name,
            readyState: adapter.readyState,
            installed: adapter.readyState === WalletReadyState.Installed
          }))
        );
        
        // Check if Phantom is installed globally
        const isPhantomInstalled = window.solana && window.solana.isPhantom;
        console.log("Is Phantom installed globally?", isPhantomInstalled);
        
        // Check if we should auto-connect to Phantom
        // Note: removed isConnected check since it's not in the window.solana type
        if (isPhantomInstalled && _globalWalletState.connected) {
          connectToPhantomDirectly();
        }
      } catch (error) {
        console.error("Error initializing wallet adapters:", error);
        setError("Failed to initialize wallet adapters");
      }
    };

    initWallets();

    // Clean up event listeners when component unmounts
    return () => {
      if (adapter) {
        adapter.disconnect().catch(console.error);
      }
    };
  }, [network]); // Reinitialize when network changes

  // Update balance when connected or when network changes
  useEffect(() => {
    const fetchBalance = async () => {
      if (connected && publicKey) {
        try {
          setIsLoading(true);
          const balanceResult = await connection.getBalance(publicKey);
          const solBalance = balanceResult / LAMPORTS_PER_SOL; // Convert lamports to SOL
          setBalance(solBalance);
          
          // Update global state
          updateGlobalWalletState({ 
            balance: solBalance
          });
        } catch (error) {
          console.error('Error fetching balance:', error);
          setError('Failed to fetch balance');
        } finally {
          setIsLoading(false);
        }
      } else {
        setBalance(0);
      }
    };

    fetchBalance();

    // Set up an interval to update the balance periodically
    const intervalId = setInterval(fetchBalance, 15000);
    return () => clearInterval(intervalId);
  }, [connected, publicKey, connection, network]); // Added network dependency

  // Set up event listeners when adapter changes
  useEffect(() => {
    if (!adapter) return;

    const onConnect = () => {
      console.log("Wallet connected event fired");
      if (adapter.publicKey) {
        const walletPublicKey = adapter.publicKey;
        setPublicKey(walletPublicKey);
        setConnected(true);
        setConnectionStatus(WalletConnectionStatus.CONNECTED);
        setError(null);
        
        // Update global state
        updateGlobalWalletState({ 
          connected: true, 
          publicKey: walletPublicKey,
          address: walletPublicKey.toString()
        });
      }
    };

    const onDisconnect = () => {
      console.log("Wallet disconnected event fired");
      setPublicKey(null);
      setConnected(false);
      setConnectionStatus(WalletConnectionStatus.DISCONNECTED);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: false, 
        publicKey: null,
        balance: 0,
        address: ''
      });
    };

    const onError = (error: Error) => {
      console.error('Wallet error:', error);
      setError(error.message);
      setConnectionStatus(WalletConnectionStatus.FAILED);
    };

    // Add event listeners
    adapter.on('connect', onConnect);
    adapter.on('disconnect', onDisconnect);
    adapter.on('error', onError);

    // Check if adapter is already connected
    if (adapter.connected && adapter.publicKey) {
      const walletPublicKey = adapter.publicKey;
      setPublicKey(walletPublicKey);
      setConnected(true);
      setConnectionStatus(WalletConnectionStatus.CONNECTED);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: true, 
        publicKey: walletPublicKey,
        address: walletPublicKey.toString()
      });
    }

    // Clean up event listeners when adapter changes
    return () => {
      adapter.off('connect', onConnect);
      adapter.off('disconnect', onDisconnect);
      adapter.off('error', onError);
    };
  }, [adapter]);

  /**
   * Connect to a specific wallet by adapter name
   * @param adapterName - Name of the wallet adapter to connect to
   */
  const connectToWallet = useCallback(async (adapterName: string) => {
    console.log(`Attempting to connect to ${adapterName} wallet on network ${network}`);
    
    try {
      // Reset state
      setConnectionStatus(WalletConnectionStatus.CONNECTING);
      setError(null);
      
      // Get the specified adapter
      const selectedAdapter = walletAdapters[adapterName];
      
      if (!selectedAdapter) {
        console.error(`Wallet adapter '${adapterName}' not found`);
        setError(`Wallet adapter '${adapterName}' not found`);
        setConnectionStatus(WalletConnectionStatus.FAILED);
        return;
      }
      
      // Set the current adapter
      setAdapter(selectedAdapter);
      
      // Connect to the wallet
      console.log(`Connecting to ${adapterName} wallet on ${network}...`);
      await selectedAdapter.connect();
      
      // The adapter's "connect" event will update the state
    } catch (error) {
      console.error(`Error connecting to ${adapterName} wallet:`, error);
      setError(error instanceof Error ? error.message : String(error));
      setConnectionStatus(WalletConnectionStatus.FAILED);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: false, 
        publicKey: null,
        balance: 0,
        address: ''
      });
    }
  }, [walletAdapters, network]);

  /**
   * Connect to wallet - either using specified adapter or the current one
   */
  const connect = useCallback(async (adapterName?: string) => {
    if (adapterName) {
      return connectToWallet(adapterName);
    }
    
    if (!adapter) {
      setError('No wallet adapter found');
      return;
    }

    try {
      setConnectionStatus(WalletConnectionStatus.CONNECTING);
      setError(null);
      await adapter.connect();
      
      // The adapter's "connect" event will update the state
    } catch (error) {
      console.error('Connection error:', error);
      setError(error instanceof Error ? error.message : String(error));
      setConnectionStatus(WalletConnectionStatus.FAILED);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: false, 
        publicKey: null,
        balance: 0,
        address: ''
      });
    }
  }, [adapter, connectToWallet]);

  /**
   * Disconnect from wallet
   */
  const disconnect = useCallback(async () => {
    if (!adapter) return;

    try {
      await adapter.disconnect();
      // Reset state will be handled by the onDisconnect event handler
    } catch (error) {
      console.error('Disconnection error:', error);
      setError(error instanceof Error ? error.message : String(error));
      
      // Force update global state even if disconnect fails
      updateGlobalWalletState({ 
        connected: false, 
        publicKey: null,
        balance: 0,
        address: ''
      });
    }
  }, [adapter]);

  /**
   * Connect directly to Phantom without using adapters
   */
  const connectToPhantomDirectly = useCallback(async () => {
    try {
      if (!window.solana || !window.solana.isPhantom) {
        setError("Phantom wallet is not installed!");
        setConnectionStatus(WalletConnectionStatus.FAILED);
        return;
      }
      
      console.log(`Connecting directly to Phantom on ${network}...`);
      setConnectionStatus(WalletConnectionStatus.CONNECTING);
      
      const resp = await window.solana.connect();
      const phantomPublicKey = new PublicKey(resp.publicKey.toString());
      
      console.log("Connected directly to Phantom:", phantomPublicKey.toString());
      setPublicKey(phantomPublicKey);
      setConnected(true);
      setConnectionStatus(WalletConnectionStatus.CONNECTED);
      setError(null);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: true, 
        publicKey: phantomPublicKey,
        address: phantomPublicKey.toString()
      });
      
      // Fetch balance
      try {
        const balanceResult = await connection.getBalance(phantomPublicKey);
        const solBalance = balanceResult / LAMPORTS_PER_SOL;
        setBalance(solBalance);
        
        // Update global state
        updateGlobalWalletState({ 
          balance: solBalance
        });
      } catch (balanceError) {
        console.error("Error fetching balance:", balanceError);
        // Don't set connection as failed just because balance fetch failed
      }
    } catch (err) {
      console.error(`Error connecting directly to Phantom on ${network}:`, err);
      setError(err instanceof Error ? err.message : String(err));
      setConnectionStatus(WalletConnectionStatus.FAILED);
      
      // Update global state
      updateGlobalWalletState({ 
        connected: false, 
        publicKey: null,
        balance: 0,
        address: ''
      });
    }
  }, [connection, network]);

  /**
   * Sign a transaction
   * @param transaction - Transaction to sign
   * @returns Signed transaction
   */
  const signTransaction = useCallback(
    async (transaction: Transaction): Promise<Transaction> => {
      if (!adapter) {
        throw new Error('Wallet not connected');
      }

      try {
        setIsSignaturePending(true);
        return await adapter.signTransaction(transaction);
      } catch (error) {
        console.error('Transaction signing error:', error);
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        setIsSignaturePending(false);
      }
    },
    [adapter]
  );

  /**
   * Sign multiple transactions
   * @param transactions - Transactions to sign
   * @returns Signed transactions
   */
  const signAllTransactions = useCallback(
    async (transactions: Transaction[]): Promise<Transaction[]> => {
      if (!adapter) {
        throw new Error('Wallet not connected');
      }

      try {
        setIsSignaturePending(true);
        return await adapter.signAllTransactions(transactions);
      } catch (error) {
        console.error('Multiple transactions signing error:', error);
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        setIsSignaturePending(false);
      }
    },
    [adapter]
  );

  /**
   * Send transaction
   * @param transaction - Transaction to send
   * @param options - Send options (optional)
   * @returns Transaction signature
   */
  const sendTransaction = useCallback(
    async (transaction: Transaction, options?: SendOptions): Promise<TransactionSignature> => {
      if (!adapter) {
        throw new Error('Wallet not connected');
      }

      try {
        setIsTransactionPending(true);
        // Make sure to use the connection with the current network
        return await adapter.sendTransaction(transaction, connection, options);
      } catch (error) {
        console.error('Transaction send error:', error);
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        setIsTransactionPending(false);
      }
    },
    [adapter, connection]
  );

  /**
   * Sign a message
   * @param message - Message to sign
   * @returns Signed message
   */
  const signMessage = useCallback(
    async (message: Uint8Array): Promise<Uint8Array> => {
      if (!adapter) {
        throw new Error('Wallet not connected');
      }

      // Check if wallet supports message signing
      if (!('signMessage' in adapter)) {
        throw new Error('Wallet does not support message signing');
      }

      try {
        setIsSignaturePending(true);
        // Use type assertion to handle the TypeScript error
        return await (adapter as any).signMessage(message);
      } catch (error) {
        console.error('Message signing error:', error);
        throw error instanceof Error ? error : new Error(String(error));
      } finally {
        setIsSignaturePending(false);
      }
    },
    [adapter]
  );

  return {
    wallet: adapter,
    connected,
    publicKey,
    balance,
    isLoading,
    error,
    connect,
    connectToPhantomDirectly,
    disconnect,
    signTransaction,
    signAllTransactions,
    sendTransaction,
    signMessage,
    isTransactionPending,
    isSignaturePending
  };
};

export default useWallet;