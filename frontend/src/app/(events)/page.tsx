import { GetEventDTO } from "./../../types/event.dto";
import EventCard from "./event.card";
import AddEventForm from "./add-event.form";
import TicketsList from "./tickets.list";
import { viewAllEvents } from "../utils/nfticket.server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const events: GetEventDTO[] = await viewAllEvents();

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <TicketsList />
      <AddEventForm />
      <ul className="flex flex-wrap gap-3">
        {events.map((event: GetEventDTO) => {
          return <EventCard key={event.id} {...event} />;
        })}
      </ul>
    </main>
  );
}
