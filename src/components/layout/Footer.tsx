import React from 'react';
import { Link } from 'react-router-dom';
import { APP_CONFIG } from '../../config/app.config';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-800 text-white">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and description */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center mb-4">
              <img 
                className="h-8 w-auto mr-2" 
                src="/assets/logo-white.png" 
                alt={APP_CONFIG.name}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <span className="text-xl font-bold text-white">{APP_CONFIG.name}</span>
            </Link>
            <p className="text-gray-300 mb-4">
              {APP_CONFIG.description}
            </p>
            <div className="flex space-x-4">
              {APP_CONFIG.socialLinks.twitter && (
                <a href={APP_CONFIG.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Twitter</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
              )}
              {APP_CONFIG.socialLinks.telegram && (
                <a href={APP_CONFIG.socialLinks.telegram} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Telegram</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.458c.543-.204 1.014.121.832.939z" />
                  </svg>
                </a>
              )}
              {APP_CONFIG.socialLinks.discord && (
                <a href={APP_CONFIG.socialLinks.discord} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Discord</span>
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.317 4.492c-1.53-.69-3.17-1.2-4.885-1.49a.075.075 0 0 0-.079.036c-.21.39-.444.977-.608 1.414a17.75 17.75 0 0 0-5.487 0 12.249 12.249 0 0 0-.617-1.414.077.077 0 0 0-.079-.036c-1.714.29-3.354.8-4.885 1.49a.07.07 0 0 0-.032.028C.533 9.04-.32 13.458.099 17.802a.082.082 0 0 0 .031.056 20.03 20.03 0 0 0 6.031 3.056.073.073 0 0 0 .079-.02c.427-.582.81-1.197 1.136-1.843a.075.075 0 0 0-.041-.104 13.736 13.736 0 0 1-1.961-.936.075.075 0 0 0-.081.01 16.274 16.274 0 0 1-.294.306.073.073 0 0 0 .006.103 14.298 14.298 0 0 0 12.16 0 .074.074 0 0 0 .007-.103 15.149 15.149 0 0 1-.295-.306.075.075 0 0 0-.081-.01c-.625.38-1.29.693-1.98.935a.075.075 0 0 0-.041.106c.334.644.717 1.254 1.136 1.842a.074.074 0 0 0 .079.02 19.963 19.963 0 0 0 6.032-3.056.077.077 0 0 0 .032-.055c.506-5.243-.838-9.63-3.549-13.282a.06.06 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.212 0 2.177 1.096 2.157 2.42 0 1.332-.955 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.332-.946 2.418-2.157 2.418z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-gray-300 hover:text-white">Home</Link>
              </li>
              <li>
                <Link to="/create-token" className="text-gray-300 hover:text-white">Create Token</Link>
              </li>
              <li>
                <Link to="/create-liquidity" className="text-gray-300 hover:text-white">Create Liquidity</Link>
              </li>
              <li>
                <Link to="/dashboard" className="text-gray-300 hover:text-white">Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Resources</h3>
            <ul className="space-y-3">
              <li>
                <a href="https://docs.solana.com/" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                  Solana Docs
                </a>
              </li>
              <li>
                <a href="https://spl.solana.com/token" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                  SPL Token Standard
                </a>
              </li>
              <li>
                <a href="https://explorer.solana.com/" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white">
                  Solana Explorer
                </a>
              </li>
              <li>
                <a href={`mailto:${APP_CONFIG.contactEmail}`} className="text-gray-300 hover:text-white">
                  Contact Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-700">
          <p className="text-gray-400 text-sm text-center">
            &copy; {currentYear} {APP_CONFIG.name}. All rights reserved.
          </p>
          <div className="mt-2 flex justify-center space-x-6">
            <Link to="/terms" className="text-gray-400 hover:text-gray-300 text-sm">
              Terms of Service
            </Link>
            <Link to="/privacy" className="text-gray-400 hover:text-gray-300 text-sm">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;