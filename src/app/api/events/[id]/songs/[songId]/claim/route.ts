import { NextResponse } from "next/server";
import { getEventById } from "@/lib/events";
import { claimCompanionSlot } from "@/lib/songs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; songId: string }> }
) {
  const { id, songId } = await params;
  const event = await getEventById(id);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (event.status === "COMPLETED") {
    return NextResponse.json({ error: "Event is completed" }, { status: 403 });
  }

  const { companionName } = await request.json();
  if (!companionName?.trim()) {
    return NextResponse.json({ error: "Companion name required" }, { status: 400 });
  }

  try {
    const song = await claimCompanionSlot(songId, companionName.trim());
    return NextResponse.json(song);
  } catch (err) {
    if (err instanceof Error && err.message === "Slot already taken") {
      return NextResponse.json({ error: "Slot already taken" }, { status: 409 });
    }
    throw err;
  }
}
