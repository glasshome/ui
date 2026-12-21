import { cleanup, render, screen } from "@solidjs/testing-library";
import { createMemo, createSignal, Loading, Show } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { press } from "../press.js";

import { SECTION_ROW_INTERACTIVE } from "../../src/lib/card-classes.js";
import { ListRow } from "../../src/solid/section-card.js";

afterEach(cleanup);

function row(container: HTMLElement) {
  const found = container.querySelector<HTMLElement>('[data-slot="section-row"]');
  if (!found) throw new Error("ListRow rendered no section row");
  return found;
}

function metaOf(title: string) {
  const host = screen.getByText(title).closest<HTMLElement>('[data-slot="section-row"]');
  return host?.querySelector("[data-slot=list-row-meta]")?.textContent ?? null;
}

const INTERACTIVE_MARKER = SECTION_ROW_INTERACTIVE.split(" ")[0];

describe("ListRow", () => {
  it("renders title, subtitle, badges and meta in one row", () => {
    const { container } = render(() => (
      <ListRow
        title="Pulse"
        subtitle="@glasshome"
        badges={<span data-testid="badge">Update</span>}
        meta={<span data-testid="meta">1.2.4</span>}
      />
    ));

    expect(screen.getByText("Pulse")).toBeTruthy();
    expect(screen.getByText("@glasshome")).toBeTruthy();
    expect(screen.getByTestId("badge")).toBeTruthy();
    expect(screen.getByTestId("meta")).toBeTruthy();
    expect(row(container)).toBeTruthy();
  });

  it("truncates title and subtitle by default and wraps them with wrap", () => {
    const truncated = render(() => <ListRow title="A long sentence" subtitle="More" />);
    expect(screen.getByText("A long sentence").className).toContain("truncate");
    expect(screen.getByText("More").className).toContain("truncate");
    truncated.unmount();

    render(() => <ListRow wrap title="A long sentence" subtitle="More" />);
    expect(screen.getByText("A long sentence").className).not.toContain("truncate");
    expect(screen.getByText("More").className).not.toContain("truncate");
  });

  it("stays inert without onOpen: no overlay button, no interactive surface", () => {
    const { container } = render(() => <ListRow title="Pulse" />);

    expect(container.querySelector("button")).toBeNull();
    expect(row(container).className).not.toContain(INTERACTIVE_MARKER);
  });

  it("activates from the whole row and carries the interactive surface", async () => {
    const onOpen = vi.fn();
    const { container } = render(() => (
      <ListRow title="Ihsen" onOpen={onOpen} openLabel="Open Ihsen" />
    ));

    expect(row(container).className).toContain(INTERACTIVE_MARKER);
    await press(screen.getByLabelText("Open Ihsen"));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("shows the chevron only when the row opens and owns no actions", () => {
    const withChevron = render(() => <ListRow title="A" onOpen={() => {}} openLabel="A" />);
    expect(withChevron.container.querySelector('[data-icon="lucide:chevron-right"]')).toBeTruthy();
    cleanup();

    const withActions = render(() => (
      <ListRow
        title="A"
        onOpen={() => {}}
        openLabel="A"
        actions={<button type="button">x</button>}
      />
    ));
    expect(withActions.container.querySelector('[data-icon="lucide:chevron-right"]')).toBeNull();
  });

  it("treats an actions slot that renders nothing as no actions: the chevron shows", () => {
    const { container } = render(() => (
      <ListRow title="A" onOpen={() => {}} openLabel="A" actions={<Show when={false}>x</Show>} />
    ));
    expect(container.querySelector('[data-icon="lucide:chevron-right"]')).toBeTruthy();
  });

  it("keeps actions clickable above the open overlay", async () => {
    const onOpen = vi.fn();
    const onAction = vi.fn();
    render(() => (
      <ListRow
        title="Main"
        onOpen={onOpen}
        openLabel="Open Main"
        actions={
          <button type="button" onClick={onAction}>
            Delete
          </button>
        }
      />
    ));

    await press(screen.getByText("Delete"));
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("a current row marks its link as the open page", () => {
    const { container } = render(() => (
      <>
        <ListRow title="You" href="/settings/you" openLabel="You" current />
        <ListRow title="Look" href="/settings/look" openLabel="Look" />
      </>
    ));
    expect(screen.getByRole("link", { name: "You" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Look" }).getAttribute("aria-current")).toBeNull();
    expect(container.querySelectorAll("[data-current]")).toHaveLength(1);
  });

  it("meta takes any JSX: a zero, a Show and a Loading each draw in the meta slot", async () => {
    const [ready, setReady] = createSignal(false);
    const later = createMemo(async () =>
      ready() ? "Linked" : await new Promise<string>(() => {}),
    );
    render(() => (
      <>
        <ListRow title="Count" meta={0} />
        <ListRow
          title="Shown"
          meta={
            <Show when={ready()} fallback="Off">
              On
            </Show>
          }
        />
        <ListRow title="Waiting" meta={<Loading fallback="Checking">{later()}</Loading>} />
      </>
    ));
    expect(metaOf("Count")).toBe("0");
    expect(metaOf("Shown")).toBe("Off");
    expect(metaOf("Waiting")).toBe("Checking");
    setReady(true);
    await screen.findByText("Linked");
    expect(metaOf("Shown")).toBe("On");
    expect(metaOf("Waiting")).toBe("Linked");
  });

  it("an empty meta takes no room", () => {
    render(() => <ListRow title="Bare" meta={<Show when={false}>x</Show>} />);
    const slot = screen
      .getByText("Bare")
      .closest('[data-slot="section-row"]')
      ?.querySelector("[data-slot=list-row-meta]");
    if (!(slot instanceof HTMLElement)) throw new Error("the meta slot is drawn");
    expect(getComputedStyle(slot).display).toBe("none");
  });
});
