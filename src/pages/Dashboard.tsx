import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useWallet from '../hooks/useWallet';
import WalletConnect from '../components/wallet/WalletConnect';
import { getRecentCreatedTokens } from '../services/token.service';
import { getLiquidityPoolsByToken } from '../services/liquidity.service';
import { getConnection } from '../config/solana.config';

const Dashboard: React.FC = () => {
  const { connected, publicKey } = useWallet();
  const [tokens, setTokens] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  useEffect(() => {
    const fetchUserData = async () => {
      if (!connected || !publicKey) return;
      
      setIsLoading(true);
      try {
        const connection = getConnection();
        const recentTokens = await getRecentCreatedTokens(connection, publicKey);
        
        // For demo purposes, we'll use some dummy data since the token creation is simplified
        setTokens([
          {
            address: 'DummyTokenAddress123456789',
            name: 'Example Token',
            symbol: 'EXT',
            supply: 1000000,
            decimals: 9,
            createdAt: new Date().toISOString(),
            hasMintAuthority: true,
            hasFreezeAuthority: false,
            hasLiquidityPool: true
          }
        ]);
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserData();
  }, [connected, publicKey]);
  
  if (!connected) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center bg-white shadow-md rounded-lg p-8">
          <h2 className="text-2xl font-bold mb-6">Dashboard</h2>
          <p className="text-gray-600 mb-6">Please connect your wallet to view your dashboard</p>
          <div className="max-w-xs mx-auto">
            <WalletConnect />
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h2 className="text-2xl font-bold mb-6">Your Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Total Tokens</h3>
          <p className="text-3xl font-bold text-blue-600">{tokens.length}</p>
        </div>
        
        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Total Supply</h3>
          <p className="text-3xl font-bold text-blue-600">
            {tokens.reduce((sum, token) => sum + token.supply, 0).toLocaleString()}
          </p>
        </div>
        
        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-2">Liquidity Pools</h3>
          <p className="text-3xl font-bold text-blue-600">
            {tokens.filter(token => token.hasLiquidityPool).length}
          </p>
        </div>
      </div>
      
      <h3 className="text-xl font-bold mb-4">Your Tokens</h3>
      
      {isLoading ? (
        <div className="text-center py-12">
          <p>Loading your tokens...</p>
        </div>
      ) : tokens.length === 0 ? (
        <div className="bg-white shadow-md rounded-lg p-8 text-center">
          <p className="text-gray-600 mb-6">You haven't created any tokens yet</p>
          <Link
            to="/create-token"
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg"
          >
            Create Your First Token
          </Link>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Token
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Supply
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tokens.map((token, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                        {token.symbol.substring(0, 2)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{token.name}</div>
                        <div className="text-sm text-gray-500">{token.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{token.supply.toLocaleString()}</div>
                    <div className="text-sm text-gray-500">{token.decimals} decimals</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(token.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <a href={`https://explorer.solana.com/address/${token.address}`} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="text-blue-600 hover:text-blue-900 mr-4">
                      View
                    </a>
                    {!token.hasLiquidityPool && (
                      <Link to="/create-liquidity" className="text-blue-600 hover:text-blue-900">
                        Add Liquidity
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      <div className="mt-12 text-center">
        <Link
          to="/create-token"
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg mr-4"
        >
          Create New Token
        </Link>
        <Link
          to="/create-liquidity"
          className="bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 font-medium py-2 px-6 rounded-lg"
        >
          Create Liquidity Pool
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;