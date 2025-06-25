# Solana Token Creator

Solana Token Creator is an interactive DEX and token creation tool for the Solana blockchain. It allows users to easily create SPL tokens, set up metadata, and manage liquidity pools with a user-friendly interface.

## Features
- Create new SPL tokens with custom metadata
- Upload token images to IPFS
- Set mint and freeze authorities
- Pay platform and network fees automatically
- Add liquidity and manage token pairs
- Connect with Solana wallets

## Getting Started

### Prerequisites
- Node.js (v16 or later)
- Yarn or npm
- Solana CLI (for advanced features)

### Installation
1. Clone the repository:
   ```powershell
   git clone https://github.com/atechwebsol01/solana-token-creator.git
   cd solana-token-creator
   ```
2. Install dependencies:
   ```powershell
   yarn install
   # or
   npm install
   ```

### Usage
1. Start the development server:
   ```powershell
   yarn start
   # or
   npm start
   ```
2. Open your browser and go to `http://localhost:3000`.
3. Connect your Solana wallet and follow the on-screen instructions to create tokens or manage liquidity.

## Security & Sensitive Files
Sensitive files and secrets are excluded from version control via `.gitignore`. Please add your own API keys and environment variables in a local `.env` file.

## Contributing
Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

## License
MIT
