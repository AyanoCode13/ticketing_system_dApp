"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { TxStatus } from "@/types/blockchain";
import { useBlockchain } from "../providers/blockchain.provider";
import { getErrorMessage } from "../utils/web3";

export default function AddEventForm() {
  const { web3, contract, account, isOwner } = useBlockchain();
  const router = useRouter();
  const [status, setStatus] = useState<TxStatus>("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (!web3 || !contract || !account) {
      setStatus("error");
      setMessage("Connect the owner wallet before creating an event.");
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const priceEth = String(data.get("price") ?? "").trim();
    const date = String(data.get("date") ?? "").trim();
    const time = String(data.get("time") ?? "").trim();
    const location = String(data.get("location") ?? "").trim();
    const tickets = String(data.get("tickets") ?? "").trim();

    if (!name || !priceEth || !date || !time || !location || !tickets) {
      setStatus("error");
      setMessage("Fill in every event field.");
      return;
    }

    setStatus("pending");
    setMessage("Creating event...");

    try {
      const priceWei = web3.utils.toWei(priceEth, "ether");
      await contract.methods
        .createEvent(name, priceWei, date, time, location, tickets)
        .send({ from: account });
      setStatus("success");
      setMessage("Event created.");
      form.reset();
      router.refresh();
    } catch (error) {
      setStatus("error");
      setMessage(getErrorMessage(error));
    }
  };

  if (!isOwner) {
    return null;
  }

  return (
    <form className="flex flex-col p-5 w-60" onSubmit={(event) => void handleSubmit(event)}>
      <input type="text" name="name" placeholder="Event Name" className="p-5" />
      <input type="date" name="date" placeholder="Date" className="p-5" />
      <input type="time" name="time" placeholder="Time" className="p-5" />
      <input type="text" name="location" placeholder="Location" className="p-5" />
      <input
        type="number"
        name="price"
        placeholder="Price (ETH)"
        min="0"
        step="any"
        className="p-5"
      />
      <input type="number" name="tickets" placeholder="Tickets" min={0} className="p-5" />
      <button className="bg-white p-5" type="submit" disabled={status === "pending"}>
        {status === "pending" ? "Creating..." : "Add Event"}
      </button>
      {message ? <p className="text-white pt-3">{message}</p> : null}
    </form>
  );
}
