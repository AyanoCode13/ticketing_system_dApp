import type { Metadata } from "next";
import TicketsList from "@/components/tickets-list";

export const metadata: Metadata = {
  title: "My tickets",
};

export default function TicketsPage() {
  return (
    <main className="page-shell">
      <TicketsList />
    </main>
  );
}
