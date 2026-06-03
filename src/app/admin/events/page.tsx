import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getEvents } from "@/lib/events";
import Link from "next/link";
import AdminEventsList from "./AdminEventsList";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const events = await getEvents();

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <Link href="/admin/events/new"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 transition-colors text-sm">
            + New Event
          </Link>
        </div>
        <AdminEventsList events={events} />
      </div>
    </main>
  );
}
