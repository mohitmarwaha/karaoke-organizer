import Link from "next/link";
import type { Event } from "@prisma/client";

export default function EventCard({ event }: { event: Event }) {
  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <Link href={`/events/${event.id}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900">{event.title}</h2>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full ${
              event.status === "OPEN"
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {event.status === "OPEN" ? "Open" : "Completed"}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
        <p className="text-sm text-gray-500">{event.location}</p>
      </div>
    </Link>
  );
}
