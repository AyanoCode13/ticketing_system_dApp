"use client";

import React from "react";
import Link from "next/link";
import { useBlockchain } from "@/app/providers/blockchain.provider";
import { getOwnedTickets } from "@/app/utils/server.functions";
import { OwnedTicketDTO } from "@/types/event.dto";
import TicketCard from "./ticket-card";

export default function TicketsList() {
  const { account, connect, connectStatus } = useBlockchain();

  const [tickets, setTickets] = React.useState<OwnedTicketDTO[]>([]);
  const [status, setStatus] = React.useState<"idle" | "loading" | "error">("idle");

  React.useEffect(() => {
    const loadTickets = async () => {
      if (!account) {
        setTickets([]);
        setStatus("idle");
        return;
      }

      setStatus("loading");
      try {
        const owned = await getOwnedTickets(account);
        setTickets(owned);
        setStatus("idle");
      } catch {
        setTickets([]);
        setStatus("error");
      }
    };

    void loadTickets();
  }, [account]);

  return (
    <section aria-labelledby="tickets-title">
      <h1 id="tickets-title" className="font-display text-4xl">
        My tickets
      </h1>
      <p className="mt-2 max-w-2xl status-copy">
        Tickets load from the chain for the connected wallet. QR codes are generated in the browser.
      </p>

      {!account ? (
        <div className="panel mt-8 p-6">
          <p className="text-venue-cream">Connect a wallet to see your tickets.</p>
          <button
            className="btn-gold mt-4"
            type="button"
            onClick={() => void connect()}
            disabled={connectStatus === "pending"}
          >
            {connectStatus === "pending" ? "Connecting..." : "Connect wallet"}
          </button>
        </div>
      ) : null}

      {account && status === "loading" ? (
        <p className="mt-8 status-copy">Loading tickets...</p>
      ) : null}

      {account && status === "error" ? (
        <div className="panel mt-8 p-6" role="alert">
          <p className="text-venue-danger">Could not load tickets from the chain.</p>
        </div>
      ) : null}

      {account && status === "idle" && tickets.length === 0 ? (
        <div className="panel mt-8 p-6">
          <p className="text-venue-cream">No tickets yet.</p>
          <Link href="/" className="btn-ghost mt-4">
            Browse events
          </Link>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.tokenId} ticket={ticket} />
        ))}
      </div>
    </section>
  );
}
