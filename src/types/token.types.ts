export interface TokenFormData {
    name: string;
    symbol: string;
    description: string;
    decimals: number;
    supply: number;
    image: File | null;
    enableFreeze: boolean;
    revokeMintAuthority: boolean;
    setFeeReceiver: boolean;
  }
  
  export interface TokenCreateOptions {
    revokeMintAuthority: boolean;
    enableFreeze: boolean;
    setFeeReceiver: boolean;
  }
  
  export interface TokenMetadata {
    name: string;
    symbol: string;
    description: string;
    image: string; // IPFS URI or URL
    attributes?: TokenAttribute[];
  }
  
  export interface TokenAttribute {
    trait_type: string;
    value: string | number;
  }
  
  export interface CreatedToken {
    address: string;
    name: string;
    symbol: string;
    decimals: number;
    supply: number;
    imageUrl: string;
    description: string;
    hasMintAuthority: boolean;
    hasFreezeAuthority: boolean;
    createdAt: string;
    transactionId: string;
    network?: string; // Add this line with the optional ? mark
  }
  
  export interface TokenBalance {
    mint: string;
    owner: string;
    amount: number;
    decimals: number;
  }
  
  export interface FeeStructure {
    networkFee: number; // in SOL
    platformFee: number; // in SOL - this is our $100 fee
    totalFee: number; // Sum of network and platform fees
  }
  
  export enum TokenCreationStatus {
    IDLE = 'idle',
    UPLOADING_IMAGE = 'uploading_image',
    CREATING_TOKEN = 'creating_token',
    MINTING_SUPPLY = 'minting_supply',
    SETTING_AUTHORITIES = 'setting_authorities',
    COMPLETED = 'completed',
    FAILED = 'failed'
  }
  
  export interface TokenCreationProgress {
    status: TokenCreationStatus;
    message: string;
    percentage: number;
    error?: string;
  }