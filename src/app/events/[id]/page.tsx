import { notFound } from "next/navigation";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import EventPageClient from "./EventPageClient";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const songs = await getSongsForEvent(id);
  const openDuets = songs.filter((s) => s.status === "OPEN");

  return <EventPageClient event={event} openDuets={openDuets} />;
}
