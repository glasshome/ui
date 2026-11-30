import { flush } from "solid-js";
import { describe, expect, it } from "vitest";
import { createSlot } from "../../src/lib/behavior/slot.js";

describe("createSlot", () => {
  it("keeps the new holder when the old one releases in the same tick", () => {
    const [value, set, release] = createSlot<string>();
    set("old");
    flush();
    set("new");
    release("old");
    flush();
    expect(value()).toBe("new");
  });

  it("keeps the new holder when the old one releases first in the same tick", () => {
    const [value, set, release] = createSlot<string>();
    set("old");
    flush();
    release("old");
    set("new");
    flush();
    expect(value()).toBe("new");
  });

  it("changes nothing when a part that no longer holds it releases", () => {
    const [value, set, release] = createSlot<string>();
    set("old");
    flush();
    set("new");
    flush();
    release("old");
    release("never");
    flush();
    expect(value()).toBe("new");
  });

  it("clears when its holder releases", () => {
    const [value, set, release] = createSlot<string>();
    set("only");
    release("only");
    flush();
    expect(value()).toBeUndefined();
  });
});
