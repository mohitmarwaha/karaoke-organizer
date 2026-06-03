import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getEvents, createEvent } from "@/lib/events";

export async function GET() {
  const events = await getEvents();
  return NextResponse.json(events);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { title, date, location } = await request.json();
  if (!title || !date || !location) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const event = await createEvent({ title, date: new Date(date), location });
  return NextResponse.json(event, { status: 201 });
}
