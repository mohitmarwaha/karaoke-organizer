import { getEvents } from "@/lib/events";
import EventCard from "@/components/EventCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await getEvents();
  const openEvents = events.filter((e) => e.status === "OPEN");
  const completedEvents = events.filter((e) => e.status === "COMPLETED");

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center text-purple-700 mb-2">🎤 Karaoke Night</h1>
        <p className="text-center text-gray-500 mb-8">Sign up to sing!</p>

        {openEvents.length === 0 && completedEvents.length === 0 && (
          <p className="text-center text-gray-400 mt-16">No upcoming events yet.</p>
        )}

        {openEvents.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Upcoming Events
            </h2>
            <div className="space-y-3">
              {openEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        )}

        {completedEvents.length > 0 && (
          <details className="mt-4">
            <summary className="text-sm font-semibold text-gray-400 uppercase tracking-wide cursor-pointer">
              Past Events ({completedEvents.length})
            </summary>
            <div className="space-y-3 mt-3">
              {completedEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </details>
        )}
      </div>
    </main>
  );
}
