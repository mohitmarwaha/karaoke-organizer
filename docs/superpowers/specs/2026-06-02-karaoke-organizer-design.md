# Karaoke Organizer — Design Spec
_Date: 2026-06-02_

## Overview

A mobile-responsive web app where singers can sign up to sing songs at admin-created karaoke events. Singers can submit solo songs or open duet requests for a companion. Once a companion claims a duet slot, the song enters the event queue. No singer accounts — singers identify themselves by name inline. Admins log in with shared credentials to manage events and queues.

---

## Architecture

**Stack:** Next.js (App Router) + Tailwind CSS + Prisma + Neon (serverless Postgres) + NextAuth (Credentials provider)
**Deployment:** Vercel (free tier)

- Single Next.js repo — frontend and API routes in one codebase
- Admin credentials stored as environment variables on Vercel (no user table)
- Mobile-first responsive UI via Tailwind; fully usable on phone browsers

---

## Roles

| Role | Auth | Capabilities |
|---|---|---|
| Admin | Username + password (env vars) | Create/manage events, view and manage queues, delete any song request |
| Singer/Guest | None | Submit songs, claim companion slots, browse open duets, view queue |

---

## Data Model

### Event
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | Primary key |
| title | String | e.g. "Friday Night Karaoke" |
| date | DateTime | Date and start time of the event |
| location | String | e.g. "The Blue Room, 123 Main St" |
| status | Enum: OPEN \| COMPLETED | OPEN = accepting submissions; COMPLETED = read-only |
| created_at | DateTime | |

### SongRequest
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | Primary key |
| event_id | String | FK → Event |
| song_title | String | Entered by singer |
| movie_name | String \| null | Optional — movie/film the song is from |
| type | Enum: SOLO \| DUET | |
| lead_singer_name | String | Typed inline by singer |
| lead_part | Enum: MALE \| FEMALE \| null | Duets only |
| companion_name | String \| null | Typed inline when claimed; duets only |
| status | Enum: OPEN \| QUEUED | OPEN = duet awaiting companion; QUEUED = in event queue |
| created_at | DateTime | Used for queue ordering |
| queued_at | DateTime \| null | Set when status → QUEUED; used for consistent queue ordering |

No other tables. Admins are not stored in the database.

---

## Core Flows

### Singer Submits a Song
1. Visits home page → sees list of upcoming events
2. Selects an event
3. On the event page: enters name + song title, chooses Solo or Duet
4. If Duet: selects their part (Male/Female); companion part shown automatically as the opposite
5. Submits:
   - Solo → status set to `QUEUED`, `queued_at` stamped immediately
   - Duet → status set to `OPEN`, appears in the open duet list

### Singer Claims a Companion Slot
1. On the event page, browses open duet requests (searchable by song title)
2. Clicks "Sing with [lead singer name]" on a song
3. Enters their name → API sets `companion_name`, flips status to `QUEUED`, stamps `queued_at`
4. Slot disappears from the open list; song appears in the event queue

### Admin Manages Events
1. Navigates to `/admin`, logs in with shared username + password
2. Creates events: title, date/time, location
3. Views the queue for any event — all `QUEUED` songs ordered by `queued_at`
4. Can delete any song request regardless of status (`OPEN` or `QUEUED`) — e.g. singer left or duet no longer needed
5. Marks an event as `COMPLETED` when the show is done — all song requests in that event become read-only instantly

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — `OPEN` events listed prominently; `COMPLETED` events in a collapsed section below |
| `/events/[id]` | Event page — submit a song + browse open duet slots (searchable); read-only if event is `COMPLETED` |
| `/events/[id]/queue` | Queue view — ordered list of all queued songs; shows singer names and companion names; read-only |
| `/admin` | Admin login |
| `/admin/events` | Create and list all events |
| `/admin/events/[id]` | Manage event queue (delete song requests, mark event as `COMPLETED`) |

---

## Edge Cases & Constraints

- **Concurrent companion claim:** If two singers try to claim the same duet slot simultaneously, a DB transaction ensures only the first wins. The second receives a "slot already taken" message.
- **Singer name uniqueness:** Not enforced. Two singers with the same name are distinguished by their song and event context.
- **Past events:** Events with a date in the past are shown separately (or hidden) on the home page so the active event is always prominent.
- **No events yet:** Home page shows a friendly "no upcoming events" message when no events have been created.
- **Solo part selection:** The Male/Female part selector is hidden for solo songs; it only appears when Duet is selected.
- **Admin deletes a song:** Hard delete — removed entirely, whether `OPEN` or `QUEUED`. Not possible once the event is `COMPLETED`.
- **Completed event is fully read-only:** No song submissions, no companion claims, no deletes. Visitors can browse the event page and queue to see what was played and who sang.

---

## Out of Scope (v1)

- Singer accounts or persistent profiles
- Real-time push updates (page refresh is sufficient)
- Song library / autocomplete from a predefined list
- Multiple companion slots per song (always exactly one companion for duets)
- Event capacity limits
