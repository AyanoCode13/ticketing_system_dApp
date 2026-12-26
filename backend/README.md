# NFTicket backend

Hardhat project for the NFTicket ERC-721 contract.

## Install

```bash
npm install
```

## Compile

```bash
npm run compile
```

This runs `hardhat compile` and copies the NFTicket ABI to `frontend/src/artifacts/NFTicket.json`. The frontend imports that ABI-only file.

## Test

```bash
npx hardhat test
```

or:

```bash
npm test
```

Tests cover deployment, event creation, purchases, invalid event ids, taken seats, sold-out inventory, overpayment refunds, ticket lookup, and withdraw.

## Local node

```bash
npx hardhat node
```

Keep this process running. RPC URL: `http://127.0.0.1:8545`. Chain id: `31337`.

Hardhat prints 20 funded accounts and their private keys. Account #0 is the contract owner after deploy:

- Address: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`
- Private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`

Use a different account, such as #1, when buying tickets as a customer.

## Deploy

With the local node running:

```bash
npm run deploy
```

This is equivalent to:

```bash
npx hardhat run ignition/modules/NFTicketDeploy.ts --network localhost
```

The script deploys NFTicket with `(name, symbol, owner)`, where owner is the first Hardhat account, then creates three demo events. Copy the printed contract address into `frontend/.env.local` as `NEXT_PUBLIC_CONTRACT_ADDRESS`.

If you restart `npx hardhat node`, deploy again and update the frontend address if it changed.

## Frontend

After deploy, follow [../frontend/README.md](../frontend/README.md) to set env vars, connect MetaMask, and start Next.js. The full sequence is in the [root README](../README.md).
