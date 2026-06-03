import type { SongRequest } from "@prisma/client";

export default function QueueList({ songs }: { songs: SongRequest[] }) {
  if (songs.length === 0) {
    return <p className="text-center text-gray-400 py-8">The queue is empty.</p>;
  }

  return (
    <ol className="space-y-3">
      {songs.map((song, i) => (
        <li key={song.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4">
          <span className="text-2xl font-bold text-purple-200 w-8 shrink-0 text-center">{i + 1}</span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate">{song.songTitle}</p>
            {song.movieName && <p className="text-xs text-gray-400">{song.movieName}</p>}
            {song.type === "SOLO" ? (
              <p className="text-sm text-gray-500 mt-1">{song.leadSingerName}</p>
            ) : (
              <p className="text-sm text-gray-500 mt-1">
                {song.leadSingerName}{" "}
                <span className="text-xs text-gray-400">({song.leadPart})</span>
                {" & "}
                {song.companionName}{" "}
                <span className="text-xs text-gray-400">
                  ({song.leadPart === "MALE" ? "FEMALE" : "MALE"})
                </span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
