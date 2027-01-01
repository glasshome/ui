import { describe, expect, it } from "vitest";
import {
  builtInMaterial,
  FROSTED,
  getPreset,
  isUntuned,
  MATERIAL_PRESETS,
  type MaterialPresetId,
  QUIET_GLASS,
  resolveMaterial,
  sameMaterial,
} from "../../src/tokens/index";

const wornBy = (theme: string) => {
  const material = getPreset(theme)?.material;
  if (!material) throw new Error(`${theme} wears no material of its own`);
  return material;
};

describe("quiet Glass", () => {
  it.each(["midnight-glass", "coral-reef", "forest-zen"])("has no gloss on %s", (theme) => {
    const vars = resolveMaterial(wornBy(theme), "dynamic", "dark");
    expect(vars["--_material-sheen"]).toBe("0");
    expect(vars["--material-blur"]).toBe("26px");
  });

  it("keeps Forest Zen's own clarity", () => {
    expect(resolveMaterial(wornBy("forest-zen"), "dynamic")["--material-clarity"]).toBe("82%");
  });

  it("leaves the look a home stored before it alone", () => {
    const vars = resolveMaterial(FROSTED, "dynamic");
    expect(vars["--_material-sheen"]).toBe("1");
    expect(vars["--material-blur"]).toBe("24px");
  });

  it("is what choosing Glass gives; every other material is its bare preset", () => {
    for (const id of Object.keys(MATERIAL_PRESETS) as MaterialPresetId[]) {
      expect(builtInMaterial(id)).toEqual(id === "frosted" ? QUIET_GLASS : { v: 1, preset: id });
    }
  });
});

describe("comparing materials", () => {
  it("compares what is drawn, so a dial set to its own default changes nothing", () => {
    expect(sameMaterial(FROSTED, { v: 1, preset: "frosted", dials: { blur: 24 } })).toBe(true);
    expect(sameMaterial(FROSTED, QUIET_GLASS)).toBe(false);
    expect(sameMaterial({ v: 1, preset: "paper" }, { v: 1, preset: "chalk" })).toBe(false);
  });

  it("knows a built-in material from one somebody tuned", () => {
    expect(isUntuned(FROSTED)).toBe(true);
    expect(isUntuned({ ...FROSTED, dials: {} })).toBe(true);
    expect(isUntuned(QUIET_GLASS)).toBe(true);
    expect(isUntuned({ ...QUIET_GLASS, dials: { ...QUIET_GLASS.dials, blur: 30 } })).toBe(false);
    expect(isUntuned({ v: 1, preset: "paper", dials: { ink: 1 } })).toBe(false);
  });
});
