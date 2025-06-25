import React, { useState, useEffect } from 'react';
import { useWallet } from '../../context/WalletContext'; // Updated import
import { useNetwork } from '../../context/NetworkContext';
import { SOLANA_NETWORKS } from '../../config/solana.config';

interface WalletOption {
  name: string;
  adapter: string;
  icon: string;
  url: string;
}

const WalletConnect: React.FC = () => {
  const { 
    connected, 
    publicKey, 
    balance, 
    connect, 
    connectToPhantomDirectly, 
    disconnect, 
    error 
  } = useWallet();
  
  const [showWalletOptions, setShowWalletOptions] = useState<boolean>(false);
  const { network } = useNetwork();
  
  // Log errors if any
  useEffect(() => {
    if (error) {
      console.error("WalletConnect: Wallet error:", error);
    }
  }, [error]);

  // Log connection status changes for debugging
  useEffect(() => {
    console.log("WalletConnect: Connection status changed:", { 
      connected, 
      publicKey: publicKey?.toString(),
      balance 
    });
  }, [connected, publicKey, balance]);

  // Check for Phantom wallet
  useEffect(() => {
    const isPhantomInstalled = window.solana && window.solana.isPhantom;
    console.log("WalletConnect: Is Phantom installed?", isPhantomInstalled);
  }, []);
  
  // Wallet options with icons
  const walletOptions: WalletOption[] = [
    {
      name: 'Phantom',
      adapter: 'phantom',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/phantom.svg',
      url: 'https://phantom.app/'
    },
    {
      name: 'Solflare',
      adapter: 'solflare',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/solflare.svg',
      url: 'https://solflare.com/'
    },
    {
      name: 'Ledger',
      adapter: 'ledger',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/ledger.svg',
      url: 'https://www.ledger.com/'
    },
    {
      name: 'Slope',
      adapter: 'slope',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/slope.svg',
      url: 'https://slope.finance/'
    },
    {
      name: 'Sollet',
      adapter: 'sollet',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/sollet.svg',
      url: 'https://www.sollet.io/'
    },
    {
      name: 'Torus',
      adapter: 'torus',
      icon: 'https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/torus.svg',
      url: 'https://tor.us/'
    }
  ];

  const handleConnect = async () => {
    if (connected) {
      console.log("WalletConnect: Disconnecting wallet");
      await disconnect();
    } else {
      console.log("WalletConnect: Opening wallet selection modal");
      setShowWalletOptions(true);
    }
  };

  const handleWalletSelect = async (adapterName: string) => {
    try {
      console.log(`WalletConnect: Selected wallet adapter: ${adapterName}`);
      
      // Close wallet selection modal regardless of success/failure
      setShowWalletOptions(false);
      
      // Attempt to connect with the selected adapter
      await connect(adapterName);
      
      // If we get here, it means connection was successful
      console.log(`WalletConnect: Successfully connected to ${adapterName}`);
    } catch (error) {
      console.error(`WalletConnect: Failed to connect to ${adapterName}:`, error);
      
      // Show a user-friendly error message
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      alert(`Failed to connect wallet: ${errorMessage}`);
    }
  };

  const handleDirectPhantomConnect = async () => {
    try {
      console.log("WalletConnect: Connecting directly to Phantom");
      await connectToPhantomDirectly();
      setShowWalletOptions(false);
    } catch (error) {
      console.error('WalletConnect: Failed to connect to Phantom directly:', error);
    }
  };

  const formatAddress = (address: string): string => {
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  };

  return (
    <div className="wallet-connect">
      {!connected ? (
        <div>
          <button
            onClick={handleConnect}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium py-2 px-4 rounded-lg flex items-center shadow-md hover:shadow-lg transition-all"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            Connect Wallet
          </button>

          {/* Wallet Selection Modal */}
          {showWalletOptions && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-semibold text-gray-800">Select Wallet</h3>
                  <button
                    onClick={() => setShowWalletOptions(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {walletOptions.map((wallet) => (
                    <button
                      key={wallet.adapter}
                      onClick={() => handleWalletSelect(wallet.adapter)}
                      className="w-full flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-200 transition-colors"
                    >
                      <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full mr-3 flex-shrink-0">
                        <img src={wallet.icon} alt={wallet.name} className="w-6 h-6" />
                      </div>
                      <span className="font-medium text-gray-800">{wallet.name}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-6">
                  <button 
                    onClick={handleDirectPhantomConnect}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-medium py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center justify-center">
                      <img 
                        src="https://raw.githubusercontent.com/solana-labs/wallet-adapter/master/packages/wallets/icons/phantom.svg" 
                        alt="Phantom" 
                        className="w-5 h-5 mr-2" 
                      />
                      Connect to Phantom Directly
                    </div>
                  </button>
                </div>
                <div className="mt-6 text-sm text-gray-500">
                  <p>
                    Don&apos;t have a wallet?{' '}
                    <a
                      href="https://phantom.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Get Phantom Wallet
                    </a>
                  </p>
                </div>
                {error && (
                  <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">
                    <div className="flex">
                      <svg className="w-5 h-5 mr-2 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {error}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm">
          <div className="flex items-center">
            <div className="mr-3 relative">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-md">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex flex-col justify-center mr-4">
              <div className="font-medium text-gray-800 text-sm">
                {publicKey ? formatAddress(publicKey.toString()) : null}
              </div>
              <div className="text-xs text-gray-500 flex items-center">
                <span className={`w-2 h-2 rounded-full ${network === 'mainnet-beta' ? 'bg-green-400' : 'bg-yellow-400'} mr-1`}></span>
                {SOLANA_NETWORKS[network].name}
              </div>
            </div>
            <div className="flex flex-col items-end">
              <div className="font-medium text-gray-800 text-sm">{balance.toFixed(4)} SOL</div>
              <button
                onClick={handleConnect}
                className="text-red-600 hover:text-red-700 text-xs mt-1 transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;