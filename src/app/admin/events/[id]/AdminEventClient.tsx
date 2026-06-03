"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Event, SongRequest } from "@prisma/client";
import Link from "next/link";

type Props = { event: Event; songs: SongRequest[] };

export default function AdminEventClient({ event, songs }: Props) {
  const router = useRouter();
  const [completing, setCompleting] = useState(false);
  const isCompleted = event.status === "COMPLETED";

  const openSongs = songs.filter((s) => s.status === "OPEN");
  const queuedSongs = songs.filter((s) => s.status === "QUEUED");

  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  async function handleComplete() {
    if (!confirm(`Mark "${event.title}" as completed? This cannot be undone.`))
      return;
    setCompleting(true);
    await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    router.refresh();
    setCompleting(false);
  }

  async function handleDelete(songId: string, songTitle: string) {
    if (!confirm(`Remove "${songTitle}"?`)) return;
    await fetch(`/api/events/${event.id}/songs/${songId}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link
          href="/admin/events"
          className="text-sm text-purple-600 hover:underline"
        >
          ← All Events
        </Link>

        <div className="mt-4 mb-6 flex items-start justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
            <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
            <p className="text-sm text-gray-500">{event.location}</p>
          </div>
          {isCompleted ? (
            <span className="shrink-0 text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
              Completed
            </span>
          ) : (
            <button
              onClick={handleComplete}
              disabled={completing}
              className="shrink-0 text-sm bg-red-100 text-red-700 px-3 py-2 rounded-lg font-medium hover:bg-red-200 disabled:opacity-50 transition-colors"
            >
              {completing ? "Closing…" : "Close Event"}
            </button>
          )}
        </div>

        {openSongs.length > 0 && (
          <section className="mb-6">
            <h2 className="text-base font-semibold mb-3 text-gray-700">
              Open Duet Requests ({openSongs.length})
            </h2>
            <div className="space-y-2">
              {openSongs.map((song) => (
                <SongRow
                  key={song.id}
                  song={song}
                  onDelete={
                    !isCompleted
                      ? () => handleDelete(song.id, song.songTitle)
                      : undefined
                  }
                />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-base font-semibold mb-3 text-gray-700">
            Queue ({queuedSongs.length})
          </h2>
          {queuedSongs.length === 0 ? (
            <p className="text-center text-gray-400 py-6">
              No songs in queue yet.
            </p>
          ) : (
            <div className="space-y-2">
              {queuedSongs.map((song, i) => (
                <SongRow
                  key={song.id}
                  song={song}
                  position={i + 1}
                  onDelete={
                    !isCompleted
                      ? () => handleDelete(song.id, song.songTitle)
                      : undefined
                  }
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function SongRow({
  song,
  position,
  onDelete,
}: {
  song: SongRequest;
  position?: number;
  onDelete?: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
      {position !== undefined && (
        <span className="text-lg font-bold text-purple-200 w-6 text-center shrink-0">
          {position}
        </span>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{song.songTitle}</p>
        {song.movieName && (
          <p className="text-xs text-gray-400">{song.movieName}</p>
        )}
        <p className="text-sm text-gray-500">
          {song.type === "SOLO"
            ? song.leadSingerName
            : `${song.leadSingerName} & ${song.companionName ?? "waiting…"}`}
        </p>
      </div>
      {onDelete && (
        <button
          onClick={onDelete}
          className="shrink-0 text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
        >
          Remove
        </button>
      )}
    </div>
  );
}
