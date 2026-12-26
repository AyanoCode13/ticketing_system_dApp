"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { TxStatus } from "@/types/blockchain";
import { useBlockchain } from "@/app/providers/blockchain.provider";
import { getErrorMessage } from "@/app/utils/web3";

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

    if (Number(priceEth) < 0 || Number(tickets) < 1) {
      setStatus("error");
      setMessage("Price must be zero or more, and ticket count must be at least 1.");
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
    <section className="panel mt-10 p-5 sm:p-6" aria-labelledby="owner-form-title">
      <p className="text-xs uppercase tracking-[0.2em] text-venue-gold">Owner tools</p>
      <h2 id="owner-form-title" className="mt-2 font-display text-3xl">
        Create an event
      </h2>
      <p className="mt-2 status-copy">
        Price is entered in ETH and converted to wei before it is sent on-chain.
      </p>
      <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={(event) => void handleSubmit(event)}>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Event name
          <input className="field" type="text" name="name" required autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm">
          Date
          <input className="field" type="date" name="date" required />
        </label>
        <label className="grid gap-1.5 text-sm">
          Time
          <input className="field" type="time" name="time" required />
        </label>
        <label className="grid gap-1.5 text-sm sm:col-span-2">
          Location
          <input className="field" type="text" name="location" required autoComplete="off" />
        </label>
        <label className="grid gap-1.5 text-sm">
          Price (ETH)
          <input className="field" type="number" name="price" min="0" step="any" required />
        </label>
        <label className="grid gap-1.5 text-sm">
          Ticket count
          <input className="field" type="number" name="tickets" min={1} step={1} required />
        </label>
        <div className="sm:col-span-2">
          <button className="btn-gold" type="submit" disabled={status === "pending"}>
            {status === "pending" ? "Creating..." : "Add event"}
          </button>
        </div>
      </form>
      {message ? (
        <p
          className={`mt-4 text-sm ${status === "error" ? "text-venue-danger" : "text-venue-gold"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
