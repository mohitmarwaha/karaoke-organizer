import { NextResponse } from "next/server";
import { getEventById } from "@/lib/events";
import { getSongsForEvent, createSongRequest } from "@/lib/songs";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const songs = await getSongsForEvent(id);
  return NextResponse.json(songs);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (event.status === "COMPLETED") {
    return NextResponse.json({ error: "Event is completed" }, { status: 403 });
  }

  const { songTitle, movieName, type, leadSingerName, leadPart } = await request.json();
  if (!songTitle || !type || !leadSingerName) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (type === "DUET" && !leadPart) {
    return NextResponse.json({ error: "Duet requires leadPart" }, { status: 400 });
  }

  const song = await createSongRequest({
    eventId: id,
    songTitle,
    movieName: movieName || undefined,
    type,
    leadSingerName,
    leadPart: leadPart || undefined,
  });
  return NextResponse.json(song, { status: 201 });
}
