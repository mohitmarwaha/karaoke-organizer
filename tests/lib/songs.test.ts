import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    songRequest: {
      findMany: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import { prisma } from "@/lib/prisma";
import { getSongsForEvent, createSongRequest, claimCompanionSlot, deleteSongRequest } from "@/lib/songs";

describe("song service", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("getSongsForEvent", () => {
    it("fetches songs for the event ordered by queuedAt", async () => {
      vi.mocked(prisma.songRequest.findMany).mockResolvedValue([]);
      await getSongsForEvent("e1");
      expect(prisma.songRequest.findMany).toHaveBeenCalledWith({
        where: { eventId: "e1" },
        orderBy: { queuedAt: "asc" },
      });
    });
  });

  describe("createSongRequest", () => {
    it("sets QUEUED status and stamps queuedAt for solo songs", async () => {
      vi.mocked(prisma.songRequest.create).mockResolvedValue({} as any);
      await createSongRequest({ eventId: "e1", songTitle: "My Way", type: "SOLO", leadSingerName: "Frank" });
      expect(prisma.songRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: "QUEUED", queuedAt: expect.any(Date) }),
        })
      );
    });

    it("sets OPEN status and null queuedAt for duet songs", async () => {
      vi.mocked(prisma.songRequest.create).mockResolvedValue({} as any);
      await createSongRequest({
        eventId: "e1",
        songTitle: "Endless Love",
        type: "DUET",
        leadSingerName: "Diana",
        leadPart: "FEMALE",
      });
      expect(prisma.songRequest.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: "OPEN", queuedAt: null }),
        })
      );
    });
  });

  describe("claimCompanionSlot", () => {
    it("updates song to QUEUED with companion name inside a transaction", async () => {
      const mockSong = { id: "s2", status: "OPEN" };
      const updated = { id: "s2", status: "QUEUED", companionName: "Lionel", queuedAt: new Date() };
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) =>
        fn({
          songRequest: {
            findUnique: vi.fn().mockResolvedValue(mockSong),
            update: vi.fn().mockResolvedValue(updated),
          },
        })
      );
      const result = await claimCompanionSlot("s2", "Lionel");
      expect(result.status).toBe("QUEUED");
      expect(result.companionName).toBe("Lionel");
    });

    it("throws 'Slot already taken' if song status is not OPEN", async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) =>
        fn({
          songRequest: {
            findUnique: vi.fn().mockResolvedValue({ id: "s2", status: "QUEUED" }),
            update: vi.fn(),
          },
        })
      );
      await expect(claimCompanionSlot("s2", "Late Joiner")).rejects.toThrow("Slot already taken");
    });

    it("throws 'Song not found' if song does not exist", async () => {
      vi.mocked(prisma.$transaction).mockImplementation(async (fn: any) =>
        fn({
          songRequest: {
            findUnique: vi.fn().mockResolvedValue(null),
            update: vi.fn(),
          },
        })
      );
      await expect(claimCompanionSlot("nonexistent", "Someone")).rejects.toThrow("Song not found");
    });
  });

  describe("deleteSongRequest", () => {
    it("deletes a song request by id", async () => {
      vi.mocked(prisma.songRequest.delete).mockResolvedValue({} as any);
      await deleteSongRequest("s1");
      expect(prisma.songRequest.delete).toHaveBeenCalledWith({ where: { id: "s1" } });
    });
  });
});
