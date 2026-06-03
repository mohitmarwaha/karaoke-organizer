"use client";

import { useState } from "react";

type Props = { eventId: string; onSubmitted: () => void };

export default function SongRequestForm({ eventId, onSubmitted }: Props) {
  const [type, setType] = useState<"SOLO" | "DUET">("SOLO");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const form = e.currentTarget;
    const body: Record<string, string> = {
      leadSingerName: (form.elements.namedItem("leadSingerName") as HTMLInputElement).value.trim(),
      songTitle: (form.elements.namedItem("songTitle") as HTMLInputElement).value.trim(),
      movieName: (form.elements.namedItem("movieName") as HTMLInputElement).value.trim(),
      type,
    };
    if (type === "DUET") {
      body.leadPart = (form.elements.namedItem("leadPart") as HTMLSelectElement).value;
    }

    const res = await fetch(`/api/events/${eventId}/songs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSubmitting(false);
    if (res.ok) {
      form.reset();
      setType("SOLO");
      onSubmitted();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="song request form" className="space-y-4">
      <div>
        <label htmlFor="leadSingerName" className="block text-sm font-medium mb-1">Your Name</label>
        <input id="leadSingerName" name="leadSingerName" type="text" required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <label htmlFor="songTitle" className="block text-sm font-medium mb-1">Song Title</label>
        <input id="songTitle" name="songTitle" type="text" required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <label htmlFor="movieName" className="block text-sm font-medium mb-1">
          Movie / Film <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input id="movieName" name="movieName" type="text"
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <span className="block text-sm font-medium mb-2">Song Type</span>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" value="SOLO" checked={type === "SOLO"}
              onChange={() => setType("SOLO")} className="accent-purple-600" />
            Solo
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" value="DUET" checked={type === "DUET"}
              onChange={() => setType("DUET")} className="accent-purple-600" />
            Duet
          </label>
        </div>
      </div>

      {type === "DUET" && (
        <div>
          <label htmlFor="leadPart" className="block text-sm font-medium mb-1">Your Part</label>
          <select id="leadPart" name="leadPart"
            className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          <p className="text-xs text-gray-400 mt-1">Companion will sing the opposite part.</p>
        </div>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={submitting}
        className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold text-base hover:bg-purple-700 disabled:opacity-50 transition-colors">
        {submitting ? "Submitting…" : "Add My Song"}
      </button>
    </form>
  );
}
