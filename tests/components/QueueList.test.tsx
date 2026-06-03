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
