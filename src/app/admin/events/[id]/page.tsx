import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import AdminEventClient from "./AdminEventClient";

export const dynamic = "force-dynamic";

export default async function AdminEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const songs = await getSongsForEvent(id);
  return <AdminEventClient event={event} songs={songs} />;
}
