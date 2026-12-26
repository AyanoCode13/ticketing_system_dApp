# NFTicket

Local Hardhat + Next.js concert ticketing dApp. Browse events, connect a wallet, buy a seat, and view NFT tickets. The contract owner can create events and withdraw funds.

Tickets load from the chain. QR codes are generated locally. Pinata is optional.

## Prerequisites

- Node.js 18 or later
- npm
- [MetaMask](https://metamask.io/) in the browser you will use

## Local run

Use four terminals. Keep the Hardhat node running for the whole session.

### 1. Start the Hardhat node

```bash
cd backend
npm install
npx hardhat node
```

The node listens at `http://127.0.0.1:8545` with chain id `31337`. Leave this process running.

### 2. Deploy the contract and copy the address

In a second terminal:

```bash
cd backend
npm run compile
npm run deploy
```

`npm run compile` writes the Hardhat artifacts and copies the NFTicket ABI into `frontend/src/artifacts/NFTicket.json`.

`npm run deploy` deploys NFTicket to the local node, creates three demo events, and prints:

```text
NFTicket deployed to: 0x...
Created demo events: 3
Contract owner: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

Copy the deployed address. A fresh Hardhat node usually deploys to `0x5FbDB2315678afecb367f032d93F642f64180aa3`, but always use the address printed by the deploy command.

The deployer and owner is Hardhat account #0.

### 3. Set frontend environment variables

```bash
cd frontend
cp .env.example .env.local
```

Edit `frontend/.env.local`:

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourDeployedAddress
NEXT_PUBLIC_CONTRACT_SERVER=http://127.0.0.1:8545
```

`NEXT_PUBLIC_CONTRACT_ADDRESS` is required. `NEXT_PUBLIC_CONTRACT_SERVER` is the JSON-RPC URL the Next.js server uses to read events, seats, and tickets.

Restart `npm run dev` after changing these values.

### 4. Optional Pinata keys

Tickets still mint, list from chain data, and show a local QR when Pinata is unset. To pin metadata to IPFS, add both keys to `frontend/.env.local`:

```bash
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET=your_pinata_secret
```

If either key is missing, or the pin request fails, the purchase continues with an empty metadata URI and the ticket still appears on `/tickets`.

Do not commit `.env.local` or real Pinata keys.

### 5. Connect MetaMask to the local chain

1. Open MetaMask → **Add network** → **Add a network manually**.
2. Enter:
   - Network name: `Hardhat Local`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency symbol: `ETH`
3. Import a Hardhat account: MetaMask → account menu → **Import account** → paste a private key from the `npx hardhat node` output.

Hardhat prints the well-known local keys when the node starts. For this app:

| Role | Account | Address | Private key |
| --- | --- | --- | --- |
| Owner / deployer | #0 | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| Buyer | #1 | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |

These keys are public Hardhat test keys. Use them only on the local node.

4. Switch MetaMask to **Hardhat Local** and select the imported account.
5. If the app shows **Switch network**, approve the Hardhat Local prompt. Connect wallet also tries to add this network when MetaMask does not already have chain `31337`.

### 6. Start the frontend

In a third terminal:

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Catalog: `/`
- Event seat map: `/events/0` (legacy `/0` redirects here)
- Tickets: `/tickets`

Connect the buyer account to purchase a seat. Connect the owner account to create an event and withdraw funds.

## Tests and production build

```bash
cd backend
npx hardhat test
```

```bash
cd frontend
npm run build
```

More detail: [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md).
