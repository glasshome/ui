import { cleanup, render, screen } from "@solidjs/testing-library";
import { Show, createSignal } from "solid-js";
import { afterEach, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { Button } from "../../src/solid/button.js";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";

afterEach(cleanup);

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');

it("Tab stays in a kept dialog whose content swapped as it reopened", async () => {
  const [open, setOpen] = createSignal(true);
  const [sheet, setSheet] = createSignal(true);
  render(() => (
    <Dialog open={open()} onOpenChange={setOpen} keep={sheet()}>
      <Show
        when={!sheet()}
        fallback={
          <DialogContent>
            <DialogHead icon="mdi:cog" title="Sheet" />
            <Button>Dim</Button>
          </DialogContent>
        }
      >
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Edit" />
          <Button>Save</Button>
        </DialogContent>
      </Show>
    </Dialog>
  ));
  await expect.poll(() => dialog()?.textContent).toContain("Sheet");
  setOpen(false);
  await expect.poll(dialog).toBeNull();

  setSheet(false);
  setOpen(true);
  await expect.poll(() => dialog()?.textContent).toContain("Edit");
  screen.getByRole("button", { name: "Save" }).focus();
  await userEvent.keyboard("{Tab}");

  expect(dialog()?.contains(document.activeElement)).toBe(true);
});
