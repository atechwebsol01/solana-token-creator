import React from 'react';
import { TOKEN_CREATION_FEE_USD } from '../../config/solana.config';

interface FeeDisplayProps {
  networkFee: number;       // Solana network fee in SOL
  platformFee: number;      // Platform fee in SOL ($100 equivalent)
  totalFee: number;         // Total of network + platform fee
  solPrice: number;         // Current SOL price in USD
  userBalance: number;      // User's SOL balance
  hasEnoughBalance: boolean; // Whether user has enough balance to pay fees
}

const FeeDisplay: React.FC<FeeDisplayProps> = ({
  networkFee,
  platformFee,
  totalFee,
  solPrice,
  userBalance,
  hasEnoughBalance
}) => {
  return (
    <div className="fee-display mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold mb-3 text-blue-800">Token Creation Fees</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="fee-item bg-white p-3 rounded-md shadow-sm">
          <div className="flex justify-between">
            <span className="text-gray-700 font-medium">Network Fee:</span>
            <span className="font-medium text-blue-700">{networkFee.toFixed(5)} SOL</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>Solana transaction fee</span>
            <span>≈ ${(networkFee * solPrice).toFixed(2)} USD</span>
          </div>
        </div>
        
        <div className="fee-item bg-white p-3 rounded-md shadow-sm">
          <div className="flex justify-between">
            <span className="text-gray-700 font-medium">Platform Fee:</span>
            <span className="font-medium text-blue-700">{platformFee.toFixed(5)} SOL</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>One-time creation fee</span>
            <span>≈ ${TOKEN_CREATION_FEE_USD.toFixed(2)} USD</span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-white rounded-md shadow-sm">
        <div className="flex justify-between font-semibold">
          <span className="text-gray-700">Total Fee:</span>
          <span className="text-blue-700">{totalFee.toFixed(5)} SOL</span>
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-1">
          <span>Required for token creation</span>
          <span>≈ ${(totalFee * solPrice).toFixed(2)} USD</span>
        </div>
      </div>
      
      <div className="mt-4 p-3 bg-white rounded-md shadow-sm">
        <div className="flex justify-between items-center">
          <span className="text-gray-700 font-medium">Your Balance:</span>
          <div className="flex items-center">
            <div className={`w-2 h-2 rounded-full mr-2 ${hasEnoughBalance ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className={hasEnoughBalance ? "font-medium text-green-600" : "font-medium text-red-600"}>
              {userBalance.toFixed(5)} SOL
            </span>
          </div>
        </div>
        {!hasEnoughBalance && (
          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
            <div className="flex items-start">
              <svg className="w-4 h-4 mt-0.5 mr-1.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Insufficient balance. You need at least {totalFee.toFixed(5)} SOL to create a token.</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-4 text-sm text-gray-600 bg-white p-3 rounded-md shadow-sm">
        <div className="flex items-start">
          <svg className="w-4 h-4 mt-0.5 mr-1.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>
            The platform fee covers token creation costs and supports ongoing development. 
            Network fees may vary slightly based on Solana network congestion.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FeeDisplay;