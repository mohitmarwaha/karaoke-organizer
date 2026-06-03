"use client";

import { useRouter } from "next/navigation";
import type { Event, SongRequest } from "@prisma/client";
import SongRequestForm from "@/components/SongRequestForm";
import OpenDuetsList from "@/components/OpenDuetsList";
import Link from "next/link";

type Props = { event: Event; openDuets: SongRequest[] };

export default function EventPageClient({ event, openDuets }: Props) {
  const router = useRouter();
  const isCompleted = event.status === "COMPLETED";

  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link
          href="/"
          className="text-sm text-purple-600 hover:underline"
        >
          ← All Events
        </Link>

        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
          <p className="text-sm text-gray-500">{event.location}</p>
          {isCompleted && (
            <span className="inline-block mt-2 text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
              This event has ended
            </span>
          )}
        </div>

        <Link
          href={`/events/${event.id}/queue`}
          className="block text-center text-sm text-purple-600 hover:underline mb-6"
        >
          View Song Queue →
        </Link>

        {!isCompleted && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Add Your Song</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <SongRequestForm
                eventId={event.id}
                onSubmitted={() => router.refresh()}
              />
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-4">Open Duet Slots</h2>
          <OpenDuetsList
            eventId={event.id}
            songs={openDuets}
            onClaimed={() => router.refresh()}
            disabled={isCompleted}
          />
        </section>
      </div>
    </main>
  );
}
