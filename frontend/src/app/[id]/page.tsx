import { notFound, redirect } from "next/navigation";

export default function LegacyEventPage({
  params,
}: {
  params: { id: string };
}) {
  if (!/^\d+$/.test(params.id)) {
    notFound();
  }

  redirect(`/events/${params.id}`);
}
