import { cleanup, render } from "@solidjs/testing-library";
import { Loading, Show, createSignal, onCleanup } from "solid-js";
import { afterEach, expect, it } from "vitest";
import { createSlot } from "../../src/lib/behavior/slot.js";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";
import { Tabs, TabsList, TabsTrigger } from "../../src/solid/tabs.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../src/solid/tooltip.js";

afterEach(cleanup);

function reportedErrors() {
  const seen: string[] = [];
  const onError = (event: ErrorEvent) => seen.push(String(event.error?.message ?? event.message));
  window.addEventListener("error", onError);
  return { seen, stop: () => window.removeEventListener("error", onError) };
}

it("a part releasing its slot while it is disposed raises no error", async () => {
  const errors = reportedErrors();
  const [shown, setShown] = createSignal(true);
  const [held, set, release] = createSlot<HTMLElement>();
  const part = document.createElement("div");
  set(part);
  const Part = () => {
    onCleanup(() => release(part));
    return <span />;
  };
  render(() => (
    <Show when={shown()}>
      <Part />
    </Show>
  ));
  setShown(false);
  await expect.poll(() => held()).toBeUndefined();
  errors.stop();
  expect(errors.seen).toEqual([]);
});

it("a TabsList leaving the page raises no error", async () => {
  const errors = reportedErrors();
  const [shown, setShown] = createSignal(true);
  const { container } = render(() => (
    <Tabs value="a">
      <Show when={shown()}>
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
        </TabsList>
      </Show>
    </Tabs>
  ));
  setShown(false);
  await expect.poll(() => container.querySelector('[role="tablist"]')).toBeNull();
  errors.stop();
  expect(errors.seen).toEqual([]);
});

it("a dialog holding tabs closes without an error", async () => {
  const errors = reportedErrors();
  const [open, setOpen] = createSignal(true);
  render(() => (
    <Dialog open={open()} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Tabs" />
        <Loading>
          <Tabs value="a">
            <TabsList>
              <TabsTrigger value="a">A</TabsTrigger>
            </TabsList>
          </Tabs>
        </Loading>
      </DialogContent>
    </Dialog>
  ));
  await expect.poll(() => document.querySelector('[role="dialog"]')).not.toBeNull();
  setOpen(false);
  await expect.poll(() => document.querySelector('[role="dialog"]')).toBeNull();
  errors.stop();
  expect(errors.seen).toEqual([]);
});

it("a controlled tooltip whose trigger leaves reports its close to the consumer without an error", async () => {
  const errors = reportedErrors();
  const [shown, setShown] = createSignal(true);
  const [open, setOpen] = createSignal(true);
  render(() => (
    <Tooltip open={open()} onOpenChange={setOpen}>
      <Show when={shown()}>
        <TooltipTrigger>Hint</TooltipTrigger>
      </Show>
      <TooltipContent>Words</TooltipContent>
    </Tooltip>
  ));
  setShown(false);
  await expect.poll(() => open()).toBe(false);
  errors.stop();
  expect(errors.seen).toEqual([]);
});
