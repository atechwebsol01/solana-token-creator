import {
  Connection,
  PublicKey,
  Keypair,
  Transaction,
  SystemProgram,
  TransactionInstruction,
  TransactionSignature,
  LAMPORTS_PER_SOL,
  sendAndConfirmTransaction
} from '@solana/web3.js';
import {
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
  createInitializeMintInstruction,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
  getAssociatedTokenAddress,
  createSetAuthorityInstruction,
  AuthorityType,
  MintLayout
} from '@solana/spl-token';
import { Metaplex } from '@metaplex-foundation/js';
import { 
  createCreateMetadataAccountV3Instruction,
  DataV2
} from '@metaplex-foundation/mpl-token-metadata';
import { TokenFormData, CreatedToken, TokenCreationStatus, FeeStructure } from '../types/token.types';
import { uploadToIPFS, createAndUploadTokenMetadata } from './pinata.service';
import { 
  PLATFORM_FEE_WALLET, 
  fetchSolPrice, 
  TOKEN_CREATION_FEE_USD,
  solToLamports,
  getExplorerUrl
} from '../config/solana.config';

// Metaplex Token Metadata Program ID
const TOKEN_METADATA_PROGRAM_ID = new PublicKey("metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s");

/**
 * Calculate the fees required for token creation
 * @param connection - Solana connection
 * @returns Promise resolving to fee structure
 */
export const calculateTokenCreationFees = async (connection: Connection): Promise<FeeStructure> => {
  try {
    // Use getFeeForMessage API instead of getRecentBlockhash for fee calculation
    // First, create a simple message that's similar to a token creation transaction
    const payer = Keypair.generate().publicKey;
    const dummyKeypair = Keypair.generate();
    
    // Create a minimal transaction similar to what we'd use for token creation
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: payer,
        toPubkey: dummyKeypair.publicKey,
        lamports: 1000
      })
    );

    // Get the latest blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = payer;
    
    // Use the new method to get the fee
    const fee = await connection.getFeeForMessage(
      transaction.compileMessage(),
      'confirmed'
    );
    
    // If fee couldn't be determined, use a safe default
    const networkFee = fee.value !== null ? fee.value / LAMPORTS_PER_SOL : 0.000005;
    
    // Calculate platform fee ($100 equivalent in SOL)
    const solPrice = await fetchSolPrice();
    const platformFee = TOKEN_CREATION_FEE_USD / solPrice;
    
    return {
      networkFee,
      platformFee,
      totalFee: networkFee + platformFee
    };
  } catch (error) {
    console.error('Error calculating fees:', error);
    
    // Fallback to a safe estimate if the API call fails
    const solPrice = await fetchSolPrice();
    const platformFee = TOKEN_CREATION_FEE_USD / solPrice;
    const estimatedNetworkFee = 0.000005; // Safe estimate for network fee
    
    return {
      networkFee: estimatedNetworkFee,
      platformFee,
      totalFee: estimatedNetworkFee + platformFee
    };
  }
};

/**
 * Derive the metaplex metadata account address for a mint
 * @param mint - Mint address
 * @returns The metadata account address
 */
function findMetadataAddress(mint: PublicKey): PublicKey {
  const [metadataAddress] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'),
      TOKEN_METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    TOKEN_METADATA_PROGRAM_ID
  );
  return metadataAddress;
}

/**
 * Create a new token with platform fee
 * This is step 1: Create the token and mint initial supply
 * @param connection - Solana connection
 * @param payer - Public key of the payer
 * @param tokenData - Token creation data
 * @param signTransaction - Function to sign transactions
 * @param onProgress - Optional callback for progress updates
 * @param network - The Solana network to use (mainnet-beta, devnet, etc.)
 * @returns Promise resolving to created token info
 */
export const createToken = async (
  connection: Connection,
  payer: PublicKey,
  tokenData: TokenFormData,
  signTransaction: (transaction: Transaction) => Promise<Transaction>,
  onProgress?: (status: TokenCreationStatus, message: string, percentage: number) => void,
  network?: string
): Promise<CreatedToken> => {
  try {
    // Set initial progress
    onProgress?.(TokenCreationStatus.IDLE, `Preparing token creation on ${network || 'devnet'}...`, 0);
    
    // Upload image to IPFS if provided
    let metadataUri = '';
    if (tokenData.image) {
      try {
        onProgress?.(TokenCreationStatus.UPLOADING_IMAGE, 'Uploading token image...', 10);
        const ipfsHash = await uploadToIPFS(tokenData.image);
        
        // Create and upload metadata
        const metadata = {
          name: tokenData.name,
          symbol: tokenData.symbol,
          description: tokenData.description,
          image: `https://gateway.pinata.cloud/ipfs/${ipfsHash}`
        };
        
        const metadataHash = await createAndUploadTokenMetadata(metadata, ipfsHash);
        metadataUri = `https://gateway.pinata.cloud/ipfs/${metadataHash}`;
      } catch (imageError) {
        console.error('Error uploading image to IPFS:', imageError);
        onProgress?.(TokenCreationStatus.UPLOADING_IMAGE, 'Failed to upload image, continuing with default metadata...', 15);
        // Continue with a default metadata URI
        metadataUri = 'https://arweave.net/placeholder';
      }
    } else {
      // Use a placeholder URI if no image is provided
      metadataUri = 'https://arweave.net/placeholder';
    }
    
    // Calculate fees
    onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Calculating fees...', 20);
    const fees = await calculateTokenCreationFees(connection);
    
    // Create mint account
    const mintAccount = Keypair.generate();
    
    try {
      const mintRent = await connection.getMinimumBalanceForRentExemption(MintLayout.span);
      
      // Create transaction
      let transaction = new Transaction();
      
      // Add instruction to create mint account
      transaction.add(
        SystemProgram.createAccount({
          fromPubkey: payer,
          newAccountPubkey: mintAccount.publicKey,
          lamports: mintRent,
          space: MintLayout.span,
          programId: TOKEN_PROGRAM_ID
        })
      );
      
      // Add instruction to initialize mint
      transaction.add(
        createInitializeMintInstruction(
          mintAccount.publicKey,
          tokenData.decimals,
          payer,
          tokenData.enableFreeze ? payer : null,
          TOKEN_PROGRAM_ID
        )
      );
      
      // Add platform fee transfer
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: payer,
          toPubkey: PLATFORM_FEE_WALLET,
          lamports: solToLamports(fees.platformFee)
        })
      );
      
      // Get associated token account for the payer
      onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Creating token...', 40);
      const associatedTokenAccount = await getAssociatedTokenAddress(
        mintAccount.publicKey,
        payer,
        false,
        TOKEN_PROGRAM_ID,
        ASSOCIATED_TOKEN_PROGRAM_ID
      );
      
      // Create associated token account
      transaction.add(
        createAssociatedTokenAccountInstruction(
          payer,
          associatedTokenAccount,
          payer,
          mintAccount.publicKey,
          TOKEN_PROGRAM_ID,
          ASSOCIATED_TOKEN_PROGRAM_ID
        )
      );
      
      // If supply is greater than 0, mint tokens
      if (tokenData.supply > 0) {
        onProgress?.(TokenCreationStatus.MINTING_SUPPLY, 'Minting initial supply...', 60);
        
        // Calculate supply with decimals
        const supplyWithDecimals = BigInt(tokenData.supply * (10 ** tokenData.decimals));
        
        transaction.add(
          createMintToInstruction(
            mintAccount.publicKey,
            associatedTokenAccount,
            payer,
            supplyWithDecimals,
            [],
            TOKEN_PROGRAM_ID
          )
        );
      }
      
      // Handle authority settings
      if (tokenData.revokeMintAuthority) {
        onProgress?.(TokenCreationStatus.SETTING_AUTHORITIES, 'Revoking mint authority...', 80);
        transaction.add(
          createSetAuthorityInstruction(
            mintAccount.publicKey,
            payer,
            AuthorityType.MintTokens,
            null,
            [],
            TOKEN_PROGRAM_ID
          )
        );
      }
      
      // Get the latest blockhash for transaction
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = payer;
      
      // Partially sign with mint account
      transaction.partialSign(mintAccount);
      
      // Have the user sign the transaction
      onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Please approve the transaction in your wallet...', 85);
      transaction = await signTransaction(transaction);
      
      // Send the transaction
      onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Sending transaction...', 90);
      const mintSignature = await connection.sendRawTransaction(transaction.serialize());
      
      // Wait for confirmation
      onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Confirming transaction...', 95);
      await connection.confirmTransaction(mintSignature);

      // Now that the token is created, create the metadata in a separate transaction
      // Give the blockchain some time to process the mint transaction before attempting metadata
      onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Token created! Setting up metadata...', 96);

      // Wait at least 5 seconds before attempting to create metadata
      // This is important as the blockchain needs time to fully process the mint creation
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Create metadata for the token using Metaplex
      try {
        onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Creating token metadata with Metaplex...', 97);
        const metadataSignature = await createTokenMetadataWithMetaplex(
          connection,
          payer,
          mintAccount.publicKey,
          tokenData.name,
          tokenData.symbol,
          metadataUri,
          signTransaction
        );
        
        onProgress?.(TokenCreationStatus.COMPLETED, 'Token and metadata created successfully!', 100);
        console.log("Metadata transaction signature:", metadataSignature);
      } catch (metadataError) {
        console.error('Error creating token metadata with Metaplex:', metadataError);
        
        // Fallback to alternative methods if Metaplex approach fails
        try {
          onProgress?.(TokenCreationStatus.CREATING_TOKEN, 'Trying alternative metadata approach...', 98);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Additional delay
          
          const metadataSignature = await setTokenMetadata(
            connection,
            payer,
            mintAccount.publicKey,
            tokenData.name,
            tokenData.symbol,
            metadataUri,
            signTransaction
          );
          
          onProgress?.(TokenCreationStatus.COMPLETED, 'Token and metadata created with alternative method!', 100);
          console.log("Alternative metadata transaction signature:", metadataSignature);
        } catch (fallbackError) {
          console.error('All metadata creation methods failed:', fallbackError);
          onProgress?.(TokenCreationStatus.COMPLETED, 'Token created, but metadata creation failed. The token will appear as "Unknown Token" in explorers.', 100);
        }
      }
      
      // Return created token data
      const createdToken: CreatedToken = {
        address: mintAccount.publicKey.toString(),
        name: tokenData.name,
        symbol: tokenData.symbol,
        decimals: tokenData.decimals,
        supply: tokenData.supply,
        imageUrl: metadataUri,
        description: tokenData.description,
        hasMintAuthority: !tokenData.revokeMintAuthority,
        hasFreezeAuthority: tokenData.enableFreeze,
        createdAt: new Date().toISOString(),
        transactionId: mintSignature,
        network: network || 'devnet'
      };
      
      return createdToken;
      
    } catch (txError) {
      console.error('Transaction error:', txError);
      throw new Error(`Transaction failed: ${txError instanceof Error ? txError.message : String(txError)}`);
    }
  } catch (error) {
    console.error('Error creating token:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    onProgress?.(TokenCreationStatus.FAILED, `Token creation failed: ${errorMessage}`, 0);
    throw error;
  }
};

/**
 * Create token metadata using Metaplex SDK
 */
export const createTokenMetadataWithMetaplex = async (
  connection: Connection,
  payer: PublicKey,
  mint: PublicKey,
  name: string,
  symbol: string,
  uri: string,
  signTransaction: (transaction: Transaction) => Promise<Transaction>
): Promise<string> => {
  try {
    console.log("Creating token metadata for:", mint.toString());
    
    // Find metadata account PDA
    const [metadataAddress] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('metadata'),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mint.toBuffer(),
      ],
      TOKEN_METADATA_PROGRAM_ID
    );
    
    console.log(`Metadata address: ${metadataAddress.toString()}`);
    
    // Create metadata data structure
    const metadataData: DataV2 = {
      name,
      symbol,
      uri,
      sellerFeeBasisPoints: 0,
      creators: null,
      collection: null,
      uses: null
    };
    
    // Create the instruction using the Metaplex helper
    const createMetadataInstruction = createCreateMetadataAccountV3Instruction(
      {
        metadata: metadataAddress,
        mint: mint,
        mintAuthority: payer,
        payer: payer,
        updateAuthority: payer,
      },
      {
        createMetadataAccountArgsV3: {
          data: metadataData,
          isMutable: true,
          collectionDetails: null
        }
      }
    );
    
    // Create transaction with metadata instruction
    const transaction = new Transaction().add(createMetadataInstruction);
    
    // Add priority fee to increase chances of success
    transaction.add(
      ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: 100_000
      })
    );
    
    // Get recent blockhash and set fee payer
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = payer;
    
    // Sign and send transaction
    console.log("Requesting wallet signature for metadata...");
    const signedTx = await signTransaction(transaction);
    
    console.log("Sending metadata transaction...");
    const signature = await connection.sendRawTransaction(signedTx.serialize(), {
      skipPreflight: true,
      preflightCommitment: 'confirmed',
      maxRetries: 5
    });
    
    // Wait for confirmation with proper error handling
    console.log("Waiting for confirmation...");
    await connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight
    }, 'confirmed');
    
    console.log("Metadata creation successful with signature:", signature);
    return signature;
  } catch (error) {
    console.error("Token metadata creation failed:", error);
    throw error;
  }
};

/**
 * Set token metadata (step 2) - separate function to create metadata after token creation
 * This is a fallback approach using direct instruction construction
 */
export const setTokenMetadata = async (
  connection: Connection,
  payer: PublicKey,
  mint: PublicKey,
  name: string,
  symbol: string,
  uri: string,
  signTransaction: (transaction: Transaction) => Promise<Transaction>
): Promise<string> => {
  try {
    console.log("Starting alternative metadata creation for:", name);
    
    // Find metadata account PDA
    const [metadataAddress] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('metadata'),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mint.toBuffer(),
      ],
      TOKEN_METADATA_PROGRAM_ID
    );
    
    console.log(`Using metadata address: ${metadataAddress.toString()}`);
    
    // Try different discriminators - Metaplex versions have used various values
    // Including 0 (most current), 33, 34
    const discriminators = [0, 33, 34, 16];
    
    for (const discriminator of discriminators) {
      try {
        console.log(`Trying metadata instruction with discriminator: ${discriminator}`);
        
        // Create metadata instruction
        const metadataIx = createMetadataInstruction(
          metadataAddress,
          mint,
          payer,
          payer,
          name,
          symbol,
          uri,
          discriminator
        );
        
        // Create transaction with metadata instruction
        const transaction = new Transaction().add(metadataIx);
        
        // Set recent blockhash and fee payer
        const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = payer;
        
        // Add higher priority fee to increase chances of success
        transaction.instructions[0].keys.push({
          pubkey: payer,
          isSigner: true,
          isWritable: true,
        });
        
        // Sign transaction
        console.log("Requesting wallet signature for metadata...");
        const signedTx = await signTransaction(transaction);
        
        // Add a delay before sending (helps with transaction processing)
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Send transaction with preflight disabled
        console.log("Sending metadata transaction...");
        const signature = await connection.sendRawTransaction(signedTx.serialize(), {
          skipPreflight: true,
          preflightCommitment: 'confirmed',
          maxRetries: 5
        });
        
        // Wait for confirmation with timeouts and retries
        let confirmed = false;
        let retries = 0;
        const maxRetries = 5;
        
        while (!confirmed && retries < maxRetries) {
          try {
            console.log(`Confirming metadata transaction (attempt ${retries + 1})...`);
            await connection.confirmTransaction({
              signature,
              blockhash,
              lastValidBlockHeight
            }, 'confirmed');
            confirmed = true;
            console.log("Metadata transaction confirmed!");
            return signature;
          } catch (confirmError) {
            console.warn(`Confirmation attempt ${retries + 1} failed:`, confirmError);
            retries++;
            // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, 2000 * Math.pow(2, retries)));
          }
        }
        
        if (confirmed) {
          return signature;
        }
        
        throw new Error("Transaction confirmation timed out");
      } catch (err) {
        console.error(`Failed with discriminator ${discriminator}:`, err);
        // Continue to the next discriminator if this one failed
      }
    }
    
    // If we've exhausted all discriminators, try the alternative approach
    console.log("Attempting final alternative metadata creation approach...");
    try {
      return await createMetadataWithBase64Encoding(
        connection,
        payer,
        mint,
        name,
        symbol,
        uri,
        signTransaction
      );
    } catch (altError) {
      console.error("Alternative approach failed:", altError);
      throw new Error("Failed to create metadata with all available methods");
    }
  } catch (error) {
    console.error("Error setting token metadata:", error);
    throw error;
  }
};

/**
 * Create metadata instruction with specified discriminator
 */
function createMetadataInstruction(
  metadataAccount: PublicKey,
  mint: PublicKey,
  mintAuthority: PublicKey,
  payer: PublicKey,
  name: string,
  symbol: string,
  uri: string,
  instructionDiscriminator: number = 0
): TransactionInstruction {
  console.log(`Creating metadata instruction with discriminator ${instructionDiscriminator}`);
  console.log(`Name: ${name}, Symbol: ${symbol}, URI: ${uri}`);
  
  // The account keys required for the instruction
  const keys = [
    { pubkey: metadataAccount, isSigner: false, isWritable: true },
    { pubkey: mint, isSigner: false, isWritable: false },
    { pubkey: mintAuthority, isSigner: true, isWritable: false },
    { pubkey: payer, isSigner: true, isWritable: true },
    { pubkey: mintAuthority, isSigner: false, isWritable: false }, // Update authority (same as mint authority)
    { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
    { pubkey: new PublicKey('SysvarRent111111111111111111111111111111111'), isSigner: false, isWritable: false }
  ];

  // Create a metadata object
  const metadata = {
    name: name,
    symbol: symbol,
    uri: uri,
    sellerFeeBasisPoints: 0,
    creators: null,
    collection: null,
    uses: null
  };
  
  // Convert to JSON and create a buffer
  const metadataJSON = JSON.stringify(metadata);
  const metadataBuffer = Buffer.from(metadataJSON);
  
  // Prepare the instruction data
  // Format: (discriminator)(length of metadata)(metadata JSON)(is_mutable)
  const dataBuffer = Buffer.alloc(1 + 4 + metadataBuffer.length + 1);
  
  // Write discriminator
  dataBuffer.writeUInt8(instructionDiscriminator, 0);
  
  // Write length of metadata
  dataBuffer.writeUInt32LE(metadataBuffer.length, 1);
  
  // Write metadata JSON
  metadataBuffer.copy(dataBuffer, 5);
  
  // Write isMutable flag (1 = true)
  dataBuffer.writeUInt8(1, 5 + metadataBuffer.length);
  
  console.log(`Final instruction data size: ${dataBuffer.length} bytes`);
  
  return new TransactionInstruction({
    keys,
    programId: TOKEN_METADATA_PROGRAM_ID,
    data: dataBuffer
  });
}

/**
 * Alternative approach using base64 encoding for the data
 */
async function createMetadataWithBase64Encoding(
  connection: Connection,
  payer: PublicKey,
  mint: PublicKey,
  name: string,
  symbol: string,
  uri: string,
  signTransaction: (transaction: Transaction) => Promise<Transaction>
): Promise<string> {
  // Find metadata account PDA
  const [metadataAddress] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('metadata'),
      TOKEN_METADATA_PROGRAM_ID.toBuffer(),
      mint.toBuffer(),
    ],
    TOKEN_METADATA_PROGRAM_ID
  );
  
  // Create the metadata object
  const metadata = {
    name,
    symbol,
    uri,
    sellerFeeBasisPoints: 0,
    creators: null,
    collection: null,
    uses: null
  };
  
  // Convert to Base64 string
  const metadataStr = JSON.stringify(metadata);
  const metadataBase64 = Buffer.from(metadataStr).toString('base64');
  
  // Create data with base64-encoded metadata
  const dataStr = `{
    "createMetadataAccountArgsV3": {
      "data": {
        "name": "${name}",
        "symbol": "${symbol}",
        "uri": "${uri}",
        "sellerFeeBasisPoints": 0,
        "creators": null,
        "collection": null,
        "uses": null
      },
      "isMutable": true,
      "collectionDetails": null
    }
  }`;
  
  // Create buffer with a discriminator of 0 (CreateMetadataAccountV3)
  // Using concatenation instead of spread operator
  const discriminator = Buffer.from([0]);
  const dataStrBuffer = Buffer.from(dataStr);
  const dataBuffer = Buffer.concat([discriminator, dataStrBuffer]);
  
  // Create transaction with metadata instruction
  const instruction = new TransactionInstruction({
    keys: [
      { pubkey: metadataAddress, isSigner: false, isWritable: true },
      { pubkey: mint, isSigner: false, isWritable: false },
      { pubkey: payer, isSigner: true, isWritable: false },
      { pubkey: payer, isSigner: true, isWritable: true },
      { pubkey: payer, isSigner: false, isWritable: false },
      { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
      { pubkey: new PublicKey('SysvarRent111111111111111111111111111111111'), isSigner: false, isWritable: false }
    ],
    programId: TOKEN_METADATA_PROGRAM_ID,
    data: dataBuffer
  });
  
  const transaction = new Transaction().add(instruction);
  
  // Set recent blockhash and fee payer
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
  transaction.recentBlockhash = blockhash;
  transaction.feePayer = payer;
  
  // Sign and send the transaction
  const signedTx = await signTransaction(transaction);
  const signature = await connection.sendRawTransaction(signedTx.serialize(), {
    skipPreflight: true,
    preflightCommitment: 'confirmed',
    maxRetries: 5
  });
  
  await connection.confirmTransaction({
    signature,
    blockhash,
    lastValidBlockHeight
  }, 'confirmed');
  
  return signature;
}

/**
 * Revoke mint authority from a token
 * @param connection - Solana connection
 * @param payer - Public key of the payer
 * @param mint - Token mint address
 * @param signTransaction - Function to sign transactions
 * @param network - Optional network identifier
 * @returns Promise resolving to transaction signature
 */
export const revokeMintAuthority = async (
  connection: Connection,
  payer: PublicKey,
  mint: PublicKey,
  signTransaction: (transaction: Transaction) => Promise<Transaction>,
  network?: string
): Promise<string> => {
  try {
    console.log(`Revoking mint authority on ${network || 'devnet'} for token ${mint.toString()}`);
    
    const transaction = new Transaction().add(
      createSetAuthorityInstruction(
        mint,
        payer,
        AuthorityType.MintTokens,
        null,
        [],
        TOKEN_PROGRAM_ID
      )
    );
    
    // Get the latest blockhash for transaction 
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = payer;
    
    // Have the user sign the transaction
    const signedTransaction = await signTransaction(transaction);
    
    // Send the transaction
    const signature = await connection.sendRawTransaction(signedTransaction.serialize());
    
    // Wait for confirmation
    await connection.confirmTransaction(signature);
    
    return signature;
  } catch (error) {
    console.error('Error revoking mint authority:', error);
    throw error;
  }
};

/**
 * Revoke freeze authority from a token
 * @param connection - Solana connection
 * @param payer - Public key of the payer
 * @param mint - Token mint address
 * @param signTransaction - Function to sign transactions
 * @param network - Optional network identifier
 * @returns Promise resolving to transaction signature
 */
export const revokeFreezeAuthority = async (
  connection: Connection,
  payer: PublicKey,
  mint: PublicKey,
  signTransaction: (transaction: Transaction) => Promise<Transaction>,
  network?: string
): Promise<string> => {
  try {
    console.log(`Revoking freeze authority on ${network || 'devnet'} for token ${mint.toString()}`);
    
    const transaction = new Transaction().add(
      createSetAuthorityInstruction(
        mint,
        payer,
        AuthorityType.FreezeAccount,
        null,
        [],
        TOKEN_PROGRAM_ID
      )
    );
    
    // Get the latest blockhash for transaction
    const { blockhash } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = payer;
    
    // Have the user sign the transaction
    const signedTransaction = await signTransaction(transaction);
    
    // Send the transaction
    const signature = await connection.sendRawTransaction(signedTransaction.serialize());
    
    // Wait for confirmation
    await connection.confirmTransaction(signature);
    
    return signature;
  } catch (error) {
    console.error('Error revoking freeze authority:', error);
    throw error;
  }
};

/**
 * Get token data by mint address
 * @param connection - Solana connection
 * @param mintAddress - Token mint address
 * @param network - Optional network identifier
 * @returns Promise resolving to token data
 */
export const getTokenData = async (
  connection: Connection,
  mintAddress: string,
  network?: string
): Promise<any> => {
  try {
    console.log(`Getting token data on ${network || 'devnet'} for ${mintAddress}`);
    
    const mintPublicKey = new PublicKey(mintAddress);
    const mintInfo = await connection.getAccountInfo(mintPublicKey);
    
    if (!mintInfo) {
      throw new Error('Token not found');
    }
    
    const data = Buffer.from(mintInfo.data);
    const mintDataLayout = MintLayout.decode(data);
    
    // Try to get metadata if it exists
    let metadata = null;
    try {
      const metadataAddress = findMetadataAddress(mintPublicKey);
      const metadataInfo = await connection.getAccountInfo(metadataAddress);
      
      if (metadataInfo) {
        // If we want to parse the metadata, we'd need to decode it
        // This is a simplified approach
        metadata = {
          exists: true,
          address: metadataAddress.toString()
        };
      }
    } catch (metadataError) {
      console.error('Error fetching metadata:', metadataError);
    }
    
    return {
      address: mintAddress,
      supply: Number(mintDataLayout.supply) / (10 ** mintDataLayout.decimals),
      decimals: mintDataLayout.decimals,
      mintAuthority: mintDataLayout.mintAuthorityOption ? new PublicKey(mintDataLayout.mintAuthority).toString() : null,
      freezeAuthority: mintDataLayout.freezeAuthorityOption ? new PublicKey(mintDataLayout.freezeAuthority).toString() : null,
      isInitialized: mintDataLayout.isInitialized,
      hasMetadata: metadata !== null,
      metadataAddress: metadata?.address || null,
      network: network || 'devnet'
    };
  } catch (error) {
    console.error('Error getting token data:', error);
    throw error;
  }
};

/**
 * Checks if the user has enough balance to create a token
 * @param connection - Solana connection
 * @param payer - Public key of the payer
 * @param network - Optional network identifier
 * @returns Promise resolving to a boolean indicating if the user has enough balance
 */
export const hasEnoughBalanceForTokenCreation = async (
  connection: Connection,
  payer: PublicKey,
  network?: string
): Promise<boolean> => {
  try {
    console.log(`Checking balance on ${network || 'devnet'} for token creation`);
    
    const fees = await calculateTokenCreationFees(connection);
    const balance = await connection.getBalance(payer);
    const balanceInSol = balance / LAMPORTS_PER_SOL;
    
    // Add some buffer for transaction fees
    const requiredBalance = fees.totalFee + 0.01;
    
    return balanceInSol >= requiredBalance;
  } catch (error) {
    console.error('Error checking balance:', error);
    return false;
  }
};

/**
 * Get recent tokens created by an address
 * @param connection - Solana connection
 * @param owner - Public key of the owner
 * @param network - Optional network identifier
 * @returns Promise resolving to an array of token mints
 */
export const getRecentCreatedTokens = async (
  connection: Connection,
  owner: PublicKey,
  network?: string
): Promise<string[]> => {
  try {
    console.log(`Getting tokens created on ${network || 'devnet'} by ${owner.toString()}`);
    
    // This is a simplified implementation - in a real app, you might query a database
    // or use a more sophisticated way to track tokens created by a specific address
    
    const signatures = await connection.getSignaturesForAddress(owner, { limit: 100 });
    
    // Filter and process signatures to find token creation transactions
    // This is a placeholder - you would need to implement more logic to properly identify token creations
    const tokenMints: string[] = [];
    
    return tokenMints;
  } catch (error) {
    console.error('Error getting recent created tokens:', error);
    return [];
  }
};