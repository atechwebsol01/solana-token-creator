import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TokenForm from '../components/token/TokenForm';
import WalletConnect from '../components/wallet/WalletConnect';
import { useWallet } from '../context/WalletContext'; // Updated import
import { useNetwork } from '../context/NetworkContext';
import { createToken } from '../services/token.service';
import { getConnection } from '../config/solana.config';
import { TokenFormData, TokenCreationStatus, CreatedToken } from '../types/token.types';
import { ERROR_MESSAGES } from '../config/app.config';

const CreateToken: React.FC = () => {
  const { connected, publicKey, signTransaction } = useWallet();
  const { network } = useNetwork();
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [createdToken, setCreatedToken] = useState<CreatedToken | null>(null);
  const [progress, setProgress] = useState<{
    status: TokenCreationStatus;
    message: string;
    percentage: number;
  }>({
    status: TokenCreationStatus.IDLE,
    message: 'Ready to create token',
    percentage: 0
  });
  
  const navigate = useNavigate();
  
  // Log wallet connection state changes
  useEffect(() => {
    console.log("CreateToken: Wallet connection state:", { 
      connected, 
      publicKey: publicKey?.toString()
    });
  }, [connected, publicKey]);
  
  const handleCreateToken = async (formData: TokenFormData) => {
    console.log("Create token triggered. Wallet state:", { connected, publicKey: publicKey?.toString() });
    
    if (!connected || !publicKey) {
      console.error("Wallet connection check failed in handleCreateToken");
      setError(ERROR_MESSAGES.walletNotConnected);
      return;
    }
    
    setIsCreating(true);
    setError(null);
    setSuccess(false);
    
    try {
      const connection = getConnection(network);
      
      // Progress callback for token creation
      const handleProgress = (
        status: TokenCreationStatus,
        message: string,
        percentage: number
      ) => {
        setProgress({ status, message, percentage });
      };
      
      // Create the token
      const token = await createToken(
        connection,
        publicKey,
        formData,
        signTransaction,
        handleProgress,
        network
      );
      
      setCreatedToken(token);
      setSuccess(true);
      
    } catch (err: any) {
      console.error('Error creating token:', err);
      setError(err.message || ERROR_MESSAGES.tokenCreationFailed);
      setProgress({
        status: TokenCreationStatus.FAILED,
        message: `Token creation failed: ${err.message}`,
        percentage: 0
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  const handleCreateLiquidity = () => {
    if (createdToken) {
      navigate('/create-liquidity', {
        state: {
          tokenMint: createdToken.address,
          tokenName: createdToken.name,
          tokenSymbol: createdToken.symbol
        }
      });
    }
  };
  
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Create Solana SPL Token</h1>
          <p className="text-gray-600 max-w-3xl">
            Create your own token on the Solana blockchain in minutes. No coding required.
            Simply fill out the form below, confirm the transaction in your wallet, and your token will be ready to use.
          </p>
        </div>
        
        {/* Connection status indicator (for debugging) */}
        <div className="mb-4 p-3 bg-gray-100 rounded-lg text-sm">
          <p>Connection Status: <strong>{connected ? "Connected" : "Disconnected"}</strong></p>
          {publicKey && <p>Wallet Address: <strong>{publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}</strong></p>}
          <p>Network: <strong>{network}</strong></p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Wallet connection status */}
            {!connected && (
              <div className="mb-8 p-5 bg-white shadow-md rounded-lg border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-blue-700">Connect Your Wallet</h2>
                <p className="mb-5 text-gray-600">
                  Please connect your Solana wallet to create a token. You'll need SOL to pay for transaction fees
                  and token creation costs.
                </p>
                <WalletConnect />
              </div>
            )}
            
            {/* Success message */}
            {success && createdToken && (
              <div className="mb-8 p-6 bg-green-50 border border-green-200 rounded-lg shadow-md">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-green-100 rounded-full p-2">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="ml-3 text-2xl font-semibold text-green-800">
                    Token Created Successfully!
                  </h2>
                </div>
                
                <p className="text-green-700 mb-4">
                  Your token has been created on the Solana blockchain. You can now create a liquidity pool
                  to make it tradable.
                </p>
                
                <div className="bg-white p-4 rounded border border-green-200 mb-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 block">Token Name:</span>
                      <span className="font-medium">{createdToken.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Token Symbol:</span>
                      <span className="font-medium">{createdToken.symbol}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-gray-500 block">Token Address:</span>
                      <code className="bg-gray-100 p-1.5 rounded block overflow-x-auto text-xs sm:text-sm font-mono">
                        {createdToken.address}
                      </code>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Initial Supply:</span>
                      <span className="font-medium">{createdToken.supply.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Created:</span>
                      <span className="font-medium">{new Date(createdToken.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-green-100">
                    <a 
                      href={`https://explorer.solana.com/address/${createdToken.address}?cluster=${network === 'mainnet-beta' ? 'mainnet-beta' : network}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 flex items-center text-sm"
                    >
                      View on Solana Explorer
                      <svg className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <button 
                    onClick={handleCreateLiquidity}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    Create Liquidity Pool
                  </button>
                </div>
              </div>
            )}
            
            {/* Error message */}
            {error && (
              <div className="mb-8 p-5 bg-red-50 border border-red-200 rounded-lg shadow-md">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <h2 className="text-lg font-semibold text-red-800 mb-1">Error</h2>
                    <p className="text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Token creation form */}
            <TokenForm 
              onSubmit={handleCreateToken} 
              isCreating={isCreating} 
              progress={progress}
            />
          </div>
          
          {/* Information sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-lg shadow-md border border-gray-200 sticky top-24">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">About SPL Tokens</h3>
              
              <div className="space-y-4 text-sm text-gray-600">
                <p>
                  <strong>SPL tokens</strong> are digital assets that operate on the Solana blockchain. They're similar to ERC-20 tokens on Ethereum, but with faster transactions and lower fees.
                </p>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Common Uses:</h4>
                  <ul className="list-disc list-inside space-y-1 pl-2">
                    <li>Cryptocurrencies</li>
                    <li>Governance tokens</li>
                    <li>Utility tokens</li>
                    <li>Security tokens</li>
                    <li>NFT collections</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Key Features:</h4>
                  <ul className="list-disc list-inside space-y-1 pl-2">
                    <li>Fast transactions (65,000 TPS)</li>
                    <li>Low fees (fractions of a cent)</li>
                    <li>Configurable settings</li>
                    <li>Compatible with Solana wallets</li>
                    <li>Tradable on Solana DEXs</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">After Creation:</h4>
                  <ul className="list-disc list-inside space-y-1 pl-2">
                    <li>Create a liquidity pool to make your token tradable</li>
                    <li>Distribute tokens to your community</li>
                    <li>Add your token to wallets and marketplaces</li>
                    <li>Monitor your token in the dashboard</li>
                  </ul>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Once created, your token will appear in your connected wallet and our dashboard. You can then create a liquidity pool to enable trading.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateToken;