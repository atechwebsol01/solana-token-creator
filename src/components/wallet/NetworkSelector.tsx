import React, { useState, useEffect } from 'react';
import { SOLANA_NETWORKS, DEFAULT_NETWORK } from '../../config/solana.config';

interface NetworkSelectorProps {
  onNetworkChange: (network: string) => void;
  currentNetwork?: string;
}

const NetworkSelector: React.FC<NetworkSelectorProps> = ({ 
  onNetworkChange,
  currentNetwork = DEFAULT_NETWORK
}) => {
  const [showOptions, setShowOptions] = useState(false);
  const [selected, setSelected] = useState(currentNetwork);
  
  // Update selected network when the prop changes
  useEffect(() => {
    setSelected(currentNetwork);
  }, [currentNetwork]);
  
  const handleNetworkChange = (network: string) => {
    setSelected(network);
    onNetworkChange(network);
    setShowOptions(false);
  };
  
  return (
    <div className="relative inline-block text-left">
      <div>
        <button
          type="button"
          className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          onClick={() => setShowOptions(!showOptions)}
        >
          <span className="flex items-center">
            <span className={`w-2 h-2 rounded-full mr-2 ${
              selected === 'mainnet-beta' ? 'bg-green-500' : 'bg-yellow-500'
            }`}></span>
            {SOLANA_NETWORKS[selected]?.name || selected}
          </span>
          <svg className="ml-2 -mr-1 h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {showOptions && (
        <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
          <div className="py-1" role="menu" aria-orientation="vertical">
            {Object.entries(SOLANA_NETWORKS).map(([key, network]) => (
              <button
                key={key}
                className={`${
                  selected === key ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                } flex items-center px-4 py-2 text-sm w-full text-left hover:bg-gray-100`}
                role="menuitem"
                onClick={() => handleNetworkChange(key)}
              >
                <span className={`w-2 h-2 rounded-full mr-2 ${
                  key === 'mainnet-beta' ? 'bg-green-500' : 'bg-yellow-500'
                }`}></span>
                {network.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkSelector;