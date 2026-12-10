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

  it("shows a value outside its options as written, without listing it", async () => {
    render(() => <Select aria-label="Format" value="36h" onChange={() => {}} options={FORMATS} />);
    const trigger = screen.getByRole("button", { name: /Format/ });
    expect(trigger.textContent).toBe("36h");
    await press(trigger);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["12-hour", "24-hour"]);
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

  it("marks an option's language on its list row and on the trigger", async () => {
    render(() => (
      <Select
        aria-label="Language"
        value="fr"
        onChange={() => {}}
        options={[
          { value: "en", label: "English", lang: "en" },
          { value: "fr", label: "Francais", lang: "fr" },
        ]}
      />
    ));
    const trigger = screen.getByRole("button", { name: /Language/ });
    expect(trigger.querySelector('[lang="fr"]')?.textContent).toBe("Francais");
    await press(trigger);
    expect(screen.getByRole("option", { name: "Francais" }).getAttribute("lang")).toBe("fr");
    expect(screen.getByRole("option", { name: "English" }).getAttribute("lang")).toBe("en");
  });

  it("stays shut while busy", async () => {
    render(() => (
      <Select aria-label="Format" busy value="24h" onChange={() => {}} options={FORMATS} />
    ));
    const trigger = screen.getByRole("button", { name: /Format/ });
    await press(trigger, { force: true });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("names the trigger from aria-labelledby and its value", () => {
    render(() => (
      <>
        <span id="fmt-label">Time format</span>
        <Select aria-labelledby="fmt-label" value="24h" onChange={() => {}} options={FORMATS} />
      </>
    ));
    expect(screen.getByRole("button", { name: "Time format 24h" })).toBeTruthy();
  });

  it("puts id on the trigger", () => {
    render(() => (
      <Select id="fmt" aria-label="Format" value="24h" onChange={() => {}} options={FORMATS} />
    ));
    expect(screen.getByRole("button", { name: /Format/ }).id).toBe("fmt");
  });

  it("shows the placeholder for a value no option has", () => {
    render(() => (
      <Select
        aria-label="Format"
        value="30h"
        onChange={() => {}}
        options={FORMATS}
        placeholder="Pick one"
      />
    ));
    expect(screen.getByRole("button", { name: /Format/ }).textContent).toContain("Pick one");
  });
});
