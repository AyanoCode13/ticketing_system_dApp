import { GetEventDTO } from "@/types/event.dto";
import EventCard from "@/components/event-card";
import AddEventForm from "@/components/add-event-form";
import { viewAllEvents } from "./utils/nfticket.server";

export const dynamic = "force-dynamic";

export default async function Home() {
  let events: GetEventDTO[] = [];
  let loadError = "";

  try {
    events = await viewAllEvents();
  } catch {
    loadError = "Could not load events from the chain. Check the local node and contract address.";
  }

  return (
    <main className="page-shell">
      <section className="panel overflow-hidden px-5 py-10 sm:px-8">
        <p className="text-xs uppercase tracking-[0.28em] text-venue-gold">On-chain box office</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight sm:text-5xl">
          Pick a night. Choose a seat. Keep the ticket in your wallet.
        </h1>
        <p className="mt-4 max-w-2xl text-venue-muted">
          Browse the catalog, open a seat map, and mint an NFT ticket without leaving the venue.
        </p>
      </section>

      {loadError ? (
        <div className="panel mt-8 p-6" role="alert">
          <h2 className="font-display text-2xl">Catalog unavailable</h2>
          <p className="mt-2 text-venue-danger">{loadError}</p>
        </div>
      ) : null}

      {!loadError && events.length === 0 ? (
        <div className="panel mt-8 p-6">
          <h2 className="font-display text-2xl">No events yet</h2>
          <p className="mt-2 status-copy">
            The catalog is empty. The contract owner can create the first show below.
          </p>
        </div>
      ) : null}

      {!loadError && events.length > 0 ? (
        <section className="mt-8" aria-labelledby="catalog-title">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 id="catalog-title" className="font-display text-3xl">
              Upcoming events
            </h2>
            <p className="status-copy">{events.length} listed</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} {...event} />
            ))}
          </ul>
        </section>
      ) : null}

      <AddEventForm />
    </main>
  );
}
