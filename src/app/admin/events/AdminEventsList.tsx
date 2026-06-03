"use client";

import type { Event } from "@prisma/client";
import Link from "next/link";

export default function AdminEventsList({ events }: { events: Event[] }) {
  if (events.length === 0) {
    return <p className="text-center text-gray-400 py-8">No events yet. Create one!</p>;
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <Link key={event.id} href={`/admin/events/${event.id}`}>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{event.title}</p>
                <p className="text-sm text-gray-500">
                  {new Date(event.date).toLocaleDateString("en-US", {
                    weekday: "short", month: "short", day: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </p>
                <p className="text-sm text-gray-500">{event.location}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                event.status === "OPEN" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
              }`}>
                {event.status === "OPEN" ? "Open" : "Completed"}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
