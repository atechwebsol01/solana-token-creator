import React, { useState, useEffect } from 'react';
import { PublicKey } from '@solana/web3.js';
import { LiquidityFormData, PoolCreationFee } from '../../types/liquidity.types';
import { calculateLiquidityPoolCreationFees, getRecommendedQuoteTokens } from '../../services/liquidity.service';
import { LIQUIDITY_OPTIONS } from '../../config/app.config';
import { getConnection, fetchSolPrice } from '../../config/solana.config';
import useWallet from '../../hooks/useWallet';
import PairSelection from './PairSelection';

interface LiquidityFormProps {
  onSubmit: (data: LiquidityFormData) => void;
  isCreating: boolean;
  progress?: { status: string; message: string; percentage: number };
  selectedTokenMint?: string;
}

const LiquidityForm: React.FC<LiquidityFormProps> = ({ 
  onSubmit, 
  isCreating, 
  progress,
  selectedTokenMint
}) => {
  const { connected, publicKey, balance } = useWallet();
  const [formData, setFormData] = useState<LiquidityFormData>({
    baseToken: selectedTokenMint || '',
    quoteToken: getRecommendedQuoteTokens()[0].mint,
    baseTokenAmount: 0,
    quoteTokenAmount: 0,
    slippageTolerance: LIQUIDITY_OPTIONS.defaultSlippage,
    initialPrice: 0
  });
  const [errors, setErrors] = useState<Partial<Record<keyof LiquidityFormData, string>>>({});
  const [fees, setFees] = useState<PoolCreationFee | null>(null);
  const [solPrice, setSolPrice] = useState<number>(0);
  const [hasEnoughBalance, setHasEnoughBalance] = useState<boolean>(true);
  const [tokenRatio, setTokenRatio] = useState<number>(1);

  // Fetch fees and SOL price on component mount
  useEffect(() => {
    const fetchFees = async () => {
      try {
        const connection = getConnection();
        const calculatedFees = await calculateLiquidityPoolCreationFees(connection);
        setFees(calculatedFees);
        
        const price = await fetchSolPrice();
        setSolPrice(price);
      } catch (error) {
        console.error('Error fetching fees:', error);
      }
    };

    fetchFees();
  }, []);

  // Check if user has enough balance when fees or balance changes
  useEffect(() => {
    if (fees && balance) {
      const requiredBalance = fees.totalFee + 0.01; // Add buffer for transaction costs
      setHasEnoughBalance(balance >= requiredBalance);
    }
  }, [fees, balance]);

  // Update selected token if passed as prop
  useEffect(() => {
    if (selectedTokenMint) {
      setFormData(prev => ({ ...prev, baseToken: selectedTokenMint }));
    }
  }, [selectedTokenMint]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));

    // Clear error when field is modified
    if (errors[name as keyof LiquidityFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handlePairChange = (baseToken: string, quoteToken: string) => {
    setFormData(prev => ({
      ...prev,
      baseToken,
      quoteToken
    }));
  };

  const handleBaseTokenAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const baseAmount = Number(e.target.value);
    setFormData(prev => ({
      ...prev,
      baseTokenAmount: baseAmount,
      quoteTokenAmount: baseAmount * tokenRatio
    }));
  };

  const handleQuoteTokenAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const quoteAmount = Number(e.target.value);
    setFormData(prev => ({
      ...prev,
      quoteTokenAmount: quoteAmount,
      baseTokenAmount: quoteAmount / tokenRatio
    }));
  };

  const handleRatioChange = (basePerQuote: number) => {
    setTokenRatio(basePerQuote);
    setFormData(prev => ({
      ...prev,
      initialPrice: basePerQuote,
      quoteTokenAmount: prev.baseTokenAmount * basePerQuote
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof LiquidityFormData, string>> = {};
    
    // Validate base token
    if (!formData.baseToken) {
      newErrors.baseToken = 'Base token is required';
    } else {
      try {
        new PublicKey(formData.baseToken);
      } catch (error) {
        newErrors.baseToken = 'Invalid token address';
      }
    }
    
    // Validate quote token
    if (!formData.quoteToken) {
      newErrors.quoteToken = 'Quote token is required';
    } else {
      try {
        new PublicKey(formData.quoteToken);
      } catch (error) {
        newErrors.quoteToken = 'Invalid token address';
      }
    }
    
    // Validate amounts
    if (formData.baseTokenAmount <= 0) {
      newErrors.baseTokenAmount = 'Amount must be greater than 0';
    }
    
    if (formData.quoteTokenAmount <= 0) {
      newErrors.quoteTokenAmount = 'Amount must be greater than 0';
    }
    
    // Check if there are any errors
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected || !publicKey) {
      alert('Please connect your wallet first');
      return;
    }
    
    if (!hasEnoughBalance) {
      alert('Insufficient balance to create liquidity pool');
      return;
    }
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const selectedQuoteToken = getRecommendedQuoteTokens().find(t => t.mint === formData.quoteToken);

  return (
    <div className="liquidity-form-container">
      <h2 className="text-2xl font-bold mb-6 text-blue-700">Create Liquidity Pool</h2>
      
      {/* Fee display */}
      {fees && (
        <div className="fee-display mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold mb-3 text-blue-800">Liquidity Pool Creation Fees</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="fee-item bg-white p-3 rounded-md shadow-sm">
              <div className="flex justify-between">
                <span className="text-gray-700 font-medium">Network Fee:</span>
                <span className="font-medium text-blue-700">{fees.networkFee.toFixed(5)} SOL</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>Solana transaction fee</span>
                <span>≈ ${(fees.networkFee * solPrice).toFixed(2)} USD</span>
              </div>
            </div>
            
            <div className="fee-item bg-white p-3 rounded-md shadow-sm">
              <div className="flex justify-between">
                <span className="text-gray-700 font-medium">Platform Fee:</span>
                <span className="font-medium text-blue-700">{fees.platformFee.toFixed(5)} SOL</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>One-time creation fee</span>
                <span>≈ $50.00 USD</span>
              </div>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-white rounded-md shadow-sm">
            <div className="flex justify-between font-semibold">
              <span className="text-gray-700">Total Fee:</span>
              <span className="text-blue-700">{fees.totalFee.toFixed(5)} SOL</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>Required for pool creation</span>
              <span>≈ ${(fees.totalFee * solPrice).toFixed(2)} USD</span>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-white rounded-md shadow-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 font-medium">Your Balance:</span>
              <div className="flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${hasEnoughBalance ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={hasEnoughBalance ? "font-medium text-green-600" : "font-medium text-red-600"}>
                  {balance.toFixed(5)} SOL
                </span>
              </div>
            </div>
            {!hasEnoughBalance && (
              <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                <div className="flex items-start">
                  <svg className="w-4 h-4 mt-0.5 mr-1.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Insufficient balance. You need at least {fees.totalFee.toFixed(5)} SOL to create a liquidity pool.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Token pair selection */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
          <PairSelection
            baseToken={formData.baseToken}
            quoteToken={formData.quoteToken}
            onChange={handlePairChange}
            isDisabled={isCreating}
          />
        </div>
        
        {/* Initial price ratio */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
          <div className="form-group mb-5">
            <label htmlFor="initialPrice" className="block text-sm font-medium text-gray-700 mb-1">
              Initial Price Ratio (Base per Quote)
            </label>
            <div className="flex items-center">
              <input
                type="number"
                id="initialPrice"
                name="initialPrice"
                value={formData.initialPrice}
                onChange={(e) => handleRatioChange(Number(e.target.value))}
                placeholder="1"
                className="w-full p-3 border rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                min="0.000001"
                step="0.000001"
                disabled={isCreating}
              />
              <div className="text-xs text-gray-500 ml-3 w-48">
                1 {selectedQuoteToken?.symbol || 'Quote'} = 
                {' '}<span className="font-bold">{formData.initialPrice || 1}</span>{' '}
                {formData.baseToken ? 'Base Token' : 'Base'}
              </div>
            </div>
            {errors.initialPrice && <p className="text-red-500 text-sm mt-1">{errors.initialPrice}</p>}
          </div>
          
          {/* Token amounts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="baseTokenAmount" className="block text-sm font-medium text-gray-700 mb-1">
                Base Token Amount
              </label>
              <input
                type="number"
                id="baseTokenAmount"
                name="baseTokenAmount"
                value={formData.baseTokenAmount}
                onChange={handleBaseTokenAmountChange}
                placeholder="0"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.baseTokenAmount ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                min="0"
                disabled={isCreating}
              />
              {errors.baseTokenAmount && <p className="text-red-500 text-sm mt-1">{errors.baseTokenAmount}</p>}
            </div>
            
            <div className="form-group">
              <label htmlFor="quoteTokenAmount" className="block text-sm font-medium text-gray-700 mb-1">
                {selectedQuoteToken?.symbol || 'Quote'} Token Amount
              </label>
              <input
                type="number"
                id="quoteTokenAmount"
                name="quoteTokenAmount"
                value={formData.quoteTokenAmount}
                onChange={handleQuoteTokenAmountChange}
                placeholder="0"
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.quoteTokenAmount ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
                min="0"
                disabled={isCreating}
              />
              {errors.quoteTokenAmount && <p className="text-red-500 text-sm mt-1">{errors.quoteTokenAmount}</p>}
            </div>
          </div>
        </div>
        
        {/* Slippage tolerance */}
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm">
          <div className="form-group">
            <label htmlFor="slippageTolerance" className="block text-sm font-medium text-gray-700 mb-1">
              Slippage Tolerance (%)
            </label>
            <div className="flex flex-wrap gap-2">
              {[0.1, 0.5, 1.0, 2.0, 5.0].map((slippage) => (
                <button
                  key={slippage}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, slippageTolerance: slippage }))}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.slippageTolerance === slippage
                      ? 'bg-blue-100 text-blue-700 border border-blue-300'
                      : 'bg-gray-100 text-gray-700 border border-gray-200 hover:bg-gray-200'
                  }`}
                  disabled={isCreating}
                >
                  {slippage}%
                </button>
              ))}
            </div>
            
            <p className="mt-2 text-xs text-gray-500">
              Slippage tolerance is the maximum price change you're willing to accept between the time your transaction is submitted and when it's confirmed.
            </p>
          </div>
        </div>
        
        {/* Creation progress */}
        {isCreating && progress && (
          <div className="bg-blue-50 p-5 rounded-lg border border-blue-100 shadow-sm">
            <div className="flex justify-between mb-2">
              <span className="font-medium text-blue-700">{progress.message}</span>
              <span className="font-medium text-blue-700">{progress.percentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-in-out" 
                style={{ width: `${progress.percentage}%` }}
              ></div>
            </div>
          </div>
        )}
        
        {/* Submit button */}
        <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-2">
          {/* Connection warning */}
          {!connected && (
            <p className="text-yellow-600 text-sm sm:mr-auto">
              Please connect your wallet to create a liquidity pool
            </p>
          )}
          
          {/* Balance warning */}
          {connected && !hasEnoughBalance && fees && (
            <p className="text-red-600 text-sm sm:mr-auto">
              Insufficient balance. You need at least {fees.totalFee.toFixed(4)} SOL to create a liquidity pool.
            </p>
          )}
        
          <button
            type="submit"
            className={`
              px-6 py-3 rounded-lg font-medium text-white w-full sm:w-auto
              ${!connected || !hasEnoughBalance || isCreating
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all'}
            `}
            disabled={!connected || !hasEnoughBalance || isCreating}
          >
            {isCreating ? 'Creating Liquidity Pool...' : 'Create Liquidity Pool'}
          </button>
        </div>
      </form>
      
      {/* Information section */}
      <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="flex items-center mb-3">
          <svg className="w-5 h-5 text-blue-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-800">About Liquidity Pools</h3>
        </div>
        <div className="text-sm text-gray-700 space-y-2">
          <p>
            A liquidity pool is a collection of funds locked in a smart contract. It enables decentralized trading by allowing users to swap tokens without the need for a traditional buyer and seller.
          </p>
          <p>
            When you create a liquidity pool, you're providing both sides of a trading pair. In return, you'll receive LP (Liquidity Provider) tokens that represent your share of the pool.
          </p>
          <p>
            <strong>Benefits:</strong> As a liquidity provider, you'll earn a portion of the trading fees generated by the pool. The standard fee is 0.25%, with 0.22% going to liquidity providers.
          </p>
          <p>
            <strong>Note:</strong> Providing liquidity involves risks, including impermanent loss. Make sure you understand these risks before proceeding.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LiquidityForm;