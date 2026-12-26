import Web3, { ContractAbi, SupportedProviders } from "web3";

export const HARDHAT_CHAIN_ID = 31337;
export const HARDHAT_CHAIN_ID_HEX = "0x7a69";

export const getWeb3 = ({
  provider,
}: {
  provider: SupportedProviders | string;
}) => {
  return new Web3(provider);
};

export const getContract = ({
  web3,
  abi,
  address,
}: {
  web3: Web3;
  abi: ContractAbi;
  address: string;
}) => {
  return new web3.eth.Contract(abi, address);
};

export function getErrorMessage(error: unknown): string {
  if (typeof error === "string" && error.trim()) {
    return error;
  }

  if (error && typeof error === "object") {
    const maybeError = error as {
      message?: string;
      data?: { message?: string };
      reason?: string;
    };

    if (maybeError.data?.message) {
      return maybeError.data.message;
    }
    if (maybeError.reason) {
      return maybeError.reason;
    }
    if (maybeError.message) {
      return maybeError.message;
    }
  }

  return "Something went wrong. Please try again.";
}

export function parseChainId(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "bigint") {
    return Number(value);
  }
  if (typeof value === "string" && value.trim()) {
    return Number.parseInt(value, value.startsWith("0x") ? 16 : 10);
  }
  return null;
}
