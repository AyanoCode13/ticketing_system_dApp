import { OwnedTicketDTO } from "@/types/event.dto";

export default function TicketCard({ ticket }: { ticket: OwnedTicketDTO }) {
  return (
    <article className="panel flex flex-col p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-venue-gold">NFT ticket</p>
      <h2 className="mt-2 font-display text-2xl">{ticket.eventName}</h2>
      <dl className="mt-3 grid gap-1 text-sm text-venue-muted">
        <div className="flex justify-between gap-3">
          <dt>Date</dt>
          <dd className="text-venue-cream">{ticket.date}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Time</dt>
          <dd className="text-venue-cream">{ticket.time}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Location</dt>
          <dd className="text-right text-venue-cream">{ticket.location}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Seat</dt>
          <dd className="text-venue-cream">{ticket.seat}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Token</dt>
          <dd className="text-venue-cream">{ticket.tokenId}</dd>
        </div>
      </dl>
      {ticket.qrDataUrl ? (
        // Data URLs are generated in memory and are not served from disk or Pinata.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="mx-auto mt-4 rounded-xl bg-white p-2"
          src={ticket.qrDataUrl}
          alt={`QR code for ${ticket.eventName} seat ${ticket.seat}`}
          width={200}
          height={200}
        />
      ) : null}
    </article>
  );
}
