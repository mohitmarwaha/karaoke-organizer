import { prisma } from "@/lib/prisma";

export async function getEvents() {
  return prisma.event.findMany({ orderBy: { date: "asc" } });
}

export async function getEventById(id: string) {
  return prisma.event.findUnique({ where: { id } });
}

export async function createEvent(data: { title: string; date: Date; location: string }) {
  return prisma.event.create({ data: { ...data, status: "OPEN" } });
}

export async function completeEvent(id: string) {
  return prisma.event.update({ where: { id }, data: { status: "COMPLETED" } });
}
