# GiftArc

Starter monorepo for a real Arc-connected NFT dApp.

## Stack
- Solidity + Hardhat
- Next.js + ethers
- MetaMask / Rabby
- Arc Testnet

## Quick start

### Contract
```bash
npm install
npm install @openzeppelin/contracts
cp .env.example .env
npm run compile
npm run deploy:arc
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Fill `NEXT_PUBLIC_CONTRACT_ADDRESS` in `frontend/.env.local` after deploying.
