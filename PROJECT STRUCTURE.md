// Project Structure
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── assets/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── token/
│   │   │   ├── TokenForm.tsx
│   │   │   ├── ImageUploader.tsx
│   │   │   ├── TokenOptions.tsx
│   │   │   └── FeeDisplay.tsx
│   │   ├── liquidity/
│   │   │   ├── LiquidityForm.tsx
│   │   │   └── PairSelection.tsx
│   │   └── wallet/
│   │       ├── WalletConnect.tsx
│   │       └── WalletStatus.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── CreateToken.tsx
│   │   ├── CreateLiquidity.tsx
│   │   └── Dashboard.tsx
│   ├── hooks/
│   │   ├── useWallet.ts
│   │   ├── useToken.ts
│   │   └── useLiquidity.ts
│   ├── services/
│   │   ├── wallet.service.ts
│   │   ├── token.service.ts
│   │   ├── liquidity.service.ts
│   │   └── pinata.service.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   ├── validation.ts
│   │   └── transactions.ts
│   ├── types/
│   │   ├── token.types.ts
│   │   ├── wallet.types.ts
│   │   └── liquidity.types.ts
│   ├── styles/
│   │   ├── global.css
│   │   └── theme.ts
│   ├── config/
│   │   ├── solana.config.ts
│   │   └── app.config.ts
│   ├── App.tsx
│   └── index.tsx
├── tsconfig.json
├── package.json
└── README.md