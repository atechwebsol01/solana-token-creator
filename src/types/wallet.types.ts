import { WalletAdapter } from '@solana/wallet-adapter-base';
import { WalletContextState as BaseWalletContextState } from '@solana/wallet-adapter-react';
import { PublicKey, TransactionSignature } from '@solana/web3.js';
import { Transaction as SolanaTransaction } from '@solana/web3.js';

export interface WalletState {
  wallet: WalletAdapter | null;
  connected: boolean;
  publicKey: PublicKey | null;
  balance: number;
  isLoading: boolean;
  error: string | null;
}

export interface WalletContextState extends WalletState {
  connect: (adapterName?: string) => Promise<void>;
  connectToPhantomDirectly: () => Promise<void>; // New function to connect directly to Phantom
  disconnect: () => Promise<void>;
  signTransaction: (transaction: SolanaTransaction) => Promise<SolanaTransaction>;
  signAllTransactions: (transactions: SolanaTransaction[]) => Promise<SolanaTransaction[]>;
  sendTransaction: (transaction: SolanaTransaction) => Promise<TransactionSignature>;
  signMessage: (message: Uint8Array) => Promise<Uint8Array>;
  isTransactionPending: boolean;
  isSignaturePending: boolean;
}

export enum WalletConnectionStatus {
  DISCONNECTED = 'disconnected',
  CONNECTING = 'connecting',
  CONNECTED = 'connected',
  FAILED = 'failed'
}

export interface SolanaNetwork {
  name: string;
  endpoint: string;
  explorerUrl: string;
}

export interface TransactionInfo {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  fee: number;
  timestamp: number;
  description: string;
  signature: string;
}

export enum TransactionType {
  TOKEN_CREATION = 'token_creation',
  TOKEN_TRANSFER = 'token_transfer',
  LIQUIDITY_ADD = 'liquidity_add',
  LIQUIDITY_REMOVE = 'liquidity_remove',
  SWAP = 'swap',
  MINT = 'mint',
  BURN = 'burn',
  FREEZE = 'freeze',
  THAW = 'thaw',
  REVOKE_AUTHORITY = 'revoke_authority'
}

export enum TransactionStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  FAILED = 'failed'
}

export interface TokenAccount {
  pubkey: PublicKey;
  account: {
    mint: PublicKey;
    owner: PublicKey;
    amount: number;
    delegate: PublicKey | null;
    delegatedAmount: number;
    isInitialized: boolean;
    isFrozen: boolean;
    isNative: boolean;
    rentExemptReserve: number | null;
    closeAuthority: PublicKey | null;
  };
}

export interface FeeCalculationResult {
  networkFee: number; // in SOL
  platformFee: number; // in SOL (fixed at $100 equivalent)
  totalFee: number; // sum of both fees
  usdEquivalent: number; // USD equivalent of the total fee
  solPrice: number; // Current SOL price in USD
}