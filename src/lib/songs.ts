import { prisma } from "@/lib/prisma";
import type { SongType, VocalPart } from "@prisma/client";

export async function getSongsForEvent(eventId: string) {
  return prisma.songRequest.findMany({
    where: { eventId },
    orderBy: { queuedAt: "asc" },
  });
}

export async function createSongRequest(data: {
  eventId: string;
  songTitle: string;
  movieName?: string;
  type: SongType;
  leadSingerName: string;
  leadPart?: VocalPart;
}) {
  const isSolo = data.type === "SOLO";
  return prisma.songRequest.create({
    data: {
      ...data,
      status: isSolo ? "QUEUED" : "OPEN",
      queuedAt: isSolo ? new Date() : null,
    },
  });
}

export async function claimCompanionSlot(songId: string, companionName: string) {
  return prisma.$transaction(async (tx) => {
    const song = await tx.songRequest.findUnique({ where: { id: songId } });
    if (!song) throw new Error("Song not found");
    if (song.status !== "OPEN") throw new Error("Slot already taken");
    return tx.songRequest.update({
      where: { id: songId },
      data: { companionName, status: "QUEUED", queuedAt: new Date() },
    });
  });
}

export async function deleteSongRequest(songId: string) {
  return prisma.songRequest.delete({ where: { id: songId } });
}
