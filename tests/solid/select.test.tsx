import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { provideIcons } from "../../src/solid/icon.js";
import { Select } from "../../src/solid/select.js";
import { press } from "../press.js";

afterEach(() => {
  cleanup();
  provideIcons({ bundled: {} });
});

const SHAPE = { body: '<circle cx="12" cy="12" r="4"/>', width: 24, height: 24 };

const FORMATS = [
  { value: "12h", label: "12-hour", short: "12h" },
  { value: "24h", label: "24-hour", short: "24h" },
];

describe("Select", () => {
  it("picks a string value from labelled options", async () => {
    const picked: string[] = [];
    render(() => (
      <Select aria-label="Format" value="24h" onChange={(v) => picked.push(v)} options={FORMATS} />
    ));
    const trigger = screen.getByRole("button", { name: /Format/ });
    expect(trigger.textContent).toBe("24h");
    await press(trigger);
    await press(screen.getByRole("option", { name: "12-hour" }));
    expect(picked).toEqual(["12h"]);
  });

  it("shows the chosen option's icon beside its label", () => {
    provideIcons({ bundled: { "lucide:moon": SHAPE, "lucide:chevron-down": SHAPE } });
    render(() => (
      <Select
        aria-label="Mode"
        value="dark"
        onChange={() => {}}
        options={[{ value: "dark", label: "Dark", icon: "lucide:moon" }]}
      />
    ));
    const trigger = screen.getByRole("button", { name: /Mode/ });
    expect(trigger.textContent).toBe("Dark");
    expect(trigger.querySelectorAll("svg")).toHaveLength(2);
  });

  it("shows the placeholder while nothing matches", () => {
    render(() => (
      <Select
        aria-label="Fruit"
        value={undefined}
        onChange={() => {}}
        options={FORMATS}
        placeholder="Pick one"
      />
    ));
    expect(screen.getByRole("button", { name: /Fruit/ }).textContent).toContain("Pick one");
  });

  it("skips a disabled option", async () => {
    const picked: string[] = [];
    render(() => (
      <Select
        aria-label="Format"
        value="24h"
        onChange={(v) => picked.push(v)}
        options={FORMATS.map((option) => ({ ...option, disabled: option.value === "12h" }))}
      />
    ));
    await press(screen.getByRole("button", { name: /Format/ }));
    await press(screen.getByRole("option", { name: "12-hour" }), { force: true });
    expect(picked).toEqual([]);
  });
});
