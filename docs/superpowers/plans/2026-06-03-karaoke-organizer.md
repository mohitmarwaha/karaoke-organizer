# Karaoke Organizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-responsive web app where singers sign up for karaoke events, request solo/duet songs, and admins manage events and queues.

**Architecture:** Next.js App Router with API routes as the backend; business logic extracted into service functions (`src/lib/events.ts`, `src/lib/songs.ts`) tested with Vitest and mocked Prisma; thin API route wrappers call these services; UI pages are server components that fetch directly from services and pass data to client components.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, Prisma ORM, Neon (serverless Postgres), NextAuth.js (Credentials provider), Vitest, @testing-library/react

---

## File Map

```
karaoke-organizer/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── layout.tsx                              # Root layout with SessionProvider
│   │   ├── page.tsx                                # Home: list events
│   │   ├── events/[id]/
│   │   │   ├── page.tsx                            # Event page (server)
│   │   │   ├── EventPageClient.tsx                 # Event page (client shell)
│   │   │   └── queue/page.tsx                      # Queue view (server)
│   │   ├── admin/
│   │   │   ├── layout.tsx                          # Admin layout wrapper
│   │   │   ├── page.tsx                            # Redirect to /admin/events
│   │   │   ├── login/page.tsx                      # Admin login form
│   │   │   └── events/
│   │   │       ├── page.tsx                        # List + create events (server)
│   │   │       ├── AdminEventsList.tsx             # Events list (client)
│   │   │       ├── new/page.tsx                    # New event form (client)
│   │   │       └── [id]/
│   │   │           ├── page.tsx                    # Manage event (server)
│   │   │           └── AdminEventClient.tsx        # Manage event (client)
│   │   └── api/
│   │       ├── auth/[...nextauth]/route.ts
│   │       ├── events/route.ts
│   │       ├── events/[id]/route.ts
│   │       ├── events/[id]/songs/route.ts
│   │       ├── events/[id]/songs/[songId]/route.ts
│   │       └── events/[id]/songs/[songId]/claim/route.ts
│   ├── lib/
│   │   ├── prisma.ts                               # Prisma singleton
│   │   ├── auth.ts                                 # NextAuth config
│   │   ├── events.ts                               # Event business logic
│   │   └── songs.ts                                # Song business logic
│   └── components/
│       ├── EventCard.tsx
│       ├── SongRequestForm.tsx
│       ├── OpenDuetsList.tsx
│       ├── ClaimCompanionForm.tsx
│       └── QueueList.tsx
├── tests/
│   ├── setup.ts
│   ├── lib/
│   │   ├── events.test.ts
│   │   └── songs.test.ts
│   └── components/
│       ├── EventCard.test.tsx
│       ├── SongRequestForm.test.tsx
│       ├── OpenDuetsList.test.tsx
│       └── QueueList.test.tsx
├── .env.local
├── .env.example
├── vitest.config.ts
└── package.json
```

---

## Task 1: Bootstrap Project

**Files:**
- Create: `package.json` (via npx)
- Create: `src/lib/prisma.ts`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `.env.local`
- Create: `.env.example`

- [ ] **Step 1: Initialize Next.js project**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```
Expected: project scaffolded in current directory, `package.json` and `src/` created.

- [ ] **Step 2: Install runtime and dev dependencies**

```bash
npm install prisma @prisma/client next-auth
npm install --save-dev vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```
Expected: `node_modules/` populated, no peer dependency errors.

- [ ] **Step 3: Create Prisma singleton**

Create `src/lib/prisma.ts`:
```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

- [ ] **Step 4: Create vitest config**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

- [ ] **Step 5: Create test setup file**

Create `tests/setup.ts`:
```typescript
import "@testing-library/jest-dom";
```

- [ ] **Step 6: Add test scripts to package.json**

In `package.json`, add to `"scripts"`:
```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 7: Create .env.local**

Create `.env.local`:
```
DATABASE_URL=postgresql://REPLACE_WITH_NEON_URL
NEXTAUTH_SECRET=REPLACE_WITH_OUTPUT_OF_openssl_rand_-base64_32
NEXTAUTH_URL=http://localhost:3000
ADMIN_USERNAME=admin
ADMIN_PASSWORD=changeme
```

- [ ] **Step 8: Create .env.example**

Create `.env.example`:
```
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
NEXTAUTH_SECRET=run: openssl rand -base64 32
NEXTAUTH_URL=https://your-app.vercel.app
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
```

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "chore: bootstrap Next.js project with Prisma and Vitest"
```

---

## Task 2: Database Schema

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/migrations/` (auto-generated)

- [ ] **Step 1: Initialize Prisma**

```bash
npx prisma init --datasource-provider postgresql
```
Expected: `prisma/schema.prisma` created. Delete the auto-generated `.env` file — we use `.env.local`.

```bash
rm .env
```

- [ ] **Step 2: Write schema**

Replace all contents of `prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum EventStatus {
  OPEN
  COMPLETED
}

enum SongType {
  SOLO
  DUET
}

enum VocalPart {
  MALE
  FEMALE
}

enum SongStatus {
  OPEN
  QUEUED
}

model Event {
  id           String        @id @default(cuid())
  title        String
  date         DateTime
  location     String
  status       EventStatus   @default(OPEN)
  createdAt    DateTime      @default(now())
  songRequests SongRequest[]
}

model SongRequest {
  id             String     @id @default(cuid())
  eventId        String
  songTitle      String
  movieName      String?
  type           SongType
  leadSingerName String
  leadPart       VocalPart?
  companionName  String?
  status         SongStatus @default(OPEN)
  createdAt      DateTime   @default(now())
  queuedAt       DateTime?
  event          Event      @relation(fields: [eventId], references: [id], onDelete: Cascade)
}
```

- [ ] **Step 3: Run migration (requires DATABASE_URL set in .env.local)**

```bash
npx prisma migrate dev --name init
```
Expected: `prisma/migrations/.../migration.sql` created, tables created in Neon DB.

- [ ] **Step 4: Generate Prisma client**

```bash
npx prisma generate
```
Expected: `@prisma/client` generated with TypeScript types matching the schema.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Prisma schema with Event and SongRequest models"
```

---

## Task 3: Admin Auth

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/middleware.ts`
- Create: `src/app/layout.tsx` (update root layout)
- Create: `src/app/admin/layout.tsx`
- Create: `src/app/admin/page.tsx`
- Create: `src/app/admin/login/page.tsx`
- Create: `tests/lib/auth.test.ts`

- [ ] **Step 1: Write failing test**

Create `tests/lib/auth.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import { authOptions } from "@/lib/auth";

describe("authOptions", () => {
  it("has one credentials provider", () => {
    expect(authOptions.providers).toHaveLength(1);
    expect(authOptions.providers[0].id).toBe("credentials");
  });

  it("uses jwt session strategy", () => {
    expect(authOptions.session?.strategy).toBe("jwt");
  });

  it("redirects to /admin/login for sign in", () => {
    expect(authOptions.pages?.signIn).toBe("/admin/login");
  });
});
```

- [ ] **Step 2: Run test to confirm failure**

```bash
npm run test:run -- tests/lib/auth.test.ts
```
Expected: FAIL — `Cannot find module '@/lib/auth'`

- [ ] **Step 3: Create auth config**

Create `src/lib/auth.ts`:
```typescript
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Admin",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (
          credentials?.username === process.env.ADMIN_USERNAME &&
          credentials?.password === process.env.ADMIN_PASSWORD
        ) {
          return { id: "admin", name: "Admin" };
        }
        return null;
      },
    }),
  ],
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
};
```

- [ ] **Step 4: Run test to confirm pass**

```bash
npm run test:run -- tests/lib/auth.test.ts
```
Expected: PASS — 3 tests pass

- [ ] **Step 5: Create NextAuth API route**

Create `src/app/api/auth/[...nextauth]/route.ts`:
```typescript
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

- [ ] **Step 6: Create middleware to protect admin routes**

Create `src/middleware.ts`:
```typescript
export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/admin/events/:path*"],
};
```

- [ ] **Step 7: Add SessionProvider to root layout**

Replace `src/app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Karaoke Organizer",
  description: "Sign up to sing!",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SessionProviderWrapper session={session}>
          {children}
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
```

- [ ] **Step 8: Create SessionProviderWrapper component**

Create `src/components/SessionProviderWrapper.tsx`:
```typescript
"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";

export default function SessionProviderWrapper({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
```

- [ ] **Step 9: Create admin layout**

Create `src/app/admin/layout.tsx`:
```typescript
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-gray-50">{children}</div>;
}
```

- [ ] **Step 10: Create /admin redirect page**

Create `src/app/admin/page.tsx`:
```typescript
import { redirect } from "next/navigation";

export default function AdminPage() {
  redirect("/admin/events");
}
```

- [ ] **Step 11: Create admin login page**

Create `src/app/admin/login/page.tsx`:
```typescript
"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const form = e.currentTarget;
    const username = (form.elements.namedItem("username") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    const result = await signIn("credentials", { username, password, redirect: false });

    setSubmitting(false);
    if (result?.error) {
      setError("Invalid username or password");
    } else {
      router.push("/admin/events");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Admin Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              required
              className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
```

- [ ] **Step 12: Commit**

```bash
git add -A && git commit -m "feat: add NextAuth credentials auth with admin login and route protection"
```

---

## Task 4: Event Service

**Files:**
- Create: `src/lib/events.ts`
- Create: `tests/lib/events.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/lib/events.test.ts`:
```typescript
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
```

- [ ] **Step 2: Run tests to confirm failure**

```bash
npm run test:run -- tests/lib/events.test.ts
```
Expected: FAIL — `Cannot find module '@/lib/events'`

- [ ] **Step 3: Implement event service**

Create `src/lib/events.ts`:
```typescript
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
```

- [ ] **Step 4: Run tests to confirm pass**

```bash
npm run test:run -- tests/lib/events.test.ts
```
Expected: PASS — 5 tests pass

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add event service with tests"
```

---

## Task 5: Song Service

**Files:**
- Create: `src/lib/songs.ts`
- Create: `tests/lib/songs.test.ts`

- [ ] **Step 1: Write failing tests**

Create `tests/lib/songs.test.ts`:
```typescript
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
```

- [ ] **Step 2: Run tests to confirm failure**

```bash
npm run test:run -- tests/lib/songs.test.ts
```
Expected: FAIL — `Cannot find module '@/lib/songs'`

- [ ] **Step 3: Implement song service**

Create `src/lib/songs.ts`:
```typescript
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
```

- [ ] **Step 4: Run tests to confirm pass**

```bash
npm run test:run -- tests/lib/songs.test.ts
```
Expected: PASS — 6 tests pass

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add song service with tests including concurrent claim protection"
```

---

## Task 6: API Routes

**Files:**
- Create: `src/app/api/events/route.ts`
- Create: `src/app/api/events/[id]/route.ts`
- Create: `src/app/api/events/[id]/songs/route.ts`
- Create: `src/app/api/events/[id]/songs/[songId]/route.ts`
- Create: `src/app/api/events/[id]/songs/[songId]/claim/route.ts`

API routes are thin wrappers around already-tested service functions; no separate unit tests. Verified manually via `npm run dev`.

- [ ] **Step 1: Create events collection route**

Create `src/app/api/events/route.ts`:
```typescript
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
```

- [ ] **Step 2: Create event detail route**

Create `src/app/api/events/[id]/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getEventById, completeEvent } from "@/lib/events";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const event = await getEventById(params.id);
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(event);
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { status } = await request.json();
  if (status !== "COMPLETED") {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const event = await completeEvent(params.id);
  return NextResponse.json(event);
}
```

- [ ] **Step 3: Create songs collection route**

Create `src/app/api/events/[id]/songs/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getEventById } from "@/lib/events";
import { getSongsForEvent, createSongRequest } from "@/lib/songs";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const songs = await getSongsForEvent(params.id);
  return NextResponse.json(songs);
}

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const event = await getEventById(params.id);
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
    eventId: params.id,
    songTitle,
    movieName: movieName || undefined,
    type,
    leadSingerName,
    leadPart: leadPart || undefined,
  });
  return NextResponse.json(song, { status: 201 });
}
```

- [ ] **Step 4: Create song delete route**

Create `src/app/api/events/[id]/songs/[songId]/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getEventById } from "@/lib/events";
import { deleteSongRequest } from "@/lib/songs";

export async function DELETE(
  _: Request,
  { params }: { params: { id: string; songId: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const event = await getEventById(params.id);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (event.status === "COMPLETED") {
    return NextResponse.json({ error: "Cannot modify a completed event" }, { status: 403 });
  }

  await deleteSongRequest(params.songId);
  return NextResponse.json({ success: true });
}
```

- [ ] **Step 5: Create claim companion route**

Create `src/app/api/events/[id]/songs/[songId]/claim/route.ts`:
```typescript
import { NextResponse } from "next/server";
import { getEventById } from "@/lib/events";
import { claimCompanionSlot } from "@/lib/songs";

export async function POST(
  request: Request,
  { params }: { params: { id: string; songId: string } }
) {
  const event = await getEventById(params.id);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  if (event.status === "COMPLETED") {
    return NextResponse.json({ error: "Event is completed" }, { status: 403 });
  }

  const { companionName } = await request.json();
  if (!companionName?.trim()) {
    return NextResponse.json({ error: "Companion name required" }, { status: 400 });
  }

  try {
    const song = await claimCompanionSlot(params.songId, companionName.trim());
    return NextResponse.json(song);
  } catch (err) {
    if (err instanceof Error && err.message === "Slot already taken") {
      return NextResponse.json({ error: "Slot already taken" }, { status: 409 });
    }
    throw err;
  }
}
```

- [ ] **Step 6: Verify dev server starts cleanly**

```bash
npm run dev
```
Expected: Server starts on http://localhost:3000 with no errors in the console.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: add API routes for events and song requests"
```

---

## Task 7: Home Page

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/EventCard.tsx`
- Create: `tests/components/EventCard.test.tsx`

- [ ] **Step 1: Write failing test**

Create `tests/components/EventCard.test.tsx`:
```typescript
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import EventCard from "@/components/EventCard";

const openEvent = {
  id: "e1",
  title: "Friday Night Karaoke",
  date: new Date("2026-06-15T20:00:00Z"),
  location: "The Blue Room",
  status: "OPEN" as const,
  createdAt: new Date(),
};

describe("EventCard", () => {
  it("renders event title and location", () => {
    render(<EventCard event={openEvent} />);
    expect(screen.getByText("Friday Night Karaoke")).toBeInTheDocument();
    expect(screen.getByText(/The Blue Room/)).toBeInTheDocument();
  });

  it("shows Open badge for OPEN events", () => {
    render(<EventCard event={openEvent} />);
    expect(screen.getByText("Open")).toBeInTheDocument();
  });

  it("shows Completed badge for COMPLETED events", () => {
    render(<EventCard event={{ ...openEvent, status: "COMPLETED" }} />);
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("links to the event page", () => {
    render(<EventCard event={openEvent} />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "/events/e1");
  });
});
```

- [ ] **Step 2: Run test to confirm failure**

```bash
npm run test:run -- tests/components/EventCard.test.tsx
```
Expected: FAIL — `Cannot find module '@/components/EventCard'`

- [ ] **Step 3: Create EventCard component**

Create `src/components/EventCard.tsx`:
```typescript
import Link from "next/link";
import type { Event } from "@prisma/client";

export default function EventCard({ event }: { event: Event }) {
  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <Link href={`/events/${event.id}`}>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-gray-900">{event.title}</h2>
          <span
            className={`shrink-0 text-xs font-medium px-2 py-1 rounded-full ${
              event.status === "OPEN"
                ? "bg-green-100 text-green-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {event.status === "OPEN" ? "Open" : "Completed"}
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
        <p className="text-sm text-gray-500">{event.location}</p>
      </div>
    </Link>
  );
}
```

- [ ] **Step 4: Run test to confirm pass**

```bash
npm run test:run -- tests/components/EventCard.test.tsx
```
Expected: PASS — 4 tests pass

- [ ] **Step 5: Build home page**

Replace `src/app/page.tsx`:
```typescript
import { getEvents } from "@/lib/events";
import EventCard from "@/components/EventCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const events = await getEvents();
  const openEvents = events.filter((e) => e.status === "OPEN");
  const completedEvents = events.filter((e) => e.status === "COMPLETED");

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center text-purple-700 mb-2">🎤 Karaoke Night</h1>
        <p className="text-center text-gray-500 mb-8">Sign up to sing!</p>

        {openEvents.length === 0 && completedEvents.length === 0 && (
          <p className="text-center text-gray-400 mt-16">No upcoming events yet.</p>
        )}

        {openEvents.length > 0 && (
          <section className="mb-8">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
              Upcoming Events
            </h2>
            <div className="space-y-3">
              {openEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </section>
        )}

        {completedEvents.length > 0 && (
          <details className="mt-4">
            <summary className="text-sm font-semibold text-gray-400 uppercase tracking-wide cursor-pointer">
              Past Events ({completedEvents.length})
            </summary>
            <div className="space-y-3 mt-3">
              {completedEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          </details>
        )}
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add home page with OPEN/COMPLETED event listing"
```

---

## Task 8: Song Request Form

**Files:**
- Create: `src/components/SongRequestForm.tsx`
- Create: `tests/components/SongRequestForm.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/components/SongRequestForm.test.tsx`:
```typescript
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import SongRequestForm from "@/components/SongRequestForm";

describe("SongRequestForm", () => {
  it("renders name, song title, movie name, and type fields", () => {
    render(<SongRequestForm eventId="e1" onSubmitted={() => {}} />);
    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/song title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/movie/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/solo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/duet/i)).toBeInTheDocument();
  });

  it("hides vocal part selector when Solo is selected", () => {
    render(<SongRequestForm eventId="e1" onSubmitted={() => {}} />);
    expect(screen.queryByLabelText(/your part/i)).not.toBeInTheDocument();
  });

  it("shows vocal part selector when Duet is selected", async () => {
    render(<SongRequestForm eventId="e1" onSubmitted={() => {}} />);
    await userEvent.click(screen.getByLabelText(/duet/i));
    expect(screen.getByLabelText(/your part/i)).toBeInTheDocument();
  });

  it("calls onSubmitted after successful submission", async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: "s1" }) }) as any;
    const onSubmitted = vi.fn();
    render(<SongRequestForm eventId="e1" onSubmitted={onSubmitted} />);
    await userEvent.type(screen.getByLabelText(/your name/i), "Frank");
    await userEvent.type(screen.getByLabelText(/song title/i), "My Way");
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
  });

  it("shows error message on failed submission", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Event is completed" }),
    }) as any;
    render(<SongRequestForm eventId="e1" onSubmitted={() => {}} />);
    await userEvent.type(screen.getByLabelText(/your name/i), "Frank");
    await userEvent.type(screen.getByLabelText(/song title/i), "My Way");
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(screen.getByText("Event is completed")).toBeInTheDocument());
  });
});
```

- [ ] **Step 2: Run tests to confirm failure**

```bash
npm run test:run -- tests/components/SongRequestForm.test.tsx
```
Expected: FAIL — `Cannot find module '@/components/SongRequestForm'`

- [ ] **Step 3: Implement SongRequestForm**

Create `src/components/SongRequestForm.tsx`:
```typescript
"use client";

import { useState } from "react";

type Props = { eventId: string; onSubmitted: () => void };

export default function SongRequestForm({ eventId, onSubmitted }: Props) {
  const [type, setType] = useState<"SOLO" | "DUET">("SOLO");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const form = e.currentTarget;
    const body: Record<string, string> = {
      leadSingerName: (form.elements.namedItem("leadSingerName") as HTMLInputElement).value.trim(),
      songTitle: (form.elements.namedItem("songTitle") as HTMLInputElement).value.trim(),
      movieName: (form.elements.namedItem("movieName") as HTMLInputElement).value.trim(),
      type,
    };
    if (type === "DUET") {
      body.leadPart = (form.elements.namedItem("leadPart") as HTMLSelectElement).value;
    }

    const res = await fetch(`/api/events/${eventId}/songs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSubmitting(false);
    if (res.ok) {
      form.reset();
      setType("SOLO");
      onSubmitted();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="song request form" className="space-y-4">
      <div>
        <label htmlFor="leadSingerName" className="block text-sm font-medium mb-1">Your Name</label>
        <input id="leadSingerName" name="leadSingerName" type="text" required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <label htmlFor="songTitle" className="block text-sm font-medium mb-1">Song Title</label>
        <input id="songTitle" name="songTitle" type="text" required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <label htmlFor="movieName" className="block text-sm font-medium mb-1">
          Movie / Film <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input id="movieName" name="movieName" type="text"
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
      </div>

      <div>
        <span className="block text-sm font-medium mb-2">Song Type</span>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" value="SOLO" checked={type === "SOLO"}
              onChange={() => setType("SOLO")} className="accent-purple-600" />
            Solo
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="type" value="DUET" checked={type === "DUET"}
              onChange={() => setType("DUET")} className="accent-purple-600" />
            Duet
          </label>
        </div>
      </div>

      {type === "DUET" && (
        <div>
          <label htmlFor="leadPart" className="block text-sm font-medium mb-1">Your Part</label>
          <select id="leadPart" name="leadPart"
            className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500">
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
          </select>
          <p className="text-xs text-gray-400 mt-1">Companion will sing the opposite part.</p>
        </div>
      )}

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button type="submit" disabled={submitting}
        className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold text-base hover:bg-purple-700 disabled:opacity-50 transition-colors">
        {submitting ? "Submitting…" : "Add My Song"}
      </button>
    </form>
  );
}
```

- [ ] **Step 4: Run tests to confirm pass**

```bash
npm run test:run -- tests/components/SongRequestForm.test.tsx
```
Expected: PASS — 5 tests pass

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: add SongRequestForm with solo/duet toggle and vocal part selector"
```

---

## Task 9: Open Duets List & Claim Flow

**Files:**
- Create: `src/components/ClaimCompanionForm.tsx`
- Create: `src/components/OpenDuetsList.tsx`
- Create: `tests/components/OpenDuetsList.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `tests/components/OpenDuetsList.test.tsx`:
```typescript
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import OpenDuetsList from "@/components/OpenDuetsList";

const openSong = {
  id: "s1", songTitle: "Endless Love", movieName: null,
  leadSingerName: "Diana", leadPart: "FEMALE", status: "OPEN",
  type: "DUET", eventId: "e1", companionName: null,
  createdAt: new Date().toISOString(), queuedAt: null,
};

describe("OpenDuetsList", () => {
  it("renders open duet songs", () => {
    render(<OpenDuetsList eventId="e1" songs={[openSong as any]} onClaimed={() => {}} disabled={false} />);
    expect(screen.getByText("Endless Love")).toBeInTheDocument();
    expect(screen.getByText(/Diana/)).toBeInTheDocument();
  });

  it("shows empty state when no open duets", () => {
    render(<OpenDuetsList eventId="e1" songs={[]} onClaimed={() => {}} disabled={false} />);
    expect(screen.getByText(/no open duet slots/i)).toBeInTheDocument();
  });

  it("filters songs by search input", async () => {
    const songs = [
      openSong,
      { ...openSong, id: "s2", songTitle: "My Heart Will Go On", leadSingerName: "Celine" },
    ];
    render(<OpenDuetsList eventId="e1" songs={songs as any} onClaimed={() => {}} disabled={false} />);
    await userEvent.type(screen.getByPlaceholderText(/search/i), "endless");
    expect(screen.getByText("Endless Love")).toBeInTheDocument();
    expect(screen.queryByText("My Heart Will Go On")).not.toBeInTheDocument();
  });

  it("shows claim form when Sing with button is clicked", async () => {
    render(<OpenDuetsList eventId="e1" songs={[openSong as any]} onClaimed={() => {}} disabled={false} />);
    await userEvent.click(screen.getByText(/sing with/i));
    expect(screen.getByLabelText(/your name/i)).toBeInTheDocument();
  });

  it("hides Sing with button when disabled", () => {
    render(<OpenDuetsList eventId="e1" songs={[openSong as any]} onClaimed={() => {}} disabled={true} />);
    expect(screen.queryByText(/sing with/i)).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to confirm failure**

```bash
npm run test:run -- tests/components/OpenDuetsList.test.tsx
```
Expected: FAIL — `Cannot find module '@/components/OpenDuetsList'`

- [ ] **Step 3: Create ClaimCompanionForm**

Create `src/components/ClaimCompanionForm.tsx`:
```typescript
"use client";

import { useState } from "react";

type Props = {
  eventId: string;
  songId: string;
  songTitle: string;
  companionPart: "MALE" | "FEMALE";
  onClaimed: () => void;
  onCancel: () => void;
};

export default function ClaimCompanionForm({
  eventId, songId, songTitle, companionPart, onClaimed, onCancel,
}: Props) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError("");

    const res = await fetch(`/api/events/${eventId}/songs/${songId}/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companionName: name.trim() }),
    });

    setSubmitting(false);
    if (res.ok) {
      onClaimed();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 space-y-2 bg-purple-50 rounded-xl p-4">
      <p className="text-sm text-gray-600">
        Singing <strong>{songTitle}</strong> — {companionPart} part
      </p>
      <div>
        <label htmlFor={`name-${songId}`} className="block text-sm font-medium mb-1">Your Name</label>
        <input
          id={`name-${songId}`}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={submitting}
          className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition-colors">
          {submitting ? "Joining…" : "Join as Companion"}
        </button>
        <button type="button" onClick={onCancel}
          className="px-4 py-2 rounded-lg border text-gray-600 hover:bg-gray-50 transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}
```

- [ ] **Step 4: Create OpenDuetsList**

Create `src/components/OpenDuetsList.tsx`:
```typescript
"use client";

import { useState } from "react";
import type { SongRequest } from "@prisma/client";
import ClaimCompanionForm from "./ClaimCompanionForm";

type Props = {
  eventId: string;
  songs: SongRequest[];
  onClaimed: () => void;
  disabled: boolean;
};

export default function OpenDuetsList({ eventId, songs, onClaimed, disabled }: Props) {
  const [search, setSearch] = useState("");
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const filtered = songs.filter(
    (s) =>
      s.songTitle.toLowerCase().includes(search.toLowerCase()) ||
      (s.movieName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (songs.length === 0) {
    return <p className="text-center text-gray-400 py-6">No open duet slots yet.</p>;
  }

  return (
    <div className="space-y-3">
      <input
        type="search"
        placeholder="Search songs…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
      {filtered.length === 0 && (
        <p className="text-center text-gray-400 py-4">No matches.</p>
      )}
      {filtered.map((song) => {
        const companionPart = song.leadPart === "MALE" ? "FEMALE" : "MALE";
        return (
          <div key={song.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-gray-900">{song.songTitle}</p>
                {song.movieName && <p className="text-xs text-gray-400">{song.movieName}</p>}
                <p className="text-sm text-gray-500 mt-1">
                  {song.leadSingerName} · {song.leadPart} part
                </p>
                <p className="text-xs text-purple-600 mt-0.5">
                  Looking for: {companionPart} companion
                </p>
              </div>
              {!disabled && claimingId !== song.id && (
                <button onClick={() => setClaimingId(song.id)}
                  className="shrink-0 text-sm bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg font-medium hover:bg-purple-200 transition-colors">
                  Sing with {song.leadSingerName}
                </button>
              )}
            </div>
            {claimingId === song.id && (
              <ClaimCompanionForm
                eventId={eventId}
                songId={song.id}
                songTitle={song.songTitle}
                companionPart={companionPart as "MALE" | "FEMALE"}
                onClaimed={() => { setClaimingId(null); onClaimed(); }}
                onCancel={() => setClaimingId(null)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 5: Run tests to confirm pass**

```bash
npm run test:run -- tests/components/OpenDuetsList.test.tsx
```
Expected: PASS — 5 tests pass

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add OpenDuetsList and ClaimCompanionForm with disabled state for completed events"
```

---

## Task 10: Event Page

**Files:**
- Create: `src/app/events/[id]/page.tsx`
- Create: `src/app/events/[id]/EventPageClient.tsx`

- [ ] **Step 1: Create server page**

Create `src/app/events/[id]/page.tsx`:
```typescript
import { notFound } from "next/navigation";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import EventPageClient from "./EventPageClient";

export const dynamic = "force-dynamic";

export default async function EventPage({ params }: { params: { id: string } }) {
  const event = await getEventById(params.id);
  if (!event) notFound();

  const songs = await getSongsForEvent(params.id);
  const openDuets = songs.filter((s) => s.status === "OPEN");

  return <EventPageClient event={event} openDuets={openDuets} />;
}
```

- [ ] **Step 2: Create client shell**

Create `src/app/events/[id]/EventPageClient.tsx`:
```typescript
"use client";

import { useRouter } from "next/navigation";
import type { Event, SongRequest } from "@prisma/client";
import SongRequestForm from "@/components/SongRequestForm";
import OpenDuetsList from "@/components/OpenDuetsList";
import Link from "next/link";

type Props = { event: Event; openDuets: SongRequest[] };

export default function EventPageClient({ event, openDuets }: Props) {
  const router = useRouter();
  const isCompleted = event.status === "COMPLETED";

  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link href="/" className="text-sm text-purple-600 hover:underline">← All Events</Link>

        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
          <p className="text-sm text-gray-500">{event.location}</p>
          {isCompleted && (
            <span className="inline-block mt-2 text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
              This event has ended
            </span>
          )}
        </div>

        <Link href={`/events/${event.id}/queue`}
          className="block text-center text-sm text-purple-600 hover:underline mb-6">
          View Song Queue →
        </Link>

        {!isCompleted && (
          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Add Your Song</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
              <SongRequestForm eventId={event.id} onSubmitted={() => router.refresh()} />
            </div>
          </section>
        )}

        <section>
          <h2 className="text-lg font-semibold mb-4">Open Duet Slots</h2>
          <OpenDuetsList
            eventId={event.id}
            songs={openDuets}
            onClaimed={() => router.refresh()}
            disabled={isCompleted}
          />
        </section>
      </div>
    </main>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add event page with song submission and open duets list"
```

---

## Task 11: Queue Page

**Files:**
- Create: `src/components/QueueList.tsx`
- Create: `src/app/events/[id]/queue/page.tsx`
- Create: `tests/components/QueueList.test.tsx`

- [ ] **Step 1: Write failing test**

Create `tests/components/QueueList.test.tsx`:
```typescript
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import QueueList from "@/components/QueueList";

const soloSong = {
  id: "s1", songTitle: "My Way", movieName: null, type: "SOLO",
  leadSingerName: "Frank", leadPart: null, companionName: null,
  status: "QUEUED", eventId: "e1",
  createdAt: new Date().toISOString(), queuedAt: new Date().toISOString(),
};

const duetSong = {
  ...soloSong, id: "s2", songTitle: "Endless Love", type: "DUET",
  leadSingerName: "Diana", leadPart: "FEMALE", companionName: "Lionel",
};

describe("QueueList", () => {
  it("renders each queued song as a list item", () => {
    render(<QueueList songs={[soloSong, duetSong] as any} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("shows song title and lead singer name", () => {
    render(<QueueList songs={[soloSong as any]} />);
    expect(screen.getByText("My Way")).toBeInTheDocument();
    expect(screen.getByText(/Frank/)).toBeInTheDocument();
  });

  it("shows both singers for duets", () => {
    render(<QueueList songs={[duetSong as any]} />);
    expect(screen.getByText(/Diana/)).toBeInTheDocument();
    expect(screen.getByText(/Lionel/)).toBeInTheDocument();
  });

  it("shows empty state when queue is empty", () => {
    render(<QueueList songs={[]} />);
    expect(screen.getByText(/queue is empty/i)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to confirm failure**

```bash
npm run test:run -- tests/components/QueueList.test.tsx
```
Expected: FAIL — `Cannot find module '@/components/QueueList'`

- [ ] **Step 3: Create QueueList component**

Create `src/components/QueueList.tsx`:
```typescript
import type { SongRequest } from "@prisma/client";

export default function QueueList({ songs }: { songs: SongRequest[] }) {
  if (songs.length === 0) {
    return <p className="text-center text-gray-400 py-8">The queue is empty.</p>;
  }

  return (
    <ol className="space-y-3">
      {songs.map((song, i) => (
        <li key={song.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex gap-4">
          <span className="text-2xl font-bold text-purple-200 w-8 shrink-0 text-center">{i + 1}</span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 truncate">{song.songTitle}</p>
            {song.movieName && <p className="text-xs text-gray-400">{song.movieName}</p>}
            {song.type === "SOLO" ? (
              <p className="text-sm text-gray-500 mt-1">{song.leadSingerName}</p>
            ) : (
              <p className="text-sm text-gray-500 mt-1">
                {song.leadSingerName}{" "}
                <span className="text-xs text-gray-400">({song.leadPart})</span>
                {" & "}
                {song.companionName}{" "}
                <span className="text-xs text-gray-400">
                  ({song.leadPart === "MALE" ? "FEMALE" : "MALE"})
                </span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
```

- [ ] **Step 4: Run test to confirm pass**

```bash
npm run test:run -- tests/components/QueueList.test.tsx
```
Expected: PASS — 4 tests pass

- [ ] **Step 5: Create queue page**

Create `src/app/events/[id]/queue/page.tsx`:
```typescript
import { notFound } from "next/navigation";
import Link from "next/link";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import QueueList from "@/components/QueueList";

export const dynamic = "force-dynamic";

export default async function QueuePage({ params }: { params: { id: string } }) {
  const event = await getEventById(params.id);
  if (!event) notFound();

  const songs = await getSongsForEvent(params.id);
  const queued = songs.filter((s) => s.status === "QUEUED");

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link href={`/events/${params.id}`} className="text-sm text-purple-600 hover:underline">
          ← Back to Event
        </Link>
        <div className="mt-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
          <p className="text-sm text-gray-500 mt-1">Song Queue</p>
        </div>
        <QueueList songs={queued} />
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: add queue page and QueueList component"
```

---

## Task 12: Admin Events Pages

**Files:**
- Create: `src/app/admin/events/page.tsx`
- Create: `src/app/admin/events/AdminEventsList.tsx`
- Create: `src/app/admin/events/new/page.tsx`

- [ ] **Step 1: Create admin events list page (server)**

Create `src/app/admin/events/page.tsx`:
```typescript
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
```

- [ ] **Step 2: Create AdminEventsList client component**

Create `src/app/admin/events/AdminEventsList.tsx`:
```typescript
"use client";

import type { Event } from "@prisma/client";
import Link from "next/link";

export default function AdminEventsList({ events }: { events: Event[] }) {
  if (events.length === 0) {
    return <p className="text-center text-gray-400 py-8">No events yet. Create one!</p>;
  }

  return (
    <div className="space-y-3">
      {events.map((event) => (
        <Link key={event.id} href={`/admin/events/${event.id}`}>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">{event.title}</p>
                <p className="text-sm text-gray-500">
                  {new Date(event.date).toLocaleDateString("en-US", {
                    weekday: "short", month: "short", day: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  })}
                </p>
                <p className="text-sm text-gray-500">{event.location}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                event.status === "OPEN" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
              }`}>
                {event.status === "OPEN" ? "Open" : "Completed"}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Create new event form**

Create `src/app/admin/events/new/page.tsx`:
```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewEventPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const form = e.currentTarget;
    const body = {
      title: (form.elements.namedItem("title") as HTMLInputElement).value.trim(),
      date: (form.elements.namedItem("date") as HTMLInputElement).value,
      location: (form.elements.namedItem("location") as HTMLInputElement).value.trim(),
    };

    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setSubmitting(false);
    if (res.ok) {
      router.push("/admin/events");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? "Something went wrong");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link href="/admin/events" className="text-sm text-purple-600 hover:underline">← Back</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-6">New Event</h1>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-1">Event Title</label>
              <input id="title" name="title" type="text" required placeholder="Friday Night Karaoke"
                className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
            <div>
              <label htmlFor="date" className="block text-sm font-medium mb-1">Date & Time</label>
              <input id="date" name="date" type="datetime-local" required
                className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium mb-1">Location</label>
              <input id="location" name="location" type="text" required placeholder="The Blue Room, 123 Main St"
                className="w-full border rounded-lg px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button type="submit" disabled={submitting}
              className="w-full bg-purple-600 text-white py-3 rounded-xl font-semibold hover:bg-purple-700 disabled:opacity-50 transition-colors">
              {submitting ? "Creating…" : "Create Event"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: add admin events list and new event form"
```

---

## Task 13: Admin Event Management Page

**Files:**
- Create: `src/app/admin/events/[id]/page.tsx`
- Create: `src/app/admin/events/[id]/AdminEventClient.tsx`

- [ ] **Step 1: Create server page**

Create `src/app/admin/events/[id]/page.tsx`:
```typescript
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getEventById } from "@/lib/events";
import { getSongsForEvent } from "@/lib/songs";
import AdminEventClient from "./AdminEventClient";

export const dynamic = "force-dynamic";

export default async function AdminEventPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin/login");

  const event = await getEventById(params.id);
  if (!event) notFound();

  const songs = await getSongsForEvent(params.id);
  return <AdminEventClient event={event} songs={songs} />;
}
```

- [ ] **Step 2: Create client component**

Create `src/app/admin/events/[id]/AdminEventClient.tsx`:
```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Event, SongRequest } from "@prisma/client";
import Link from "next/link";

type Props = { event: Event; songs: SongRequest[] };

export default function AdminEventClient({ event, songs }: Props) {
  const router = useRouter();
  const [completing, setCompleting] = useState(false);
  const isCompleted = event.status === "COMPLETED";

  const openSongs = songs.filter((s) => s.status === "OPEN");
  const queuedSongs = songs.filter((s) => s.status === "QUEUED");

  const dateStr = new Date(event.date).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit",
  });

  async function handleComplete() {
    if (!confirm(`Mark "${event.title}" as completed? This cannot be undone.`)) return;
    setCompleting(true);
    await fetch(`/api/events/${event.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    router.refresh();
    setCompleting(false);
  }

  async function handleDelete(songId: string, songTitle: string) {
    if (!confirm(`Remove "${songTitle}"?`)) return;
    await fetch(`/api/events/${event.id}/songs/${songId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <Link href="/admin/events" className="text-sm text-purple-600 hover:underline">← All Events</Link>

        <div className="mt-4 mb-6 flex items-start justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{event.title}</h1>
            <p className="text-sm text-gray-500 mt-1">{dateStr}</p>
            <p className="text-sm text-gray-500">{event.location}</p>
          </div>
          {isCompleted ? (
            <span className="shrink-0 text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">Completed</span>
          ) : (
            <button onClick={handleComplete} disabled={completing}
              className="shrink-0 text-sm bg-red-100 text-red-700 px-3 py-2 rounded-lg font-medium hover:bg-red-200 disabled:opacity-50 transition-colors">
              {completing ? "Closing…" : "Close Event"}
            </button>
          )}
        </div>

        {openSongs.length > 0 && (
          <section className="mb-6">
            <h2 className="text-base font-semibold mb-3 text-gray-700">
              Open Duet Requests ({openSongs.length})
            </h2>
            <div className="space-y-2">
              {openSongs.map((song) => (
                <SongRow key={song.id} song={song}
                  onDelete={!isCompleted ? () => handleDelete(song.id, song.songTitle) : undefined} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-base font-semibold mb-3 text-gray-700">Queue ({queuedSongs.length})</h2>
          {queuedSongs.length === 0 ? (
            <p className="text-center text-gray-400 py-6">No songs in queue yet.</p>
          ) : (
            <div className="space-y-2">
              {queuedSongs.map((song, i) => (
                <SongRow key={song.id} song={song} position={i + 1}
                  onDelete={!isCompleted ? () => handleDelete(song.id, song.songTitle) : undefined} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function SongRow({
  song, position, onDelete,
}: {
  song: SongRequest;
  position?: number;
  onDelete?: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
      {position !== undefined && (
        <span className="text-lg font-bold text-purple-200 w-6 text-center shrink-0">{position}</span>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900 truncate">{song.songTitle}</p>
        {song.movieName && <p className="text-xs text-gray-400">{song.movieName}</p>}
        <p className="text-sm text-gray-500">
          {song.type === "SOLO"
            ? song.leadSingerName
            : `${song.leadSingerName} & ${song.companionName ?? "waiting…"}`}
        </p>
      </div>
      {onDelete && (
        <button onClick={onDelete}
          className="shrink-0 text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors">
          Remove
        </button>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: add admin event management page with queue view and close event"
```

---

## Task 14: Deploy Setup

**Files:**
- Verify: `.env.example`
- No code changes — verify build and configure Vercel

- [ ] **Step 1: Run all tests**

```bash
npm run test:run
```
Expected: All tests pass with no failures.

- [ ] **Step 2: Verify production build**

```bash
npm run build
```
Expected: Build completes successfully. Fix any TypeScript or lint errors before proceeding.

- [ ] **Step 3: Push to GitHub**

```bash
git remote add origin https://github.com/<your-username>/karaoke-organizer.git
git push -u origin main
```

- [ ] **Step 4: Import into Vercel and set environment variables**

In the Vercel dashboard:
1. Click "Add New Project" → Import from GitHub → select `karaoke-organizer`
2. Add these environment variables (Settings → Environment Variables):
   - `DATABASE_URL` — paste from Neon dashboard (Connection String → Pooled)
   - `NEXTAUTH_SECRET` — run `openssl rand -base64 32` locally, paste the output
   - `NEXTAUTH_URL` — set to your Vercel deployment URL, e.g. `https://karaoke-organizer.vercel.app`
   - `ADMIN_USERNAME` — chosen username for admins
   - `ADMIN_PASSWORD` — chosen password for admins
3. Click Deploy

- [ ] **Step 5: Run Prisma migration against production DB**

```bash
DATABASE_URL="<your-neon-connection-string>" npx prisma migrate deploy
```
Expected: `1 migration applied successfully` (or `Already in sync` if Neon auto-ran it).

- [ ] **Step 6: Verify production site**

Open your Vercel URL. Confirm:
- Home page loads and shows "No upcoming events yet."
- `/admin/login` loads and accepts the configured credentials
- After login, `/admin/events` loads and the "New Event" button works
- Creating an event shows it on the home page
- Navigating to the event page shows the song submission form

- [ ] **Step 7: Final commit**

```bash
git add -A && git commit -m "chore: finalize deploy setup"
git push
```
