# NFTicket frontend

Next.js 14 App Router UI for the NFTicket contract. Catalog, seat maps, wallet connect, ticket gallery, and owner tools.

## Prerequisites

Start the Hardhat node, compile, and deploy first. See [../backend/README.md](../backend/README.md) and the [root README](../README.md).

## Environment

Copy the example file and fill in the deployed contract address:

```bash
cp .env.example .env.local
```

`frontend/.env.example`:

```bash
# Required for catalog, event, and ticket reads
NEXT_PUBLIC_CONTRACT_ADDRESS=
NEXT_PUBLIC_CONTRACT_SERVER=http://127.0.0.1:8545

# Optional. Tickets still mint and list from chain data when these are empty.
PINATA_API_KEY=
PINATA_SECRET=
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CONTRACT_ADDRESS` | Yes | NFTicket address printed by `npm run deploy` in `backend/` |
| `NEXT_PUBLIC_CONTRACT_SERVER` | Yes | Local JSON-RPC URL. Use `http://127.0.0.1:8545` |
| `PINATA_API_KEY` | No | Pinata API key for optional IPFS metadata |
| `PINATA_SECRET` | No | Pinata secret for optional IPFS metadata |

On-chain ticket listing and local QR generation work with Pinata unset. Set both Pinata variables only if you want metadata pinned. Never commit `.env.local`.

Restart the Next.js server after editing env vars.

## MetaMask

1. Add a network:
   - Network name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency symbol: `ETH`
2. Import Hardhat account #0 to create events and withdraw, or account #1 to buy tickets. Private keys are printed by `npx hardhat node`.
3. Switch MetaMask to **Hardhat Local**.
4. In the app, click **Connect wallet**. If MetaMask is on another chain, approve the switch to chain `31337`. Use **Switch network** if the navbar asks for it.

The owner account is `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`. Owner tools appear only when that account is connected.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Route | What it shows |
| --- | --- |
| `/` | Event catalog and owner create-event form |
| `/events/[id]` | Event detail and seat map |
| `/tickets` | Tickets owned by the connected wallet, with local QR codes |
| `/[id]` | Redirects to `/events/[id]` |

## Production build

```bash
npm run build
npm start
```

`npm run build` needs `NEXT_PUBLIC_CONTRACT_ADDRESS` and `NEXT_PUBLIC_CONTRACT_SERVER` available, because catalog and event pages read the chain at request time.
