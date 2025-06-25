import React, { useState, useEffect } from 'react';
import { FeeStructure, TokenFormData, TokenCreationStatus } from '../../types/token.types';
import { calculateTokenCreationFees } from '../../services/token.service';
import { TOKEN_OPTIONS, VALIDATION } from '../../config/app.config';
import { DEFAULT_NETWORK, SOLANA_NETWORKS, fetchSolPrice, getConnection } from '../../config/solana.config';
import { useWallet } from '../../context/WalletContext'; // Updated import
import ImageUploader from './ImageUploader';
import TokenOptions from './TokenOptions';
import FeeDisplay from './FeeDisplay';

interface TokenFormProps {
  onSubmit: (data: TokenFormData) => void;
  isCreating: boolean;
  progress?: { status: TokenCreationStatus; message: string; percentage: number };
}

const TokenForm: React.FC<TokenFormProps> = ({ onSubmit, isCreating, progress }) => {
  const { connected, publicKey, balance } = useWallet();
  const [formData, setFormData] = useState<TokenFormData>({
    name: '',
    symbol: '',
    description: '',
    decimals: TOKEN_OPTIONS.defaultDecimals,
    supply: 0,
    image: null,
    enableFreeze: false,
    revokeMintAuthority: false,
    setFeeReceiver: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof TokenFormData, string>>>({});
  const [fees, setFees] = useState<FeeStructure | null>(null);
  const [solPrice, setSolPrice] = useState<number>(0);
  const [hasEnoughBalance, setHasEnoughBalance] = useState<boolean>(true);

  // For debugging - log wallet connection state
  useEffect(() => {
    console.log("TokenForm: Wallet connection state:", { 
      connected, 
      publicKey: publicKey?.toString(),
      balance 
    });
  }, [connected, publicKey, balance]);

  // Fetch fees and SOL price on component mount
  useEffect(() => {
    const fetchFees = async () => {
      try {
        const connection = getConnection();
        const calculatedFees = await calculateTokenCreationFees(connection);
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (
        name === 'decimals' || name === 'supply' ? Number(value) : value
      ),
    }));

    // Clear error when field is modified
    if (errors[name as keyof TokenFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleImageChange = (file: File | null) => {
    setFormData(prev => ({ ...prev, image: file }));
    if (errors.image) {
      setErrors(prev => ({ ...prev, image: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof TokenFormData, string>> = {};
    
    // Validate name
    if (!formData.name) {
      newErrors.name = 'Token name is required';
    } else if (formData.name.length < VALIDATION.token.nameMinLength) {
      newErrors.name = `Name must be at least ${VALIDATION.token.nameMinLength} characters`;
    } else if (formData.name.length > VALIDATION.token.nameMaxLength) {
      newErrors.name = `Name must be less than ${VALIDATION.token.nameMaxLength} characters`;
    }
    
    // Validate symbol
    if (!formData.symbol) {
      newErrors.symbol = 'Token symbol is required';
    } else if (formData.symbol.length < VALIDATION.token.symbolMinLength) {
      newErrors.symbol = `Symbol must be at least ${VALIDATION.token.symbolMinLength} characters`;
    } else if (formData.symbol.length > VALIDATION.token.symbolMaxLength) {
      newErrors.symbol = `Symbol must be less than ${VALIDATION.token.symbolMaxLength} characters`;
    }
    
    // Validate description (optional)
    if (formData.description && formData.description.length > VALIDATION.token.descriptionMaxLength) {
      newErrors.description = `Description must be less than ${VALIDATION.token.descriptionMaxLength} characters`;
    }
    
    // Validate supply
    if (formData.supply < 0) {
      newErrors.supply = 'Supply cannot be negative';
    } else if (formData.supply > VALIDATION.token.maxSupply) {
      newErrors.supply = `Supply must be less than ${VALIDATION.token.maxSupply}`;
    }
    
    // Check if there are any errors
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    console.log("Submit clicked. Wallet state:", { 
      connected, 
      publicKey: publicKey?.toString(),
      balance 
    });
    
    if (!connected || !publicKey) {
      console.error("Wallet connection check failed in handleSubmit");
      alert('Please connect your wallet first');
      return;
    }
    
    if (!hasEnoughBalance) {
      alert('Insufficient balance to create token');
      return;
    }
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <div className="token-form-container bg-white shadow-md rounded-lg p-6 md:p-8">
      <h2 className="text-2xl font-bold mb-6 text-blue-700">Create Solana SPL Token</h2>
      
      {/* Connection Status Indicator (for debugging) */}
      <div className="mb-4 p-2 bg-gray-100 rounded text-sm">
        <p>Wallet Status: <strong>{connected ? "Connected" : "Disconnected"}</strong></p>
        {publicKey && <p>Wallet Address: <strong>{publicKey.toString().slice(0, 4)}...{publicKey.toString().slice(-4)}</strong></p>}
        <p>Balance: <strong>{balance.toFixed(4)} SOL</strong></p>
      </div>
      
      {/* Fee display component */}
      {fees && (
        <FeeDisplay 
          networkFee={fees.networkFee}
          platformFee={fees.platformFee}
          totalFee={fees.totalFee}
          solPrice={solPrice}
          userBalance={balance}
          hasEnoughBalance={hasEnoughBalance}
        />
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Token basic info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-group">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Token Name*
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="My Token"
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.name ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              disabled={isCreating}
              required
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          
          <div className="form-group">
            <label htmlFor="symbol" className="block text-sm font-medium text-gray-700 mb-1">
              Token Symbol* (max 8 characters)
            </label>
            <input
              type="text"
              id="symbol"
              name="symbol"
              value={formData.symbol}
              onChange={handleChange}
              placeholder="MTK"
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.symbol ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              maxLength={VALIDATION.token.symbolMaxLength}
              disabled={isCreating}
              required
            />
            {errors.symbol && <p className="text-red-500 text-sm mt-1">{errors.symbol}</p>}
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description (optional)
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your token's purpose and utility"
            className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.description ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            rows={3}
            disabled={isCreating}
          />
          {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-group">
            <label htmlFor="decimals" className="block text-sm font-medium text-gray-700 mb-1">
              Decimals
            </label>
            <select
              id="decimals"
              name="decimals"
              value={formData.decimals}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              disabled={isCreating}
            >
              {TOKEN_OPTIONS.decimalOptions.map(option => (
                <option key={option} value={option}>
                  {option} {option === TOKEN_OPTIONS.defaultDecimals && '(Recommended)'}
                </option>
              ))}
            </select>
            <p className="mt-1 text-sm text-gray-500">
              Determines the divisibility of your token (9 is standard like SOL)
            </p>
          </div>
          
          <div className="form-group">
            <label htmlFor="supply" className="block text-sm font-medium text-gray-700 mb-1">
              Initial Supply
            </label>
            <input
              type="number"
              id="supply"
              name="supply"
              value={formData.supply}
              onChange={handleChange}
              placeholder="1000000"
              className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.supply ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
              min="0"
              disabled={isCreating}
            />
            {errors.supply && <p className="text-red-500 text-sm mt-1">{errors.supply}</p>}
            <p className="mt-1 text-sm text-gray-500">
              Number of tokens to mint initially (can be 0)
            </p>
          </div>
        </div>
        
        {/* Image uploader */}
        <div className="form-group border-t border-gray-200 pt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Token Image (PNG, JPG, GIF, max 5MB)
          </label>
          <ImageUploader 
            onImageChange={handleImageChange} 
            currentImage={formData.image}
            isDisabled={isCreating}
          />
        </div>
        
        {/* Token options */}
        <TokenOptions
          enableFreeze={formData.enableFreeze}
          revokeMintAuthority={formData.revokeMintAuthority}
          setFeeReceiver={formData.setFeeReceiver}
          onChange={handleChange}
          isDisabled={isCreating}
        />
        
        {/* Creation progress */}
        {isCreating && progress && (
          <div className="bg-blue-50 p-5 rounded-lg border border-blue-100">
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
              Please connect your wallet to create a token
            </p>
          )}
          
          {/* Balance warning */}
          {connected && !hasEnoughBalance && fees && (
            <p className="text-red-600 text-sm sm:mr-auto">
              Insufficient balance. You need at least {fees.totalFee.toFixed(4)} SOL to create a token.
            </p>
          )}
        
          <button
            type="submit"
            className={`
              px-6 py-3 rounded-lg font-medium text-white w-full sm:w-auto
              ${!connected || !hasEnoughBalance || isCreating
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg transition-all'}
            `}
            disabled={!connected || !hasEnoughBalance || isCreating}
          >
            {isCreating ? 'Creating Token...' : 'Create Token'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TokenForm;