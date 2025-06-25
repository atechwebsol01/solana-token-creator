// src/config/app.config.ts
// Environment configurations
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
export const APP_URL = process.env.REACT_APP_URL || 'http://localhost:3000';
export const API_URL = process.env.REACT_APP_API_URL || 'https://api.example.com';

// Pinata IPFS configuration
export const PINATA_CONFIG = {
  apiKey: process.env.REACT_APP_PINATA_API_KEY || '',
  secretApiKey: process.env.REACT_APP_PINATA_SECRET_API_KEY || '',
  gatewayUrl: 'https://gateway.pinata.cloud/ipfs/'
};

// App branding and metadata
export const APP_CONFIG = {
  name: 'SolToken Creator',
  description: 'Create Solana SPL Tokens with ease',
  logoUrl: '/assets/logo.png',
  primaryColor: '#512da8',
  secondaryColor: '#311b92',
  accentColor: '#ff4081',
  contactEmail: 'support@soltokencreator.com',
  socialLinks: {
    twitter: 'https://twitter.com/soltokencreator',
    telegram: 'https://t.me/soltokencreator',
    discord: 'https://discord.gg/soltokencreator'
  }
};

// Feature flags
export const FEATURES = {
  tokenCreation: true,
  liquidityPools: true,
  dashboard: true,
  multipleWallets: true,
  tokenExplorer: true,
  darkMode: true,
  analytics: IS_PRODUCTION,
  tokenVerification: IS_PRODUCTION
};

// Validation settings
export const VALIDATION = {
  token: {
    nameMinLength: 2,
    nameMaxLength: 32,
    symbolMinLength: 2,
    symbolMaxLength: 8,
    descriptionMaxLength: 1000,
    maxSupply: Number.MAX_SAFE_INTEGER
  },
  image: {
    maxSizeBytes: 5 * 1024 * 1024, // 5MB
    acceptedFormats: ['image/png', 'image/jpeg', 'image/gif']
  }
};

// Token options
export const TOKEN_OPTIONS = {
  decimalOptions: [0, 2, 4, 6, 8, 9],
  defaultDecimals: 9,
  suggestedSupplies: [100, 1000, 10000, 1000000, 1000000000]
};

// Liquidity pool options
export const LIQUIDITY_OPTIONS = {
  defaultSlippage: 0.5, // 0.5%
  defaultFeeRate: 0.25, // 0.25%
  quoteTokens: [
    {
      symbol: 'SOL',
      name: 'Solana',
      mint: 'So11111111111111111111111111111111111111112'
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'
    }
  ]
};

// Error messages
export const ERROR_MESSAGES = {
  walletNotConnected: 'Please connect your wallet to continue',
  insufficientBalance: 'Insufficient balance to complete this action',
  transactionFailed: 'Transaction failed. Please try again',
  imageUploadFailed: 'Failed to upload image. Please try again',
  tokenCreationFailed: 'Failed to create token. Please check your inputs and try again',
  liquidityPoolFailed: 'Failed to create liquidity pool. Please try again',
  networkError: 'Network error. Please check your connection and try again'
};