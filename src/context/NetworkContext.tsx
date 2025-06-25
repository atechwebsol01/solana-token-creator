import React, { createContext, useState, useContext, useEffect } from 'react';
import { DEFAULT_NETWORK, SOLANA_NETWORKS } from '../config/solana.config';
import { STORAGE_KEYS } from '../config/app.config';

interface NetworkContextType {
  network: string;
  setNetwork: (network: string) => void;
}

const NetworkContext = createContext<NetworkContextType>({
  network: DEFAULT_NETWORK,
  setNetwork: () => {}
});

export const useNetwork = () => useContext(NetworkContext);

interface NetworkProviderProps {
  children: React.ReactNode;
}

export const NetworkProvider: React.FC<NetworkProviderProps> = ({ children }) => {
  // Try to get the network from localStorage, fallback to default
  const [network, setNetworkState] = useState<string>(() => {
    const savedNetwork = localStorage.getItem(STORAGE_KEYS.networkPreference);
    return savedNetwork && SOLANA_NETWORKS[savedNetwork] ? savedNetwork : DEFAULT_NETWORK;
  });

  const setNetwork = (newNetwork: string) => {
    if (SOLANA_NETWORKS[newNetwork]) {
      setNetworkState(newNetwork);
      localStorage.setItem(STORAGE_KEYS.networkPreference, newNetwork);
      
      // Optional: Refresh the page to ensure all components pick up the new network
      // window.location.reload();
    } else {
      console.error(`Invalid network: ${newNetwork}`);
    }
  };

  return (
    <NetworkContext.Provider value={{ network, setNetwork }}>
      {children}
    </NetworkContext.Provider>
  );
};

export default NetworkContext;