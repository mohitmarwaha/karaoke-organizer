"use client";

import { useState } from "react";
import type { SongRequest } from "@prisma/client";
import ClaimCompanionForm from "./ClaimCompanionForm";

type Props = {
  eventId: string;
  songs: SongRequest[];
  onClaimed: () => void;
  disabled: boolean;
};

export default function OpenDuetsList({ eventId, songs, onClaimed, disabled }: Props) {
  const [search, setSearch] = useState("");
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const filtered = songs.filter(
    (s) =>
      s.songTitle.toLowerCase().includes(search.toLowerCase()) ||
      (s.movieName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (songs.length === 0) {
    return <p className="text-center text-gray-400 py-6">No open duet slots yet.</p>;
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        placeholder="Search songs…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
      {filtered.length === 0 && (
        <p className="text-center text-gray-400 py-4">No matches.</p>
      )}
      {filtered.map((song) => {
        const companionPart = song.leadPart === "MALE" ? "FEMALE" : "MALE";
        return (
          <div key={song.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{song.songTitle}</p>
                {song.movieName && <p className="text-xs text-gray-400">{song.movieName}</p>}
                <p className="text-sm text-gray-500 mt-1">
                  {song.leadSingerName} · {song.leadPart} part
                </p>
                <p className="text-xs text-purple-600 mt-0.5">
                  Looking for: {companionPart} companion
                </p>
              </div>
              {!disabled && claimingId !== song.id && (
                <button onClick={() => setClaimingId(song.id)}
                  className="shrink-0 text-sm bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg font-medium hover:bg-purple-200 transition-colors">
                  Sing with {song.leadSingerName}
                </button>
              )}
            </div>
            {claimingId === song.id && (
              <ClaimCompanionForm
                eventId={eventId}
                songId={song.id}
                songTitle={song.songTitle}
                companionPart={companionPart as "MALE" | "FEMALE"}
                onClaimed={() => { setClaimingId(null); onClaimed(); }}
                onCancel={() => setClaimingId(null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
