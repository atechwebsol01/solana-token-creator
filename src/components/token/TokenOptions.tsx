import React from 'react';

interface TokenOptionsProps {
  enableFreeze: boolean;
  revokeMintAuthority: boolean;
  setFeeReceiver: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isDisabled: boolean;
}

const TokenOptions: React.FC<TokenOptionsProps> = ({
  enableFreeze,
  revokeMintAuthority,
  setFeeReceiver,
  onChange,
  isDisabled
}) => {
  return (
    <div className="token-options bg-gray-50 p-5 rounded-lg border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-blue-700 mb-4">Advanced Options</h3>
      
      <div className="space-y-6">
        <div className="option-item transition-all hover:bg-white hover:shadow-sm p-3 rounded-md">
          <div className="flex items-start">
            <div className="flex items-center h-5 mt-1">
              <input
                id="enableFreeze"
                name="enableFreeze"
                type="checkbox"
                checked={enableFreeze}
                onChange={onChange}
                disabled={isDisabled}
                className="focus:ring-blue-500 h-5 w-5 text-blue-600 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3">
              <label htmlFor="enableFreeze" className="font-medium text-gray-700 block mb-1">
                Enable Freeze Authority
              </label>
              <p className="text-gray-500 text-sm">
                Allows you to freeze token accounts, preventing transfers until thawed. Useful for regulatory compliance.
              </p>
            </div>
          </div>
        </div>
        
        <div className="option-item transition-all hover:bg-white hover:shadow-sm p-3 rounded-md">
          <div className="flex items-start">
            <div className="flex items-center h-5 mt-1">
              <input
                id="revokeMintAuthority"
                name="revokeMintAuthority"
                type="checkbox"
                checked={revokeMintAuthority}
                onChange={onChange}
                disabled={isDisabled}
                className="focus:ring-blue-500 h-5 w-5 text-blue-600 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3">
              <label htmlFor="revokeMintAuthority" className="font-medium text-gray-700 block mb-1">
                Revoke Mint Authority
              </label>
              <p className="text-gray-500 text-sm">
                Permanently removes the ability to mint more tokens. Supply will be fixed after creation.
              </p>
            </div>
          </div>
        </div>
        
        <div className="option-item transition-all hover:bg-white hover:shadow-sm p-3 rounded-md">
          <div className="flex items-start">
            <div className="flex items-center h-5 mt-1">
              <input
                id="setFeeReceiver"
                name="setFeeReceiver"
                type="checkbox"
                checked={setFeeReceiver}
                onChange={onChange}
                disabled={isDisabled}
                className="focus:ring-blue-500 h-5 w-5 text-blue-600 border-gray-300 rounded"
              />
            </div>
            <div className="ml-3">
              <label htmlFor="setFeeReceiver" className="font-medium text-gray-700 block mb-1">
                Enable Transfer Fees
              </label>
              <p className="text-gray-500 text-sm">
                As the token creator, you can collect a small percentage of each token transfer. This helps fund your project through transaction fees.
              </p>
              <p className="text-xs text-blue-600 mt-1">
                This is different from the one-time platform fee for creating tokens.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
        <h4 className="text-sm font-semibold text-yellow-800 mb-2 flex items-center">
          <svg className="w-5 h-5 mr-1.5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          Important Information
        </h4>
        <ul className="space-y-2 text-sm text-yellow-800">
          <li className="flex items-start">
            <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mt-1.5 mr-2"></span>
            <span>
              <strong>Revoking mint authority is irreversible.</strong> You won't be able to mint more tokens in the future.
            </span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mt-1.5 mr-2"></span>
            <span>
              Freeze authority can be revoked later using the dashboard if needed.
            </span>
          </li>
          <li className="flex items-start">
            <span className="inline-block w-3 h-3 bg-yellow-500 rounded-full mt-1.5 mr-2"></span>
            <span>
              Some features can only be modified at creation time and cannot be changed later.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default TokenOptions;