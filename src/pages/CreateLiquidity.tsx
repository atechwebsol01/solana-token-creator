import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LiquidityForm from '../components/liquidity/LiquidityForm';
import WalletConnect from '../components/wallet/WalletConnect';
import useWallet from '../hooks/useWallet';
import { useNetwork } from '../context/NetworkContext';
import { createPool } from '../services/liquidity.service';
import { getConnection } from '../config/solana.config';
import { LiquidityFormData } from '../types/liquidity.types';
import { ERROR_MESSAGES } from '../config/app.config';

interface LocationState {
  tokenMint?: string;
  tokenName?: string;
  tokenSymbol?: string;
}

const CreateLiquidity: React.FC = () => {
  const { connected, publicKey, signTransaction } = useWallet();
  const { network } = useNetwork();
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [poolId, setPoolId] = useState<string | null>(null);
  const [progress, setProgress] = useState<{
    status: string;
    message: string;
    percentage: number;
  }>({
    status: 'idle',
    message: 'Ready to create liquidity pool',
    percentage: 0
  });
  
  const location = useLocation();
  const state = location.state as LocationState;
  const selectedTokenMint = state?.tokenMint;
  const tokenName = state?.tokenName || 'your token';
  const tokenSymbol = state?.tokenSymbol;
  
  const navigate = useNavigate();
  
  const handleCreateLiquidityPool = async (formData: LiquidityFormData) => {
    if (!connected || !publicKey) {
      setError(ERROR_MESSAGES.walletNotConnected);
      return;
    }
    
    setIsCreating(true);
    setError(null);
    setSuccess(false);
    
    try {
      const connection = getConnection(network);
      
      // Progress callback for pool creation
      const handleProgress = (
        status: string,
        message: string,
        percentage: number
      ) => {
        setProgress({ status, message, percentage });
      };
      
      // Create the liquidity pool
      const newPoolId = await createPool(
        connection,
        publicKey,
        formData,
        signTransaction,
        handleProgress,
        network
      );
      
      setPoolId(newPoolId);
      setSuccess(true);
      
      // Navigate to dashboard after short delay
      setTimeout(() => {
        navigate('/dashboard', { 
          state: { 
            newPoolId,
            showSuccess: true 
          } 
        });
      }, 3000); // 3-second delay to show success message
      
    } catch (err: any) {
      console.error('Error creating liquidity pool:', err);
      setError(err.message || ERROR_MESSAGES.liquidityPoolFailed);
      setProgress({
        status: 'failed',
        message: `Liquidity pool creation failed: ${err.message}`,
        percentage: 0
      });
    } finally {
      setIsCreating(false);
    }
  };
  
  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Page header */}
        <div className="mb-8 text-center md:text-left">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">Create Liquidity Pool</h1>
          <p className="text-gray-600 max-w-3xl">
            Add liquidity to {tokenSymbol ? `${tokenName} (${tokenSymbol})` : tokenName} and enable trading on decentralized exchanges.
            This makes your token available for users to buy and sell on Solana DEXs.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Wallet connection status */}
            {!connected && (
              <div className="mb-8 p-5 bg-white shadow-md rounded-lg border border-gray-200">
                <h2 className="text-xl font-semibold mb-4 text-blue-700">Connect Your Wallet</h2>
                <p className="mb-5 text-gray-600">
                  Please connect your Solana wallet to create a liquidity pool. You'll need SOL to pay for transaction fees
                  and tokens to provide as liquidity.
                </p>
                <WalletConnect />
              </div>
            )}
            
            {/* Success message */}
            {success && poolId && (
              <div className="mb-8 p-6 bg-green-50 border border-green-200 rounded-lg shadow-md">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0 bg-green-100 rounded-full p-2">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="ml-3 text-2xl font-semibold text-green-800">
                    Liquidity Pool Created Successfully!
                  </h2>
                </div>
                
                <p className="text-green-700 mb-4">
                  Your liquidity pool has been created. You can now trade your tokens on supported exchanges.
                </p>
                
                <div className="bg-white p-4 rounded border border-green-200 mb-4">
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 block">Pool ID:</span>{' '}
                      <code className="bg-gray-100 p-1.5 rounded block overflow-x-auto text-xs sm:text-sm font-mono">
                        {poolId}
                      </code>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Token:</span>{' '}
                      <span className="font-medium">{tokenName} {tokenSymbol && `(${tokenSymbol})`}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Created:</span>{' '}
                      <span className="font-medium">{new Date().toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-green-100">
                    <a 
                      href={`https://explorer.solana.com?cluster=${network === 'mainnet-beta' ? 'mainnet-beta' : network}`}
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
                
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-3">
                    Redirecting to dashboard in a few seconds...
                  </p>
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    Go to Dashboard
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
            
            {/* Liquidity pool creation form */}
            <div className="bg-white shadow-md rounded-lg p-6 md:p-8">
              <LiquidityForm 
                onSubmit={handleCreateLiquidityPool} 
                isCreating={isCreating} 
                progress={progress}
                selectedTokenMint={selectedTokenMint}
              />
            </div>
          </div>
          
          {/* Information sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-5 rounded-lg shadow-md border border-gray-200 sticky top-24">
              <h3 className="text-lg font-semibold mb-4 text-gray-900">About Liquidity Pools</h3>
              
              <div className="space-y-4 text-sm text-gray-600">
                <p>
                  <strong>What is a Liquidity Pool?</strong> A liquidity pool is a collection of funds locked in a smart contract.
                  It facilitates decentralized trading by allowing users to trade tokens without requiring a traditional buyer and seller.
                </p>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">How it works:</h4>
                  <p className="mb-2">When you create a liquidity pool, you deposit an equal value of two tokens. Traders can then swap between these tokens, paying a small fee that is distributed to liquidity providers like you.</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Benefits:</h4>
                  <ul className="list-disc list-inside space-y-1 pl-2">
                    <li>Earn passive income from trading fees (typically 0.25% of each trade)</li>
                    <li>Support the ecosystem by enabling decentralized trading of your token</li>
                    <li>Increase your token's visibility and availability to traders</li>
                  </ul>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  <div className="bg-yellow-50 p-3 rounded-md">
                    <h4 className="font-medium text-yellow-800 mb-1 flex items-center">
                      <svg className="w-4 h-4 mr-1.5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Risk Information
                    </h4>
                    <p className="text-yellow-800 text-xs">
                      Providing liquidity comes with risks such as impermanent loss. This occurs when the price of your deposited tokens changes compared to when you deposited them. Always research before providing significant liquidity.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateLiquidity;