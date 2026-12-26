import { OwnedTicketDTO } from "@/types/event.dto";

export default function TicketCard({ ticket }: { ticket: OwnedTicketDTO }) {
  return (
    <div className="flex flex-col bg-blue-300 p-2 rounded-md">
      <h3 className="text-xl text-white text-center">{ticket.eventName}</h3>

      <p className="text-white text-center">{ticket.date}</p>
      <p className="text-white text-center">{ticket.time}</p>
      <p className="text-white text-center">{ticket.location}</p>
      <p className="text-white text-center">{"Seat:" + ticket.seat}</p>
      <p className="text-white text-center">{"Token:" + ticket.tokenId}</p>

      {ticket.qrDataUrl ? (
        // Data URLs are generated in memory and are not served from disk or Pinata.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ticket.qrDataUrl}
          alt={`QR code for ${ticket.eventName} seat ${ticket.seat}`}
          width={200}
          height={200}
        />
      ) : null}
    </div>
  );
}
