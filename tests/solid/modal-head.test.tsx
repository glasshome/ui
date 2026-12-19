import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Avatar, AvatarFallback } from "../../src/solid/avatar.js";
import { ConfirmDialog } from "../../src/solid/confirm-dialog.js";
import { DialogContent, Dialog, DialogHead } from "../../src/solid/dialog.js";
import { press } from "../press.js";
import { setViewportWidth } from "../viewport.js";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHead,
} from "../../src/solid/responsive-dialog.js";

afterEach(async () => {
  cleanup();
  await setViewportWidth(1280);
});

describe("the responsive modal head", () => {
  it("names the dialog and carries its line on the dialog and the sheet", async () => {
    for (const width of [1280, 390]) {
      await setViewportWidth(width);
      render(() => (
        <ResponsiveDialog open>
          <ResponsiveDialogContent>
            <ResponsiveDialogHead icon="mdi:door" title="Porch" line="Front door" />
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      ));
      expect(await screen.findByRole("dialog", { name: "Porch" })).toBeTruthy();
      expect(screen.getByText("Front door").tagName).toBe("P");
      cleanup();
    }
  });
});

describe("the modal head", () => {
  it("renders a toned icon, the title and one line, in that order", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead
            icon="lucide:timer-off"
            tone="var(--destructive)"
            title="Code expired"
            line="Get a new one to try again."
          />
        </DialogContent>
      </Dialog>
    ));
    const header = document.querySelector('[data-slot="dialog-header"]');
    expect(
      header?.querySelector('[data-slot="dialog-header-media"] [data-slot="section-icon"]'),
    ).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Code expired" })).toBeTruthy();
    expect(screen.getByText("Get a new one to try again.")).toBeTruthy();
  });

  it("takes an avatar as its media", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead
            avatar={
              <Avatar>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
            }
            title="Anna"
          />
        </DialogContent>
      </Dialog>
    ));
    expect(screen.getByText("AL")).toBeTruthy();
    expect(document.querySelector('[data-slot="section-icon"]')).toBeNull();
  });

  it("puts status after the title and a mono key in the title", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead
            icon="lucide:package"
            title="@glasshome/clock"
            mono
            status={<span data-testid="badge">Live</span>}
          />
        </DialogContent>
      </Dialog>
    ));
    const title = screen.getByRole("heading");
    expect(title.className).toContain("font-mono");
    expect(title.querySelector('[data-testid="badge"]')).not.toBeNull();
  });

  it("runs the line under the action, so only the title shares a row with it", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead
            icon="lucide:sliders-horizontal"
            title="Configure Clock"
            line="Choose how it looks before it goes on the dashboard."
            action={<button type="button">Close</button>}
          />
        </DialogContent>
      </Dialog>
    ));
    const header = document.querySelector('[data-slot="dialog-header"]');
    const title = screen.getByText("Configure Clock");
    const line = screen.getByText("Choose how it looks before it goes on the dashboard.");
    const action = screen.getByRole("button", { name: "Close" });
    const row = (el: Element) => el.getBoundingClientRect();
    expect(
      Math.abs(row(action).top + row(action).height / 2 - (row(title).top + row(title).height / 2)),
    ).toBeLessThan(4);
    expect(row(line).top).toBeGreaterThanOrEqual(row(title).bottom);
    expect(row(line).right).toBeGreaterThan(row(action).left);
    expect(header?.lastElementChild?.getAttribute("data-slot")).toBe("dialog-header-action");
    expect(screen.getByRole("dialog").getAttribute("aria-describedby")).toBe(line.id);
  });

  it("keeps the line in the title column when a wide action wraps", () => {
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead
            icon="lucide:sliders-horizontal"
            title="Lamp"
            line="Kitchen"
            wrap
            action={<button type="button">Tabs</button>}
          />
        </DialogContent>
      </Dialog>
    ));
    expect(screen.getByText("Kitchen").closest('[data-slot="dialog-header-text"]')).not.toBeNull();
  });
});

describe("ConfirmDialog", () => {
  it("shows the question with an icon, and Cancel then the action in the footer", async () => {
    const onConfirm = vi.fn();
    render(() => (
      <ConfirmDialog
        open
        onOpenChange={() => {}}
        icon="lucide:user-minus"
        title="Remove Anna?"
        line="She loses access right away."
        actionLabel="Remove"
        onConfirm={onConfirm}
      />
    ));
    const footer = document.querySelector('[data-slot="alert-dialog-footer"]');
    const labels = [...(footer?.querySelectorAll("button") ?? [])].map((b) => b.textContent);
    expect(labels).toEqual(["Cancel", "Remove"]);
    expect(document.querySelector('[data-slot="section-icon"]')).not.toBeNull();
    await press(screen.getByRole("button", { name: "Remove" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
