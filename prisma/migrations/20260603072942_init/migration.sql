-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('OPEN', 'COMPLETED');

-- CreateEnum
CREATE TYPE "SongType" AS ENUM ('SOLO', 'DUET');

-- CreateEnum
CREATE TYPE "VocalPart" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "SongStatus" AS ENUM ('OPEN', 'QUEUED');

-- CreateTable
CREATE TABLE "Event" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "location" TEXT NOT NULL,
    "status" "EventStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SongRequest" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "songTitle" TEXT NOT NULL,
    "movieName" TEXT,
    "type" "SongType" NOT NULL,
    "leadSingerName" TEXT NOT NULL,
    "leadPart" "VocalPart",
    "companionName" TEXT,
    "status" "SongStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "queuedAt" TIMESTAMP(3),

    CONSTRAINT "SongRequest_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SongRequest" ADD CONSTRAINT "SongRequest_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
