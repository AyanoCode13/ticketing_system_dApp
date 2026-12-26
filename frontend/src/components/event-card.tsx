import Link from "next/link";
import { GetEventDTO } from "@/types/event.dto";
import { formatEth, remainingSeatsLabel } from "@/app/utils/format";

export default function EventCard(event: GetEventDTO) {
  const soldOut = Number(event.tickets) <= 0;

  return (
    <li className="panel flex h-full flex-col p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-venue-gold">Live event</p>
      <h2 className="mt-2 font-display text-2xl text-venue-cream">{event._name}</h2>
      <dl className="mt-4 grid gap-2 text-sm text-venue-muted">
        <div className="flex justify-between gap-3">
          <dt>Date</dt>
          <dd className="text-venue-cream">{event._date}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Time</dt>
          <dd className="text-venue-cream">{event._time}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Location</dt>
          <dd className="text-right text-venue-cream">{event._location}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Price</dt>
          <dd className="text-venue-gold">{formatEth(event.price)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>Availability</dt>
          <dd className="text-venue-cream">
            {soldOut ? "Sold out" : remainingSeatsLabel(event.tickets, event.maxTickets)}
          </dd>
        </div>
      </dl>
      <Link href={`/events/${event.id}`} className="btn-gold mt-5 w-full">
        {soldOut ? "View seats" : "Choose seats"}
      </Link>
    </li>
  );
}
