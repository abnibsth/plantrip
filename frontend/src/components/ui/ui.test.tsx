import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Avatar, AvatarGroup } from "./avatar";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Input } from "./input";
import { ToastProvider, useToast } from "./toast";

describe("Button", () => {
  it("does not fire onClick while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Menyimpan
      </Button>,
    );

    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("stays reachable by assistive tech while loading", () => {
    render(<Button loading>Menyimpan</Button>);

    const button = screen.getByRole("button");
    // aria-disabled rather than disabled, so focus is not lost mid-save.
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).not.toBeDisabled();
  });

  it("defaults to type=button so it cannot submit a form by accident", () => {
    render(<Button>Simpan</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("lets a caller override the background", () => {
    // twMerge must drop the component's own base bg, not emit both. Hover and
    // active variants are separate utilities and are expected to survive.
    render(<Button className="bg-matahari">Suara</Button>);
    const classes = screen.getByRole("button").className.split(/\s+/u);
    expect(classes).toContain("bg-matahari");
    expect(classes).not.toContain("bg-rimba");
  });
});

describe("Input", () => {
  it("ties label, hint, and error to the field", () => {
    render(
      <Input
        label="Email"
        hint="Dipakai buat undangan."
        error="Formatnya belum benar."
      />,
    );

    const input = screen.getByLabelText(/Email/u);
    expect(input).toHaveAttribute("aria-invalid", "true");

    const describedBy = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(describedBy).toHaveLength(2);
    for (const id of describedBy) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
  });

  it("announces the error without needing focus", () => {
    render(<Input label="Email" error="Formatnya belum benar." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Formatnya belum benar.");
  });

  it("gives each field its own ids", () => {
    render(
      <>
        <Input label="Nama" hint="a" />
        <Input label="Tujuan" hint="b" />
      </>,
    );

    const first = screen.getByLabelText("Nama").getAttribute("aria-describedby");
    const second = screen.getByLabelText("Tujuan").getAttribute("aria-describedby");
    expect(first).not.toBe(second);
  });
});

describe("Avatar", () => {
  it("takes the first letter of the first two words", () => {
    render(<Avatar name="Budi Santoso" />);
    expect(screen.getByTitle("Budi Santoso")).toHaveTextContent("BS");
  });

  it("uses one letter for a single-word name", () => {
    render(<Avatar name="Budi" />);
    expect(screen.getByTitle("Budi")).toHaveTextContent("B");
  });

  it("ignores extra whitespace", () => {
    render(<Avatar name="  Citra   Dewi  " />);
    expect(screen.getByTitle("Citra Dewi")).toHaveTextContent("CD");
  });

  it("keeps the name available to screen readers", () => {
    render(<Avatar name="Budi Santoso" />);
    expect(screen.getByText("Budi Santoso")).toHaveClass("sr-only");
  });

  it("gives the same person the same colour every render", () => {
    const { unmount } = render(<Avatar name="Budi Santoso" />);
    const first = screen.getByTitle("Budi Santoso").className;
    unmount();

    render(<Avatar name="Budi Santoso" />);
    expect(screen.getByTitle("Budi Santoso").className).toBe(first);
  });

  it("does not crash on an empty name", () => {
    // A member row with a blank name must still render a circle.
    const { container } = render(<Avatar name="   " />);
    expect(container.firstChild).toHaveTextContent("?");
  });
});

describe("AvatarGroup", () => {
  it("collapses the overflow into a +N chip", () => {
    const people = ["A Satu", "B Dua", "C Tiga", "D Empat", "E Lima", "F Enam"].map(
      (name) => ({ name }),
    );
    const { container } = render(<AvatarGroup people={people} max={4} />);

    expect(within(container).getByText("+2")).toBeInTheDocument();
  });

  it("shows no chip when everyone fits", () => {
    const people = [{ name: "A Satu" }, { name: "B Dua" }];
    const { container } = render(<AvatarGroup people={people} max={4} />);

    expect(within(container).queryByText(/^\+/u)).not.toBeInTheDocument();
  });
});

describe("Dialog", () => {
  it("is not open until asked", () => {
    render(<Dialog open={false} onClose={() => {}} title="Undang teman" />);
    expect(screen.getByRole("dialog", { hidden: true })).not.toHaveAttribute("open");
  });

  it("labels itself with its title", () => {
    render(<Dialog open onClose={() => {}} title="Undang teman" />);

    const dialog = screen.getByRole("dialog", { hidden: true });
    const labelId = dialog.getAttribute("aria-labelledby");
    expect(document.getElementById(labelId!)).toHaveTextContent("Undang teman");
  });

  it("closes through the close button", async () => {
    const onClose = vi.fn();
    render(<Dialog open onClose={onClose} title="Undang teman" />);

    await userEvent.click(screen.getByRole("button", { name: "Tutup" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

function ToastHarness() {
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => toast.show("Tersimpan.", "sukses")}>
        sukses
      </button>
      <button type="button" onClick={() => toast.show("Gagal nyimpen.", "error")}>
        error
      </button>
    </>
  );
}

describe("Toast", () => {
  it("shows a message and clears it when dismissed", async () => {
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "sukses" }));
    expect(screen.getByText("Tersimpan.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Tutup notifikasi" }));
    await waitFor(() =>
      expect(screen.queryByText("Tersimpan.")).not.toBeInTheDocument(),
    );
  });

  it("clears a success message on its own", async () => {
    // shouldAdvanceTime lets React's scheduler keep ticking; without it the
    // render never settles and the test just times out.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <ToastProvider>
          <ToastHarness />
        </ToastProvider>,
      );

      await user.click(screen.getByRole("button", { name: "sukses" }));
      expect(screen.getByText("Tersimpan.")).toBeInTheDocument();

      // act() so the state update the timeout triggers is flushed into React
      // before the assertion reads the DOM.
      await act(async () => {
        await vi.advanceTimersByTimeAsync(5100);
      });
      expect(screen.queryByText("Tersimpan.")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("keeps an error on screen until it is dismissed", async () => {
    // shouldAdvanceTime lets React's scheduler keep ticking; without it the
    // render never settles and the test just times out.
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
      render(
        <ToastProvider>
          <ToastHarness />
        </ToastProvider>,
      );

      await user.click(screen.getByRole("button", { name: "error" }));

      // A failed save must not vanish before it has been read.
      await act(async () => {
        await vi.advanceTimersByTimeAsync(30_000);
      });
      expect(screen.getByText("Gagal nyimpen.")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("puts errors in an assertive region and the rest in a polite one", async () => {
    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "sukses" }));
    await userEvent.click(screen.getByRole("button", { name: "error" }));

    expect(
      screen.getByText("Tersimpan.").closest("[aria-live]"),
    ).toHaveAttribute("aria-live", "polite");
    expect(
      screen.getByText("Gagal nyimpen.").closest("[aria-live]"),
    ).toHaveAttribute("aria-live", "assertive");
  });

  it("fails loudly when used outside its provider", () => {
    // Otherwise the toast silently never appears and nobody notices.
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(() => render(<ToastHarness />)).toThrow(/ToastProvider/u);
    } finally {
      quiet.mockRestore();
    }
  });
});
