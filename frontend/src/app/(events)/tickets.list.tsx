"use client";

import React from "react";
import { useBlockchain } from "../providers/blockchain.provider";
import { getOwnedTickets } from "../utils/server.functions";
import { OwnedTicketDTO } from "@/types/event.dto";
import TicketCard from "./ticket.card";

export default function TicketsList() {
  const { account } = useBlockchain();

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
    <>
      <h1 className="text-4xl text-white text-center">My Tickets</h1>
      {!account ? (
        <p className="text-white text-center mt-3">Connect a wallet to see your tickets.</p>
      ) : null}
      {account && status === "loading" ? (
        <p className="text-white text-center mt-3">Loading tickets...</p>
      ) : null}
      {account && status === "error" ? (
        <p className="text-white text-center mt-3">Could not load tickets from the chain.</p>
      ) : null}
      {account && status === "idle" && tickets.length === 0 ? (
        <p className="text-white text-center mt-3">No tickets yet.</p>
      ) : null}
      <div className="flex flex-row flex-wrap gap-2 justify-center items-center mt-5">
        {tickets.map((ticket) => (
          <TicketCard key={ticket.tokenId} ticket={ticket} />
        ))}
      </div>
    </>
  );
}
