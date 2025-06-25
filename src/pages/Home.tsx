import '../process-polyfill';
import '../browserify';
import React from 'react';
import { Link } from 'react-router-dom';
import WalletConnect from '../components/wallet/WalletConnect';
import useWallet from '../hooks/useWallet';
import { APP_CONFIG } from '../config/app.config';

const Home: React.FC = () => {
  const { connected } = useWallet();
  
  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Create Solana Tokens in Minutes
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-blue-100">
                No coding required. Fast, secure, and affordable.
              </p>
              
              {!connected ? (
                <div className="mb-8">
                  <WalletConnect />
                  <p className="mt-4 text-blue-200 text-sm">
                    Connect your wallet to get started
                  </p>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                  <Link
                    to="/create-token"
                    className="bg-white text-blue-800 hover:bg-blue-50 font-bold py-3 px-6 rounded-lg text-center"
                  >
                    Create Token
                  </Link>
                  <Link
                    to="/create-liquidity"
                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg border border-blue-400 text-center"
                  >
                    Create Liquidity Pool
                  </Link>
                </div>
              )}
            </div>
            
            <div className="hidden md:block">
              <img 
                src="/assets/token-illustration.svg" 
                alt="Solana Token Creation" 
                className="w-full"
                onError={(e) => {
                  // Fallback if image doesn't exist
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Features Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose Our Platform?</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Fast & Simple</h3>
              <p className="text-gray-600">
                Create your SPL token in less than 5 minutes with our intuitive interface. No coding knowledge required.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure & Reliable</h3>
              <p className="text-gray-600">
                All transactions happen directly on the Solana blockchain. Your tokens are secure and fully compliant with SPL standards.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Affordable Pricing</h3>
              <p className="text-gray-600">
                Create tokens for a flat fee of $100 and liquidity pools for $50, plus minimal Solana network fees.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      {/* How It Works Section */}
      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold mb-2">Connect Wallet</h3>
              <p className="text-gray-600">
                Link your Solana wallet to our platform with a single click.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold mb-2">Configure Token</h3>
              <p className="text-gray-600">
                Set your token name, symbol, supply, and advanced options.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold mb-2">Create Token</h3>
              <p className="text-gray-600">
                Pay the creation fee and confirm the transaction in your wallet.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold mb-2">Add Liquidity</h3>
              <p className="text-gray-600">
                Create a liquidity pool to make your token tradable on DEXs.
              </p>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <Link
              to="/create-token"
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg inline-block"
            >
              Get Started Now
            </Link>
          </div>
        </div>
      </div>
      
      {/* Pricing Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Simple, Transparent Pricing</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
              <h3 className="text-2xl font-bold mb-4">Token Creation</h3>
              <div className="text-4xl font-bold mb-4">$100</div>
              <p className="text-gray-600 mb-6">One-time fee per token</p>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>SPL Token Standard compliant</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Custom name, symbol & decimals</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Configurable initial supply</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Optional freeze authority</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Custom token image</span>
                </li>
              </ul>
              
              <Link
                to="/create-token"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg block text-center"
              >
                Create Token
              </Link>
            </div>
            
            <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
              <h3 className="text-2xl font-bold mb-4">Liquidity Pool</h3>
              <div className="text-4xl font-bold mb-4">$50</div>
              <p className="text-gray-600 mb-6">One-time fee per pool</p>
              
              <ul className="space-y-3 mb-8">
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Make your token tradable</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Pair with SOL, USDC or other tokens</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Set initial exchange rate</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Earn trading fees as a liquidity provider</span>
                </li>
                <li className="flex items-start">
                  <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span>Compatible with major Solana DEXs</span>
                </li>
              </ul>
              
              <Link
                to="/create-liquidity"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg block text-center"
              >
                Create Liquidity Pool
              </Link>
            </div>
          </div>
          
          <div className="text-center mt-8 text-gray-600">
            <p>All prices are in addition to Solana network fees, which typically range from 0.000005 to 0.001 SOL per transaction.</p>
          </div>
        </div>
      </div>
      
      {/* FAQ Section */}
      <div className="py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold mb-2">What is an SPL token?</h3>
              <p className="text-gray-600">
                SPL (Solana Program Library) tokens are the Solana equivalent of ERC-20 tokens on Ethereum. 
                They are fungible tokens that can be created, transferred, and traded on the Solana blockchain.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold mb-2">Do I need to know how to code?</h3>
              <p className="text-gray-600">
                No! Our platform is designed to be user-friendly and requires no coding knowledge. 
                Simply fill out the token details, pay the fee, and your token will be created instantly.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold mb-2">How much SOL do I need to create a token?</h3>
              <p className="text-gray-600">
                You'll need enough SOL to cover our platform fee (equivalent to $100) plus a small amount for Solana network fees. 
                The exact amount in SOL will depend on the current SOL price, but typically around 0.5-1 SOL is sufficient.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold mb-2">Why create a liquidity pool?</h3>
              <p className="text-gray-600">
                Creating a liquidity pool allows your token to be traded on decentralized exchanges (DEXs). 
                Without liquidity, token holders would have no way to buy or sell your token. 
                Additionally, as a liquidity provider, you can earn fees from trades.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-semibold mb-2">Can I customize my token after creation?</h3>
              <p className="text-gray-600">
                Some aspects of your token can be modified after creation, but critical properties like name, symbol, and decimals are permanent. 
                If you choose to revoke mint authority, that action is irreversible, and you won't be able to mint more tokens in the future.
              </p>
            </div>
          </div>
          
          <div className="text-center mt-10">
            <p className="text-gray-600 mb-4">Still have questions?</p>
            <a 
              href={`mailto:${APP_CONFIG.contactEmail}`} 
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              Contact our support team
            </a>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="bg-blue-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Create Your Solana Token?</h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of projects on Solana. Get started in just a few minutes.
          </p>
          
          {!connected ? (
            <div className="max-w-xs mx-auto">
              <WalletConnect />
              <p className="mt-4 text-blue-200 text-sm">
                Connect your wallet to begin
              </p>
            </div>
          ) : (
            <Link
              to="/create-token"
              className="bg-white text-blue-700 hover:bg-blue-50 font-bold py-3 px-8 rounded-lg inline-block"
            >
              Create My Token
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;