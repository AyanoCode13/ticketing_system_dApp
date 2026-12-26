"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TxStatus } from "@/types/blockchain";
import { useBlockchain } from "./providers/blockchain.provider";
import { HARDHAT_CHAIN_ID, getErrorMessage } from "./utils/web3";

const links = [
  { href: "/", label: "Catalog" },
  { href: "/tickets", label: "Tickets" },
];

export default function NavBar() {
  const pathname = usePathname();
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
    ? `${account.slice(0, 6)}…${account.slice(-4)}`
    : "";

  const isCatalogActive = pathname === "/" || pathname.startsWith("/events/");

  return (
    <header className="sticky top-0 z-40 border-b border-venue-line/80 bg-venue-bg/90 backdrop-blur">
      <nav
        className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between"
        aria-label="Primary"
      >
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="font-display text-2xl tracking-wide text-venue-gold">
            NFTicket
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  (link.href === "/" ? isCatalogActive : pathname === link.href)
                    ? "bg-venue-gold text-venue-bg"
                    : "text-venue-cream hover:text-venue-gold"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3 py-1.5 text-sm ${
                (link.href === "/" ? isCatalogActive : pathname === link.href)
                  ? "bg-venue-gold text-venue-bg"
                  : "text-venue-cream hover:text-venue-gold"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-2 lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            {account ? (
              <p className="rounded-full border border-venue-line px-3 py-1.5 text-sm text-venue-cream">
                {truncatedAccount}
              </p>
            ) : (
              <button
                className="btn-gold"
                type="button"
                onClick={() => void connect()}
                disabled={connectStatus === "pending"}
              >
                {connectStatus === "pending" ? "Connecting..." : "Connect wallet"}
              </button>
            )}
            {isOwner ? (
              <button
                className="btn-ghost"
                type="button"
                onClick={() => void withdrawFundsHandler()}
                disabled={withdrawStatus === "pending"}
              >
                {withdrawStatus === "pending" ? "Withdrawing..." : "Withdraw funds"}
              </button>
            ) : null}
          </div>
          {connectStatus === "error" && connectError ? (
            <p className="text-sm text-venue-danger" role="alert">
              {connectError}
            </p>
          ) : null}
          {connectStatus === "success" && account ? (
            <p className="text-sm text-venue-gold">Wallet connected.</p>
          ) : null}
          {account && chainId !== null && chainId !== HARDHAT_CHAIN_ID ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm text-venue-danger">
                Switch to the local Hardhat network to continue.
              </p>
              <button
                className="btn-ghost"
                type="button"
                onClick={() => void switchToLocalChain()}
                disabled={connectStatus === "pending"}
              >
                Switch network
              </button>
            </div>
          ) : null}
          {withdrawMessage ? (
            <p
              className={`text-sm ${
                withdrawStatus === "error" ? "text-venue-danger" : "text-venue-gold"
              }`}
              role="status"
            >
              {withdrawMessage}
            </p>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
