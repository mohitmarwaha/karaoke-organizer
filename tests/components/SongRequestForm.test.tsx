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
