"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Web3 } from "web3";
import abi from "@/artifacts/NFTicket.json";
import {
  BlockchainContextValue,
  EthereumProvider,
  NfticketContract,
  TxStatus,
} from "@/types/blockchain";
import {
  HARDHAT_CHAIN_ID,
  HARDHAT_CHAIN_ID_HEX,
  getContract,
  getErrorMessage,
  getWeb3,
  parseChainId,
} from "../utils/web3";

const defaultContext: BlockchainContextValue = {
  web3: null,
  contract: null,
  account: "",
  owner: "",
  chainId: null,
  isOwner: false,
  connectStatus: "idle",
  connectError: "",
  connect: async () => undefined,
  switchToLocalChain: async () => undefined,
};

export const BlockchainProvider = createContext<BlockchainContextValue>(defaultContext);

export function useBlockchain() {
  return useContext(BlockchainProvider);
}

function getEthereum(): EthereumProvider | null {
  if (typeof window === "undefined") {
    return null;
  }
  return (window as Window & { ethereum?: EthereumProvider }).ethereum ?? null;
}

function getLocalRpcUrl() {
  return process.env.NEXT_PUBLIC_CONTRACT_SERVER || "http://127.0.0.1:8545";
}

async function ensureHardhatChain(ethereum: EthereumProvider) {
  const currentChainId = parseChainId(
    await ethereum.request({ method: "eth_chainId" })
  );

  if (currentChainId === HARDHAT_CHAIN_ID) {
    return currentChainId;
  }

  try {
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: HARDHAT_CHAIN_ID_HEX }],
    });
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? Number((error as { code?: number }).code)
        : undefined;

    if (code !== 4902) {
      throw error;
    }

    await ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: HARDHAT_CHAIN_ID_HEX,
          chainName: "Hardhat Local",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: [getLocalRpcUrl()],
        },
      ],
    });
  }

  return HARDHAT_CHAIN_ID;
}

export function BlockchainContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [web3, setWeb3] = useState<Web3 | null>(null);
  const [contract, setContract] = useState<NfticketContract | null>(null);
  const [account, setAccount] = useState("");
  const [owner, setOwner] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [connectStatus, setConnectStatus] = useState<TxStatus>("idle");
  const [connectError, setConnectError] = useState("");

  const refreshOwner = useCallback(async (nextContract: NfticketContract | null) => {
    if (!nextContract) {
      setOwner("");
      return;
    }

    try {
      const nextOwner = (await nextContract.methods.owner().call()) as string;
      setOwner(nextOwner);
    } catch (error) {
      setOwner("");
      setConnectError(getErrorMessage(error));
    }
  }, []);

  useEffect(() => {
    const ethereum = getEthereum();
    if (!ethereum) {
      return;
    }

    const nextWeb3 = getWeb3({ provider: ethereum });
    const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    const nextContract = address
      ? getContract({ web3: nextWeb3, abi: abi.abi, address })
      : null;

    setWeb3(nextWeb3);
    setContract(nextContract);

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = Array.isArray(args[0]) ? (args[0] as string[]) : [];
      setAccount(accounts[0] ?? "");
      if (!accounts[0]) {
        setConnectStatus("idle");
      }
    };

    const handleChainChanged = (...args: unknown[]) => {
      setChainId(parseChainId(args[0]));
    };

    ethereum.on?.("accountsChanged", handleAccountsChanged);
    ethereum.on?.("chainChanged", handleChainChanged);

    const restoreSession = async () => {
      try {
        const [accounts, currentChainId] = await Promise.all([
          ethereum.request({ method: "eth_accounts" }) as Promise<string[]>,
          ethereum.request({ method: "eth_chainId" }),
        ]);
        setAccount(accounts[0] ?? "");
        setChainId(parseChainId(currentChainId));
        await refreshOwner(nextContract);
      } catch (error) {
        setConnectError(getErrorMessage(error));
      }
    };

    void restoreSession();

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [refreshOwner]);

  const switchToLocalChain = useCallback(async () => {
    const ethereum = getEthereum();
    if (!ethereum) {
      setConnectStatus("error");
      setConnectError("No wallet found. Install MetaMask to continue.");
      return;
    }

    setConnectStatus("pending");
    setConnectError("");

    try {
      const nextChainId = await ensureHardhatChain(ethereum);
      setChainId(nextChainId);
      setConnectStatus("success");
    } catch (error) {
      setConnectStatus("error");
      setConnectError(getErrorMessage(error));
    }
  }, []);

  const connect = useCallback(async () => {
    const ethereum = getEthereum();
    if (!ethereum) {
      setConnectStatus("error");
      setConnectError("No wallet found. Install MetaMask to continue.");
      return;
    }

    setConnectStatus("pending");
    setConnectError("");

    try {
      const nextChainId = await ensureHardhatChain(ethereum);
      setChainId(nextChainId);

      const accounts = (await ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];
      setAccount(accounts[0] ?? "");

      const nextWeb3 = getWeb3({ provider: ethereum });
      const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
      if (!address) {
        throw new Error("NEXT_PUBLIC_CONTRACT_ADDRESS is not set");
      }
      const nextContract = getContract({
        web3: nextWeb3,
        abi: abi.abi,
        address,
      });

      setWeb3(nextWeb3);
      setContract(nextContract);
      await refreshOwner(nextContract);
      setConnectStatus("success");
    } catch (error) {
      setConnectStatus("error");
      setConnectError(getErrorMessage(error));
    }
  }, [refreshOwner]);

  const value = useMemo<BlockchainContextValue>(
    () => ({
      web3,
      contract,
      account,
      owner,
      chainId,
      isOwner: Boolean(
        owner && account && owner.toLowerCase() === account.toLowerCase()
      ),
      connectStatus,
      connectError,
      connect,
      switchToLocalChain,
    }),
    [web3, contract, account, owner, chainId, connectStatus, connectError, connect, switchToLocalChain]
  );

  return (
    <BlockchainProvider.Provider value={value}>
      {children}
    </BlockchainProvider.Provider>
  );
}
