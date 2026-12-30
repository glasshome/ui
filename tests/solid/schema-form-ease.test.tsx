import { render } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { press } from "../press.js";

import type { EntityDataAdapter, EntityViewLike } from "../../src/solid/entity-data.js";
import { soleEntity } from "../../src/solid/entity-rows.js";
import { SchemaForm } from "../../src/solid/schema-form.js";
import type { ExtendedJSONSchema } from "../../src/solid/schema-form-schema.js";

const clock: ExtendedJSONSchema = {
  type: "object",
  properties: {
    style: { type: "string", title: "Style" },
    zone: { type: "string", title: "Time zone", advanced: true, placeholder: "Europe/Berlin" },
    size: { type: "number", title: "Text size", advanced: true, default: 1 },
  },
};

const more = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="schema-form-more"]');

describe("More settings", () => {
  it("folds advanced fields under a row that names them", () => {
    const view = render(() => <SchemaForm schema={clock} data={{}} onChange={() => {}} />);
    expect(view.getByText("Style")).toBeTruthy();
    const trigger = view.getByRole("button", { name: /More settings/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.textContent).toContain("Time zone, Text size");
    expect(trigger.querySelector("[data-slot=badge]")?.textContent).toBe("2");
    expect(view.queryByLabelText("Time zone")).toBeNull();
  });

  it("opens on a press and shows the folded fields", async () => {
    const view = render(() => <SchemaForm schema={clock} data={{}} onChange={() => {}} />);
    await press(view.getByRole("button", { name: /More settings/ }));
    expect(view.getByLabelText("Time zone")).toBeTruthy();
  });

  it("starts open when a folded field holds a value of its own", () => {
    const view = render(() => (
      <SchemaForm schema={clock} data={{ zone: "Asia/Tokyo" }} onChange={() => {}} />
    ));
    expect(view.getByRole("button", { name: /More settings/ }).getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  it("stays closed when a folded field only holds its default", () => {
    const view = render(() => <SchemaForm schema={clock} data={{ size: 1 }} onChange={() => {}} />);
    expect(view.getByRole("button", { name: /More settings/ }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("shows every field plainly when all of them are advanced", () => {
    const { container } = render(() => (
      <SchemaForm
        schema={{
          type: "object",
          properties: { zone: { type: "string", title: "Time zone", advanced: true } },
        }}
        data={{}}
        onChange={() => {}}
      />
    ));
    expect(more(container)).toBeNull();
    expect(container.querySelector("input")).not.toBeNull();
  });
});

describe("short choices", () => {
  const sized = (labels: string[]): ExtendedJSONSchema => ({
    type: "object",
    properties: {
      pick: {
        type: "string",
        title: "Pick",
        enum: labels.map((_, i) => `v${i}`),
        labels: Object.fromEntries(labels.map((label, i) => [`v${i}`, label])),
      },
    },
  });

  it("shows every option of a short choice and picks with one press", async () => {
    const onChange = vi.fn();
    const view = render(() => (
      <SchemaForm
        schema={sized(["Small", "Medium", "Large"])}
        data={{ pick: "v0" }}
        onChange={onChange}
      />
    ));
    expect(view.getByRole("button", { name: "Small" }).getAttribute("aria-pressed")).toBe("true");
    await press(view.getByRole("button", { name: "Large" }));
    expect(onChange).toHaveBeenLastCalledWith({ pick: "v2" });
  });

  it("keeps a choice whose labels would not fit a phone in a dropdown", () => {
    const view = render(() => (
      <SchemaForm
        schema={sized(["12/31/2026", "31/12/2026", "2026-12-31"])}
        data={{}}
        onChange={() => {}}
      />
    ));
    expect(view.queryByRole("button", { name: "31/12/2026" })).toBeNull();
    expect(view.container.querySelector('[data-slot="select-trigger"]')).not.toBeNull();
  });
});

describe("More settings over a problem", () => {
  it("opens over an error on a folded field", () => {
    const view = render(() => (
      <SchemaForm
        schema={clock}
        data={{}}
        onChange={() => {}}
        fieldErrors={{ zone: "Unknown time zone." }}
      />
    ));
    expect(view.getByRole("button", { name: /More settings/ }).getAttribute("aria-expanded")).toBe(
      "true",
    );
    expect(view.getByText("Unknown time zone.")).toBeTruthy();
  });
});

describe("More settings with show conditions", () => {
  const styled: ExtendedJSONSchema = {
    type: "object",
    properties: {
      style: { type: "string", title: "Style", enum: ["digital", "analog"] },
      hands: {
        type: "string",
        title: "Hand colour",
        advanced: true,
        when: { key: "style", eq: "analog" },
      },
      zone: { type: "string", title: "Time zone", advanced: true },
    },
  };

  it("names and counts only the folded fields that show now", () => {
    const view = render(() => (
      <SchemaForm schema={styled} data={{ style: "digital" }} onChange={() => {}} />
    ));
    const trigger = view.getByRole("button", { name: /More settings/ });
    expect(trigger.textContent).toContain("Time zone");
    expect(trigger.textContent).not.toContain("Hand colour");
    expect(trigger.querySelector("[data-slot=badge]")?.textContent).toBe("1");
  });

  it("hides the fold when none of its fields show", () => {
    const view = render(() => (
      <SchemaForm
        schema={{
          type: "object",
          properties: {
            style: { type: "string", title: "Style", enum: ["digital", "analog"] },
            hands: {
              type: "string",
              title: "Hand colour",
              advanced: true,
              when: { key: "style", eq: "analog" },
            },
          },
        }}
        data={{ style: "digital" }}
        onChange={() => {}}
      />
    ));
    expect(more(view.container)).toBeNull();
  });
});

describe("text and number boxes", () => {
  const price: ExtendedJSONSchema = {
    type: "object",
    properties: { cheap: { type: "number", title: "Cheap below", placeholder: "0.15" } },
  };

  it("leaves an unset number empty and shows its placeholder", () => {
    const view = render(() => <SchemaForm schema={price} data={{}} onChange={() => {}} />);
    const box = view.getByLabelText("Cheap below") as HTMLInputElement;
    expect(box.value).toBe("");
    expect(box.placeholder).toBe("0.15");
  });

  it("clears the setting when the box is emptied", async () => {
    const onChange = vi.fn();
    const view = render(() => (
      <SchemaForm schema={price} data={{ cheap: 2 }} onChange={onChange} />
    ));
    const box = view.getByLabelText("Cheap below");
    await userEvent.clear(box);
    expect(onChange).toHaveBeenLastCalledWith({ cheap: undefined });
  });

  it("keeps a cleared number with a default empty, the default as its hint", async () => {
    const onChange = vi.fn();
    const dim: ExtendedJSONSchema = {
      type: "object",
      properties: { dim: { type: "number", title: "Dim", default: 40 } },
    };
    const [data, setData] = createSignal<Record<string, unknown>>({ dim: 40 });
    const view = render(() => (
      <SchemaForm
        schema={dim}
        data={data()}
        onChange={(next) => {
          onChange(next);
          setData(next);
        }}
      />
    ));
    const box = view.getByLabelText("Dim") as HTMLInputElement;
    await userEvent.clear(box);
    expect(box.value).toBe("");
    expect(box.placeholder).toBe("40");
    await userEvent.type(box, "20");
    expect(onChange).toHaveBeenLastCalledWith({ dim: 20 });
  });

  it("shows a text field's placeholder", async () => {
    await press(
      render(() => <SchemaForm schema={clock} data={{}} onChange={() => {}} />).getByRole(
        "button",
        { name: /More settings/ },
      ),
    );
    expect((document.querySelector("input[placeholder]") as HTMLInputElement).placeholder).toBe(
      "Europe/Berlin",
    );
  });
});

function view(id: string, extra: Partial<EntityViewLike> = {}): EntityViewLike {
  return {
    id,
    state: "on",
    name: id,
    friendlyName: id,
    aliases: [],
    areaId: null,
    icon: null,
    entityCategory: null,
    isHidden: false,
    isDisabled: false,
    ...extra,
  };
}

function home(views: EntityViewLike[]): EntityDataAdapter {
  const byId = new Map(views.map((v) => [v.id, v]));
  return {
    entityIdsByDomain: () => ({ sensor: views.map((v) => v.id) }),
    useEntities: () => () => views,
    getEntityView: (id) => byId.get(id),
    useAreas: () => () => [],
  };
}

describe("soleEntity", () => {
  it("names the only entity the picker would offer", () => {
    expect(
      soleEntity(home([view("sensor.power", { deviceClass: "power" })]), "sensor", "power"),
    ).toBe("sensor.power");
  });

  it("names none when two would be offered", () => {
    expect(soleEntity(home([view("sensor.a"), view("sensor.b")]), "sensor")).toBeUndefined();
  });

  it("leaves out what the picker hides: hidden, disabled, diagnostic and other classes", () => {
    const data = home([
      view("sensor.power", { unitOfMeasurement: "W" }),
      view("sensor.hidden", { deviceClass: "power", isHidden: true }),
      view("sensor.off", { deviceClass: "power", isDisabled: true }),
      view("sensor.rssi", { deviceClass: "power", entityCategory: "diagnostic" }),
      view("sensor.temp", { deviceClass: "temperature" }),
    ]);
    expect(soleEntity(data, "sensor", "power")).toBe("sensor.power");
  });

  it.each(["constructor", "__proto__", "toString"])(
    "names none for a domain or class called %s",
    (name) => {
      const data = home([view("sensor.power", { unitOfMeasurement: "W" })]);
      expect(soleEntity(data, "sensor", name)).toBeUndefined();
      expect(soleEntity(data, name)).toBeUndefined();
    },
  );
});
