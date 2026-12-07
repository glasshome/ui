import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, it } from "vitest";
import { press } from "../press.js";
import { type ExtendedJSONSchema, SchemaForm } from "../../src/solid/schema-form.js";
import { parseShowCondition, settingShown, showRules } from "../../src/lib/show-condition.js";

const clock: ExtendedJSONSchema = {
  type: "object",
  properties: {
    style: { type: "string", enum: ["digital", "analog"], default: "digital", title: "Style" },
    layout: { type: "string", title: "Layout", when: { key: "style", eq: "digital" } },
    analog: {
      type: "object",
      title: "Analog options",
      when: { key: "style", eq: "analog" },
      properties: {
        border: { type: "boolean", default: false, title: "Border" },
        ticks: { type: "string", title: "Ticks", when: { key: "analog.border", eq: true } },
      },
      default: { border: false },
    },
    showDate: { type: "boolean", default: false, title: "Show date" },
    dateFormat: { type: "string", title: "Date format", when: { key: "showDate", eq: true } },
    count: { type: "number", default: 1, title: "Count" },
    spacing: {
      type: "number",
      title: "Spacing",
      when: { key: "count", range: { min: 2, max: 8 } },
    },
  },
};

function mount(initial: Record<string, unknown>) {
  const [data, setData] = createSignal<Record<string, unknown>>(initial);
  const view = render(() => <SchemaForm schema={clock} data={data()} onChange={setData} />);
  return { view, data, setData };
}

describe("a setting shows when its condition holds", () => {
  it("a choice shows one setting and hides a whole group with everything in it", () => {
    const { view, setData } = mount({ style: "digital" });
    expect(view.queryByLabelText("Layout")).toBeTruthy();
    expect(view.queryByText("Analog options")).toBeNull();
    expect(view.queryByRole("switch", { name: "Border" })).toBeNull();

    setData({ style: "analog" });
    flush();
    expect(view.queryByLabelText("Layout")).toBeNull();
    expect(view.queryByText("Analog options")).toBeTruthy();
    expect(view.queryByRole("switch", { name: "Border" })).toBeTruthy();
  });

  it("a toggle reveals its setting when pressed, and the hidden one keeps its value", async () => {
    const { view, data } = mount({ style: "digital", dateFormat: "YYYY", layout: "stacked" });
    expect(view.queryByLabelText("Date format")).toBeNull();

    await press(view.getByRole("switch", { name: "Show date" }));
    expect((view.getByLabelText("Date format") as HTMLInputElement).value).toBe("YYYY");
    expect(data()).toMatchObject({ showDate: true, dateFormat: "YYYY", layout: "stacked" });
  });

  it("a number range shows a setting only inside its bounds", () => {
    const { view, setData } = mount({ count: 1 });
    expect(view.queryByLabelText("Spacing")).toBeNull();
    setData({ count: 2 });
    flush();
    expect(view.queryByLabelText("Spacing")).toBeTruthy();
    setData({ count: 9 });
    flush();
    expect(view.queryByLabelText("Spacing")).toBeNull();
  });

  it("a setting revealed after the form paints settles in; one shown from the start does not", () => {
    const { view, setData } = mount({ style: "digital" });
    const settles = (label: string) => view.getByLabelText(label).closest(".animate-in") !== null;
    expect(settles("Layout")).toBe(false);
    setData({ style: "digital", count: 3 });
    flush();
    expect(settles("Spacing")).toBe(true);
  });
});

describe("conditions", () => {
  const holds = (data: Record<string, unknown>, when: unknown) =>
    showRules(clock, data).holds(when);

  it("all, any and not nest", () => {
    const when = {
      all: [
        {
          any: [
            { key: "style", eq: "analog" },
            { key: "count", range: { min: 5 } },
          ],
        },
        { not: { key: "showDate", eq: true } },
      ],
    } as const;
    expect(holds({ style: "analog" }, when)).toBe(true);
    expect(holds({ style: "digital", count: 6 }, when)).toBe(true);
    expect(holds({ style: "digital", count: 4 }, when)).toBe(false);
    expect(holds({ style: "analog", showDate: true }, when)).toBe(false);
  });

  it("oneOf matches any listed value, and an unset setting reads its default", () => {
    expect(holds({}, { key: "style", oneOf: ["digital", "square"] })).toBe(true);
    expect(holds({ style: "analog" }, { key: "style", oneOf: ["digital", "square"] })).toBe(false);
  });

  it("a condition that reads a hidden setting fails, even negated", () => {
    const data = { style: "digital", analog: { border: true } };
    expect(holds(data, { key: "analog.border", eq: true })).toBe(false);
    expect(holds(data, { not: { key: "analog.border", eq: true } })).toBe(false);
    expect(holds({ ...data, style: "analog" }, { key: "analog.border", eq: true })).toBe(true);
  });

  it("a key the schema does not name shows its setting", () => {
    expect(holds({}, { key: "missing", eq: true })).toBe(true);
  });

  it("any holds on one true branch when another reads a hidden setting; all fails on one false", () => {
    const either = {
      any: [
        { key: "style", eq: "analog" },
        { key: "layout", eq: "stacked" },
      ],
    };
    expect(holds({ style: "analog", layout: "stacked" }, either)).toBe(true);
    expect(holds({ style: "digital", layout: "stacked" }, either)).toBe(true);
    expect(holds({ style: "digital", layout: "auto" }, either)).toBe(false);
    const both = {
      all: [
        { key: "style", eq: "analog" },
        { key: "layout", eq: "stacked" },
      ],
    };
    expect(holds({ style: "analog", layout: "stacked" }, both)).toBe(false);
    expect(holds({ style: "digital", layout: "stacked" }, both)).toBe(false);
  });

  it("a loop of conditions holds nowhere instead of recursing forever", () => {
    const loop: ExtendedJSONSchema = {
      type: "object",
      properties: {
        a: { type: "boolean", default: true, when: { key: "b", eq: true } },
        b: { type: "boolean", default: true, when: { key: "a", eq: true } },
      },
    };
    expect(settingShown(loop, {}, ["a"])).toBe(false);
  });
});

describe("settingShown", () => {
  it("is false below a hidden ancestor and true for a path the schema does not reach", () => {
    expect(settingShown(clock, { style: "digital" }, ["analog", "border"])).toBe(false);
    expect(settingShown(clock, { style: "analog" }, ["analog", "border"])).toBe(true);
    expect(settingShown(clock, { style: "analog" }, ["analog", "ticks"])).toBe(false);
    expect(settingShown(clock, { style: "analog" }, [])).toBe(true);
  });

  it("walks into list items by index", () => {
    const list: ExtendedJSONSchema = {
      type: "object",
      properties: {
        on: { type: "boolean", default: false },
        rows: {
          type: "array",
          formType: "list",
          when: { key: "on", eq: true },
          items: { type: "object", properties: { label: { type: "string" } } },
        },
      },
    };
    expect(settingShown(list, { rows: [{}] }, ["rows", 0, "label"])).toBe(false);
    expect(settingShown(list, { on: true, rows: [{}] }, ["rows", 0, "label"])).toBe(true);
  });
});

describe("a when this host cannot read", () => {
  it("is refused by the parser, naming what is wrong", () => {
    const problem = (raw: unknown) => {
      const parsed = parseShowCondition(raw);
      return parsed.ok ? "ok" : parsed.problem;
    };
    expect(problem({ key: "n", gt: 3 })).toBe("operator");
    expect(problem({ key: "n", eq: 1, range: { min: 0 } })).toBe("operator");
    expect(problem(null)).toBe("not-a-condition");
    expect(problem({ key: "s", oneOf: "x" })).toBe("value");
    expect(problem({ all: {} })).toBe("value");
    expect(problem({ not: { key: "a", eq: true }, key: "a" })).toBe("operator");
    for (const key of [".a", "a[0]", "a/b", "", 3])
      expect(problem({ key, eq: 1 }), String(key)).toBe("key");
    expect(problem({ key: "n", range: { min: 1, step: 2 } })).toBe("value");
    expect(problem({ key: "a.b", oneOf: [1, "x", true] })).toBe("ok");
  });

  it("is refused past 16 levels or 256 nodes", () => {
    let deep: unknown = { key: "a", eq: true };
    for (let i = 0; i < 16; i++) deep = { not: deep };
    expect(parseShowCondition(deep)).toEqual({ ok: false, problem: "too-deep" });
    const wide = { any: Array.from({ length: 256 }, () => ({ key: "a", eq: true })) };
    expect(parseShowCondition(wide)).toEqual({ ok: false, problem: "too-large" });
  });

  it("shows its setting and never throws, in the form and in the rules", () => {
    let deep: unknown = { key: "style", eq: "analog" };
    for (let i = 0; i < 50_000; i++) deep = { not: deep };
    const unreadable: ExtendedJSONSchema = {
      type: "object",
      properties: {
        style: { type: "string", default: "digital" },
        future: { type: "string", title: "Future", when: { key: "style", gt: 3 } as never },
        broken: { type: "string", title: "Broken", when: null as never },
        nested: { type: "string", title: "Nested", when: deep as never },
      },
    };
    const view = render(() => <SchemaForm schema={unreadable} data={{}} onChange={() => {}} />);
    for (const label of ["Future", "Broken", "Nested"])
      expect(view.queryByLabelText(label), label).toBeTruthy();
  });
});

const objectOf = (properties: Record<string, ExtendedJSONSchema>): ExtendedJSONSchema => ({
  type: "object",
  properties,
});

describe("cost", () => {
  it("decides a diamond of 40 settings once each", () => {
    const properties: Record<string, ExtendedJSONSchema> = {
      s0: { type: "boolean", default: true },
      s1: { type: "boolean", default: true },
    };
    for (let i = 2; i < 40; i++) {
      properties[`s${i}`] = {
        type: "boolean",
        default: true,
        when: {
          all: [
            { key: `s${i - 1}`, eq: true },
            { key: `s${i - 2}`, eq: true },
          ],
        },
      };
    }
    expect(settingShown(objectOf(properties), {}, ["s39"])).toBe(true);
    expect(settingShown(objectOf(properties), { s0: false }, ["s39"])).toBe(false);
  });

  it("a chain longer than the cap shows its far end instead of recursing", () => {
    const properties: Record<string, ExtendedJSONSchema> = {
      s0: { type: "boolean", default: false },
    };
    for (let i = 1; i < 5000; i++)
      properties[`s${i}`] = {
        type: "boolean",
        default: true,
        when: { key: `s${i - 1}`, eq: true },
      };
    expect(settingShown(objectOf(properties), {}, ["s1"])).toBe(false);
    expect(settingShown(objectOf(properties), {}, ["s4999"])).toBe(true);
  });
});
