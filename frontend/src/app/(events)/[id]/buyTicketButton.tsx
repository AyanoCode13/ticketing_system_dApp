"use client";

import { createQR } from "@/app/utils/server.functions";
import { getErrorMessage } from "@/app/utils/web3";
import { useBlockchain } from "@/app/providers/blockchain.provider";
import { TxStatus } from "@/types/blockchain";
import { GetEventDTO } from "@/types/event.dto";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PiArmchairFill } from "react-icons/pi";

export default function BuyTicketButton({
  event,
  seat,
  taken,
}: {
  event: GetEventDTO;
  seat: number;
  taken: boolean;
}) {
  const { contract, account, connect } = useBlockchain();
  const router = useRouter();
  const [status, setStatus] = useState<TxStatus>("idle");
  const [message, setMessage] = useState("");

  const handleBuyTicket = async () => {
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
    setMessage(`Buying seat ${seat}...`);

    try {
      let metadataUri = "";
      try {
        const { IpfsHash } = await createQR({
          event,
          seat,
          owner: account,
          path: "./public/" + event._name + eventId + "E" + seat + ".png",
          url: "https://localhost:3000",
        });
        metadataUri = `${eventId}${seat}${IpfsHash}`;
      } catch {
        metadataUri = "";
      }

      await contract.methods
        .buyTicket(eventId, seat, metadataUri)
        .send({ from: account, value: event.price });
      setStatus("success");
      setMessage(`Seat ${seat} purchased.`);
      router.refresh();
    } catch (error) {
      setStatus("error");
      setMessage(getErrorMessage(error));
    }
  };

  return (
    <div className="flex flex-col items-center">
      {taken ? (
        <button
          className="text-xl p-3 text-white bg-red-950 rounded-full"
          disabled
          type="button"
          aria-label={`Seat ${seat} taken`}
        >
          <PiArmchairFill />
        </button>
      ) : (
        <button
          className="text-xl p-3 text-white bg-blue-950 rounded-full"
          onClick={() => void handleBuyTicket()}
          disabled={status === "pending"}
          type="button"
          aria-label={`Buy seat ${seat}`}
        >
          <PiArmchairFill />
        </button>
      )}
      {message ? <span className="text-xs text-white max-w-24 text-center">{message}</span> : null}
    </div>
  );
}
