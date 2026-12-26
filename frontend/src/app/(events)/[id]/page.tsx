import BuyTicketButton from "./buyTicketButton";
import BackToEventsButton from "./backToEventsButton";
import { getSeatsTaken, viewEvent } from "@/app/utils/nfticket.server";
import { GetEventDTO } from "@/types/event.dto";

export const dynamic = "force-dynamic";

export default async function EventPage({
  params,
}: {
  params: { id: string };
}) {
  let event: GetEventDTO;
  let seatsTaken: number[] = [];

  try {
    event = await viewEvent(params.id);
    seatsTaken = await getSeatsTaken(params.id);
  } catch {
    return (
      <main className="flex flex-col justify-center items-center p-24">
        <BackToEventsButton />
        <p className="text-white text-2xl">Event not found.</p>
      </main>
    );
  }

  return (
    <main className="flex flex-col justify-center items-center">
      <div className="flex flex-row w-full justify-center">
        <BackToEventsButton />
        <div className=" bg-black text-white text-center rounded-xl p-5 m-5 w-5/6">
          Screen
        </div>
      </div>

      <div className=" grid grid-cols-10 gap-3">
        {Array.from({ length: Number(event.maxTickets) }, (_, i) => i).map((seat) => {
          return (
            <BuyTicketButton
              key={seat}
              event={event}
              seat={seat}
              taken={seatsTaken.includes(seat)}
            />
          );
        })}
      </div>
    </main>
  );
}
