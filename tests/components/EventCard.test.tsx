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
