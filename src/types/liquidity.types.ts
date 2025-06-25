import { PublicKey } from '@solana/web3.js';

export interface LiquidityPool {
  id: string;
  tokenAMint: string; // Token mint address
  tokenBMint: string; // Quote token mint address (usually SOL or a stablecoin)
  tokenASymbol: string;
  tokenBSymbol: string;
  tokenADecimals: number;
  tokenBDecimals: number;
  tokenAReserve: number;
  tokenBReserve: number;
  lpTokenMint: string;
  lpTokenSupply: number;
  feeRate: number;
  createdAt: number;
  apy?: number;
  volume24h?: number;
  price: number;
}

export interface LiquidityFormData {
  baseToken: string; // Token mint address
  quoteToken: string; // Quote token mint address (usually SOL or USDC)
  baseTokenAmount: number;
  quoteTokenAmount: number;
  slippageTolerance: number;
  initialPrice?: number;
  lpFeeRate?: number;
}

export enum LiquidityActionType {
  ADD = 'add',
  REMOVE = 'remove',
  CREATE_POOL = 'create_pool'
}

export interface LiquidityAction {
  type: LiquidityActionType;
  poolId?: string;
  baseTokenMint: string;
  quoteTokenMint: string;
  baseTokenAmount: number;
  quoteTokenAmount: number;
  lpTokenAmount?: number;
  slippageTolerance: number;
}

export interface LiquidityStats {
  totalValueLocked: number; // in USD
  volume24h: number; // in USD
  fees24h: number; // in USD
  apy: number; // Annual Percentage Yield as decimal (e.g., 0.12 for 12%)
}

export interface SwapRoute {
  inputMint: string;
  outputMint: string;
  pools: LiquidityPool[];
  expectedAmountOut: number;
  priceImpact: number;
  fee: number;
}

export interface PoolCreationFee {
  networkFee: number; // in SOL
  platformFee: number; // in SOL
  totalFee: number; // Sum of network and platform fees
}

export enum LiquidityPoolProvider {
  RAYDIUM = 'raydium',
  ORCA = 'orca',
  SERUM = 'serum'
}

export interface LiquidityPoolCreationProgress {
  status: 'pending' | 'creating_accounts' | 'initializing_pool' | 'completing' | 'completed' | 'failed';
  message: string;
  percentage: number;
  error?: string;
}

export interface UserLiquidityPosition {
  poolId: string;
  tokenASymbol: string;
  tokenBSymbol: string;
  tokenAAmount: number;
  tokenBAmount: number;
  lpTokenAmount: number;
  sharePercentage: number;
  valueUsd: number;
}