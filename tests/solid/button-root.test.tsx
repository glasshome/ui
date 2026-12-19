import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ButtonRoot } from "../../src/lib/behavior/button-root.js";
import { selfKeys } from "../../src/lib/behavior/claims.js";

afterEach(cleanup);

const SELF = selfKeys(["Enter", " "]);

describe("ButtonRoot", () => {
  it("keeps a caller's claim on a native button and replaces it while busy", () => {
    const [busy, setBusy] = createSignal(false);
    const view = render(() => (
      <ButtonRoot data-claim="stop:pointerdown" busy={busy()}>
        Go
      </ButtonRoot>
    ));
    const button = view.getByRole("button");
    expect(button.getAttribute("data-claim")).toBe("stop:pointerdown");
    expect(button.hasAttribute("aria-busy")).toBe(false);
    setBusy(true);
    flush();
    expect(button.getAttribute("data-claim")).toBe("prevent:click");
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.hasAttribute("busy")).toBe(false);
  });

  it("holds a made button while busy: the press is ignored and its key claim stays", () => {
    const onClick = vi.fn();
    const [busy, setBusy] = createSignal(true);
    const view = render(() => (
      <ButtonRoot as="div" busy={busy()} onClick={onClick}>
        Go
      </ButtonRoot>
    ));
    const made = view.getByRole("button");
    expect(made.getAttribute("data-claim")).toBe(`${SELF} prevent:click`);
    expect(made.getAttribute("aria-disabled")).toBe("true");
    made.click();
    expect(onClick).not.toHaveBeenCalled();
    setBusy(false);
    flush();
    expect(made.getAttribute("data-claim")).toBe(SELF);
    expect(made.hasAttribute("aria-disabled")).toBe(false);
    made.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("announces busy and current together", () => {
    const view = render(() => (
      <ButtonRoot busy current>
        Go
      </ButtonRoot>
    ));
    const button = view.getByRole("button");
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-current")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
  });

  it("follows an `as` that changes after mount", () => {
    const [tag, setTag] = createSignal<"button" | "div">("button");
    const view = render(() => <ButtonRoot as={tag()}>Go</ButtonRoot>);
    expect(view.getByRole("button").localName).toBe("button");
    setTag("div");
    flush();
    const made = view.getByRole("button");
    expect(made.localName).toBe("div");
    expect(made.getAttribute("tabindex")).toBe("0");
  });
});
