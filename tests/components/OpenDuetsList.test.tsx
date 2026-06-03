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
    expect(screen.getAllByText(/Diana/)).toHaveLength(2);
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
