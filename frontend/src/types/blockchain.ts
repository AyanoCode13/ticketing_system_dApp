import type { Contract, ContractAbi, Web3 } from "web3";

export type TxStatus = "idle" | "pending" | "success" | "error";

export type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
};

export type NfticketContract = Contract<ContractAbi>;

export type BlockchainContextValue = {
  web3: Web3 | null;
  contract: NfticketContract | null;
  account: string;
  owner: string;
  chainId: number | null;
  isOwner: boolean;
  connectStatus: TxStatus;
  connectError: string;
  connect: () => Promise<void>;
  switchToLocalChain: () => Promise<void>;
};
