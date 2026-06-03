import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    event: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/prisma";
import { getEvents, getEventById, createEvent, completeEvent } from "@/lib/events";

const mockEvent = {
  id: "evt-1",
  title: "Karaoke Night",
  date: new Date("2026-06-15T20:00:00Z"),
  location: "The Blue Room",
  status: "OPEN" as const,
  createdAt: new Date(),
  songRequests: [],
};

describe("event service", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("getEvents", () => {
    it("returns events ordered by date ascending", async () => {
      vi.mocked(prisma.event.findMany).mockResolvedValue([mockEvent]);
      const result = await getEvents();
      expect(result).toEqual([mockEvent]);
      expect(prisma.event.findMany).toHaveBeenCalledWith({ orderBy: { date: "asc" } });
    });
  });

  describe("getEventById", () => {
    it("returns the event for a known id", async () => {
      vi.mocked(prisma.event.findUnique).mockResolvedValue(mockEvent);
      const result = await getEventById("evt-1");
      expect(result).toEqual(mockEvent);
      expect(prisma.event.findUnique).toHaveBeenCalledWith({ where: { id: "evt-1" } });
    });

    it("returns null for an unknown id", async () => {
      vi.mocked(prisma.event.findUnique).mockResolvedValue(null);
      expect(await getEventById("unknown")).toBeNull();
    });
  });

  describe("createEvent", () => {
    it("creates an event with OPEN status", async () => {
      const input = { title: "Night Out", date: new Date("2026-06-20T19:00:00Z"), location: "Stage Left" };
      vi.mocked(prisma.event.create).mockResolvedValue({ ...mockEvent, ...input });
      await createEvent(input);
      expect(prisma.event.create).toHaveBeenCalledWith({
        data: { ...input, status: "OPEN" },
      });
    });
  });

  describe("completeEvent", () => {
    it("updates event status to COMPLETED", async () => {
      vi.mocked(prisma.event.update).mockResolvedValue({ ...mockEvent, status: "COMPLETED" });
      await completeEvent("evt-1");
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: "evt-1" },
        data: { status: "COMPLETED" },
      });
    });
  });
});
