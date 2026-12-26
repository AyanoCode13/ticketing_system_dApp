import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SeatMap from "@/components/seat-map";
import { getSeatsTaken, viewEvent } from "@/app/utils/nfticket.server";
import { formatEth, remainingSeatsLabel } from "@/app/utils/format";
import { GetEventDTO } from "@/types/event.dto";

export const dynamic = "force-dynamic";

async function loadEvent(id: string): Promise<{ event: GetEventDTO; seatsTaken: number[] } | null> {
  if (!/^\d+$/.test(id)) {
    return null;
  }

  try {
    const event = await viewEvent(id);
    const seatsTaken = await getSeatsTaken(id);
    return { event, seatsTaken };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const loaded = await loadEvent(params.id);
  if (!loaded) {
    return { title: "Event not found" };
  }
  return { title: loaded.event._name };
}

export default async function EventPage({
  params,
}: {
  params: { id: string };
}) {
  const loaded = await loadEvent(params.id);
  if (!loaded) {
    notFound();
  }

  const { event, seatsTaken } = loaded;

  return (
    <main className="page-shell">
      <Link href="/" className="btn-ghost">
        Back to catalog
      </Link>
      <section className="mt-6">
        <p className="text-xs uppercase tracking-[0.2em] text-venue-gold">Seat map</p>
        <h1 className="mt-2 font-display text-4xl">{event._name}</h1>
        <dl className="mt-4 grid gap-3 text-sm text-venue-muted sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt>Date</dt>
            <dd className="text-venue-cream">{event._date}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd className="text-venue-cream">{event._time}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd className="text-venue-cream">{event._location}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd className="text-venue-gold">{formatEth(event.price)}</dd>
          </div>
        </dl>
        <p className="mt-3 status-copy">
          {remainingSeatsLabel(event.tickets, event.maxTickets)}
        </p>
      </section>
      <div className="mt-8">
        <SeatMap event={event} seatsTaken={seatsTaken} />
      </div>
    </main>
  );
}
