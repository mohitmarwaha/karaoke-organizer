import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getEventById } from "@/lib/events";
import { deleteSongRequest } from "@/lib/songs";

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string; songId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, songId } = await params;
  const event = await getEventById(id);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (event.status === "COMPLETED") {
    return NextResponse.json({ error: "Cannot modify a completed event" }, { status: 403 });
  }

  await deleteSongRequest(songId);
  return NextResponse.json({ success: true });
}
