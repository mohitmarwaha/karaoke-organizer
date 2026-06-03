"use client";

import { useState } from "react";

type Props = {
  eventId: string;
  songId: string;
  songTitle: string;
  companionPart: "MALE" | "FEMALE";
  onClaimed: () => void;
  onCancel: () => void;
};

export default function ClaimCompanionForm({
  eventId, songId, songTitle, companionPart, onClaimed, onCancel,
}: Props) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/events/${eventId}/songs/${songId}/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companionName: name.trim() }),
    });

    setSubmitting(false);
    if (res.ok) {
      onClaimed();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2 bg-purple-50 rounded-xl p-4">
      <p className="text-sm text-gray-600">
        Singing <strong>{songTitle}</strong> — {companionPart} part
      </p>
      <div>
        <label htmlFor={`name-${songId}`} className="block text-sm font-medium mb-1">Your Name</label>
        <input
          id={`name-${songId}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={submitting}
          className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors">
          {submitting ? "Joining…" : "Join as Companion"}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-50 transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
