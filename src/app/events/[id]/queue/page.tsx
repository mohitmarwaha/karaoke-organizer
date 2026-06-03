import { notFound } from "next/navigation";
import Link from "next/link";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import QueueList from "@/components/QueueList";

export const dynamic = "force-dynamic";

export default async function QueuePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const songs = await getSongsForEvent(id);
  const queued = songs.filter((s) => s.status === "QUEUED");

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link href={`/events/${id}`} className="text-sm text-purple-600 hover:underline">
          ← Back to Event
        </Link>
        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
          <p className="text-sm text-gray-500 mt-1">Song Queue</p>
        </div>
        <QueueList songs={queued} />
      </div>
    </main>
  );
}
