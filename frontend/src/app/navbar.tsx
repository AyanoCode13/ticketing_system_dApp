"use client";

import { useState } from "react";
import { TxStatus } from "@/types/blockchain";
import { useBlockchain } from "./providers/blockchain.provider";
import { HARDHAT_CHAIN_ID, getErrorMessage } from "./utils/web3";

export default function NavBar() {
  const {
    web3,
    contract,
    account,
    isOwner,
    chainId,
    connect,
    switchToLocalChain,
    connectStatus,
    connectError,
  } = useBlockchain();
  const [withdrawStatus, setWithdrawStatus] = useState<TxStatus>("idle");
  const [withdrawMessage, setWithdrawMessage] = useState("");

  const withdrawFundsHandler = async () => {
    if (!web3 || !contract || !account) {
      setWithdrawStatus("error");
      setWithdrawMessage("Connect the owner wallet before withdrawing.");
      return;
    }

    setWithdrawStatus("pending");
    setWithdrawMessage("Withdrawing funds...");

    try {
      const owner = (await contract.methods.owner().call()) as string;
      if (owner.toLowerCase() !== account.toLowerCase()) {
        throw new Error("Only the contract owner can withdraw funds.");
      }

      await contract.methods.withdrawFunds().send({ from: account });
      setWithdrawStatus("success");
      setWithdrawMessage("Funds withdrawn.");
    } catch (error) {
      setWithdrawStatus("error");
      setWithdrawMessage(getErrorMessage(error));
    }
  };

  const truncatedAccount = account
    ? `${account.slice(0, 8)}...${account.slice(-4)}`
    : "Connect";

  return (
    <nav className="navbar">
      <div>
        {account ? (
          <button className="navbar-logo" type="button">
            Account: {truncatedAccount}
          </button>
        ) : (
          <button
            className="navbar-logo"
            type="button"
            onClick={() => void connect()}
            disabled={connectStatus === "pending"}
          >
            {connectStatus === "pending" ? "Connecting..." : `Account: ${truncatedAccount}`}
          </button>
        )}
        {connectStatus === "error" && connectError ? (
          <p className="text-white text-center">{connectError}</p>
        ) : null}
        {connectStatus === "success" && account ? (
          <p className="text-white text-center">Wallet connected.</p>
        ) : null}
        {account && chainId !== null && chainId !== HARDHAT_CHAIN_ID ? (
          <div>
            <p className="text-white text-center">
              Switch to the local Hardhat network to continue.
            </p>
            <button
              className="navbar-logo"
              type="button"
              onClick={() => void switchToLocalChain()}
              disabled={connectStatus === "pending"}
            >
              Switch network
            </button>
          </div>
        ) : null}
      </div>
      {isOwner ? (
        <div>
          <button
            className="navbar-logo"
            type="button"
            onClick={() => void withdrawFundsHandler()}
            disabled={withdrawStatus === "pending"}
          >
            {withdrawStatus === "pending" ? "Withdrawing..." : "Withdraw Funds"}
          </button>
          {withdrawMessage ? (
            <p className="text-white text-center">{withdrawMessage}</p>
          ) : null}
        </div>
      ) : null}
    </nav>
  );
}
