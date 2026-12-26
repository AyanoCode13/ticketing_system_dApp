"use client";

import { prepareTicketMetadata } from "@/app/utils/server.functions";
import { formatEth } from "@/app/utils/format";
import { getErrorMessage } from "@/app/utils/web3";
import { useBlockchain } from "@/app/providers/blockchain.provider";
import { TxStatus } from "@/types/blockchain";
import { GetEventDTO } from "@/types/event.dto";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

export default function SeatMap({
  event,
  seatsTaken,
}: {
  event: GetEventDTO;
  seatsTaken: number[];
}) {
  const { contract, account, connect } = useBlockchain();
  const router = useRouter();
  const taken = useMemo(() => new Set(seatsTaken), [seatsTaken]);
  const seatCount = Number(event.maxTickets);
  const remaining = Number(event.tickets);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [status, setStatus] = useState<TxStatus>("idle");
  const [message, setMessage] = useState("");

  const handleBuyTicket = async () => {
    if (selectedSeat === null) {
      setStatus("error");
      setMessage("Select an available seat first.");
      return;
    }

    if (!account) {
      await connect();
      return;
    }

    if (!contract) {
      setStatus("error");
      setMessage("Wallet is not ready yet.");
      return;
    }

    const eventId = Number(event.id);
    setStatus("pending");
    setMessage(`Buying seat ${selectedSeat}...`);

    try {
      let metadataUri = "";
      try {
        metadataUri = await prepareTicketMetadata({
          event,
          seat: selectedSeat,
          owner: account,
        });
      } catch {
        metadataUri = "";
      }

      await contract.methods
        .buyTicket(eventId, selectedSeat, metadataUri)
        .send({ from: account, value: event.price });
      setStatus("success");
      setMessage(`Seat ${selectedSeat} purchased.`);
      setSelectedSeat(null);
      router.refresh();
    } catch (error) {
      setStatus("error");
      setMessage(getErrorMessage(error));
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className="panel order-2 overflow-hidden p-4 sm:p-5 lg:order-1" aria-labelledby="seat-map-title">
        <div className="mb-4 rounded-xl bg-venue-raised px-4 py-3 text-center text-sm uppercase tracking-[0.3em] text-venue-gold">
          Stage
        </div>
        <h2 id="seat-map-title" className="sr-only">
          Seat map
        </h2>
        <ul className="mb-4 flex flex-wrap gap-3 text-xs text-venue-muted">
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-venue-gold" aria-hidden="true" />
            Available
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-venue-cream ring-2 ring-venue-gold-bright" aria-hidden="true" />
            Selected
          </li>
          <li className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-venue-taken" aria-hidden="true" />
            Taken
          </li>
        </ul>
        <div className="grid grid-cols-seats gap-1.5">
          {Array.from({ length: seatCount }, (_, seat) => {
            const isTaken = taken.has(seat);
            const isSelected = selectedSeat === seat;
            return (
              <button
                key={seat}
                type="button"
                disabled={isTaken || remaining <= 0 || status === "pending"}
                aria-pressed={isSelected}
                aria-label={
                  isTaken
                    ? `Seat ${seat} taken`
                    : isSelected
                      ? `Seat ${seat} selected`
                      : `Select seat ${seat}`
                }
                onClick={() => {
                  setSelectedSeat(seat);
                  setStatus("idle");
                  setMessage("");
                }}
                className={`aspect-square rounded-md text-[0.65rem] font-semibold sm:text-xs ${
                  isTaken
                    ? "cursor-not-allowed bg-venue-taken text-venue-muted"
                    : isSelected
                      ? "bg-venue-cream text-venue-bg ring-2 ring-venue-gold-bright ring-offset-2 ring-offset-venue-card"
                      : "bg-venue-gold/90 text-venue-bg hover:bg-venue-gold-bright"
                }`}
              >
                {seat}
              </button>
            );
          })}
        </div>
      </section>

      <aside className="panel order-1 sticky top-28 z-20 h-fit p-5 lg:order-2 lg:top-24">
        <h2 className="font-display text-2xl">Confirm purchase</h2>
        <p className="mt-2 status-copy">
          {remaining <= 0
            ? "This event is sold out."
            : selectedSeat === null
              ? "Choose a seat on the map to continue."
              : `Seat ${selectedSeat} · ${formatEth(event.price)}`}
        </p>
        <button
          className="btn-gold mt-5 w-full"
          type="button"
          onClick={() => void handleBuyTicket()}
          disabled={status === "pending" || remaining <= 0}
        >
          {status === "pending"
            ? "Purchasing..."
            : account
              ? "Buy ticket"
              : "Connect wallet to buy"}
        </button>
        {message ? (
          <p
            className={`mt-3 text-sm ${status === "error" ? "text-venue-danger" : "text-venue-gold"}`}
            role="status"
          >
            {message}
          </p>
        ) : null}
      </aside>
    </div>
  );
}
