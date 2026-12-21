import { cleanup, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";

import { ListTriad } from "../../src/solid/list-triad.js";

afterEach(cleanup);

type State = "loading" | "empty" | "loaded";

const parts = (state: () => State) => (
  <ListTriad
    state={state()}
    skeleton={<i data-testid="skeleton" />}
    empty={<i data-testid="empty" />}
  >
    <i data-testid="loaded" />
  </ListTriad>
);

const shown = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-testid]")].map((el) => el.getAttribute("data-testid"));

describe("ListTriad", () => {
  it("loading never renders the empty part", () => {
    const { container } = render(() => parts(() => "loading"));
    expect(shown(container)).toEqual(["skeleton"]);
  });

  it("renders exactly the part its state names", () => {
    expect(shown(render(() => parts(() => "empty")).container)).toEqual(["empty"]);
    cleanup();
    expect(shown(render(() => parts(() => "loaded")).container)).toEqual(["loaded"]);
  });

  it("follows the state as it changes", () => {
    const [state, setState] = createSignal<State>("loading");
    const { container } = render(() => parts(state));
    expect(shown(container)).toEqual(["skeleton"]);
    setState("loaded");
    flush();
    expect(shown(container)).toEqual(["loaded"]);
    setState("empty");
    flush();
    expect(shown(container)).toEqual(["empty"]);
  });
});
