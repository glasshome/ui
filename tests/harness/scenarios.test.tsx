import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { BusyPage } from "../../dev/blocks/busy-page";
import { BLOCKS, COMPONENTS, findScenario, scenarioPath } from "../../dev/harness/registry";
import * as overlayClasses from "../../src/lib/overlay-classes.js";
import * as solid from "../../src/solid/index.js";

afterEach(cleanup);

describe("scenario registry", () => {
  it("holds the pilot components", () => {
    const names = COMPONENTS.map((c) => c.component);
    expect(names).toEqual(expect.arrayContaining(["Select", "Tabs"]));
  });

  it("every component name is an export of src/solid/index.ts", () => {
    // test-change-ok BottomSheet is the internal surface of ResponsiveDialog, no longer a public export
    const internal = ["BottomSheet"];
    const names = COMPONENTS.map((c) => c.component).filter((name) => !internal.includes(name));
    expect(Object.keys(solid)).toEqual(expect.arrayContaining(names));
  });

  it("scenario ids are unique within a component and kebab-case", () => {
    for (const { component, scenarios } of COMPONENTS) {
      const ids = scenarios.map((s) => s.id);
      expect(new Set(ids).size, component).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("finds a scenario by component and id, and names its stage route", () => {
    expect(findScenario("Tabs", "keyboard-nav")?.id).toBe("keyboard-nav");
    expect(findScenario("Tabs", "missing")).toBeUndefined();
    expect(scenarioPath("Tabs", "keyboard-nav", { theme: "dark" })).toBe(
      "#/components/tabs/keyboard-nav?theme=dark",
    );
  });
});

const BEHAVIOR_FILES = Object.keys(import.meta.glob("../../src/lib/behavior/*.{ts,tsx}")).map(
  (path) => (path.split("/").at(-1) ?? "").replace(/\.tsx?$/, ""),
);

const CSS_BLOCKS = Object.keys(overlayClasses).map((name) =>
  name.toLowerCase().replaceAll("_", "-"),
);

const BLOCK_SOURCES = import.meta.glob<string>("../../dev/blocks/*/scenarios.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
});

describe("block registry", () => {
  it("holds a pilot block", () => {
    expect(BLOCKS.map((b) => b.component)).toContain("solid");
  });

  it("a block's name matches a file in src/lib/behavior or a class in overlay-classes", () => {
    for (const block of BLOCKS) {
      expect(block.kind, block.component).toBe("block");
      expect([...BEHAVIOR_FILES, ...CSS_BLOCKS], block.component).toContain(block.component);
    }
  });

  it("a block scenario imports nothing from src/solid", () => {
    for (const [path, source] of Object.entries(BLOCK_SOURCES)) {
      const imports = source.split("\n").filter((line) => /^\s*(import|\} from)\b/.test(line));
      expect(
        imports.filter((line) => line.includes("src/solid")),
        path,
      ).toEqual([]);
    }
  });

  it("finds a block scenario by name, as a component is found", () => {
    expect(findScenario("solid", "effect-attribute")?.id).toBe("effect-attribute");
  });
});

describe("the page a block scenario is measured beside", () => {
  it("holds more than 1,000 elements", () => {
    const { container } = render(() => <BusyPage>{null}</BusyPage>);
    expect(container.querySelectorAll("*").length).toBeGreaterThan(1000);
  });
});
