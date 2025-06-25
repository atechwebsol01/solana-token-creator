import React, { useState, useEffect } from 'react';
import { PublicKey } from '@solana/web3.js';
import { getRecommendedQuoteTokens } from '../../services/liquidity.service';

interface PairSelectionProps {
  baseToken: string;
  quoteToken: string;
  onChange: (baseToken: string, quoteToken: string) => void;
  isDisabled: boolean;
}

const PairSelection: React.FC<PairSelectionProps> = ({
  baseToken,
  quoteToken,
  onChange,
  isDisabled
}) => {
  const [baseTokenError, setBaseTokenError] = useState<string | null>(null);
  const [quoteTokenError, setQuoteTokenError] = useState<string | null>(null);
  const quoteTokens = getRecommendedQuoteTokens();

  const validateBaseToken = (address: string): boolean => {
    if (!address.trim()) {
      setBaseTokenError('Base token address is required');
      return false;
    }

    try {
      new PublicKey(address);
      setBaseTokenError(null);
      return true;
    } catch (error) {
      setBaseTokenError('Invalid token address');
      return false;
    }
  };

  const handleBaseTokenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newBaseToken = e.target.value;
    validateBaseToken(newBaseToken);
    onChange(newBaseToken, quoteToken);
  };

  const handleQuoteTokenChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newQuoteToken = e.target.value;
    onChange(baseToken, newQuoteToken);
  };

  // Validate base token on component mount if it's already set
  useEffect(() => {
    if (baseToken) {
      validateBaseToken(baseToken);
    }
  }, [baseToken]);

  return (
    <div className="pair-selection">
      <h3 className="text-lg font-medium text-blue-700 mb-4">Token Pair</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="form-group">
          <label htmlFor="baseToken" className="block text-sm font-medium text-gray-700 mb-1">
            Base Token Address
          </label>
          <div className="relative">
            <input
              type="text"
              id="baseToken"
              value={baseToken}
              onChange={handleBaseTokenChange}
              placeholder="Enter token mint address"
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-10 ${baseTokenError ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              disabled={isDisabled}
              required
            />
            {baseToken && !baseTokenError && (
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
          </div>
          {baseTokenError && (
            <p className="text-red-500 text-sm mt-1 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {baseTokenError}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            This is the token you created or want to add liquidity for
          </p>
          {baseToken && !baseTokenError && (
            <p className="text-xs text-green-600 mt-1 flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Valid token address
            </p>
          )}
        </div>
        
        <div className="form-group">
          <label htmlFor="quoteToken" className="block text-sm font-medium text-gray-700 mb-1">
            Quote Token
          </label>
          <div className="relative">
            <select
              id="quoteToken"
              value={quoteToken}
              onChange={handleQuoteTokenChange}
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white pr-10 ${quoteTokenError ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              disabled={isDisabled}
              required
            >
              {quoteTokens.map((token) => (
                <option key={token.mint} value={token.mint}>
                  {token.name} ({token.symbol})
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
              </svg>
            </div>
          </div>
          {quoteTokenError && <p className="text-red-500 text-sm mt-1">{quoteTokenError}</p>}
          <p className="text-xs text-gray-500 mt-1">
            The token to pair with your base token (SOL or USDC recommended)
          </p>
        </div>
      </div>
      
      <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-yellow-700">
            <p className="font-medium mb-1">Important:</p>
            <p>Make sure you have enough of both tokens in your wallet to create the liquidity pool. You won't be able to withdraw your tokens immediately after providing liquidity.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PairSelection;