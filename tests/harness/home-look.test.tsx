import { cleanup, render } from "@solidjs/testing-library";
import { describe, expect, it } from "vitest";
import { CLOSED_ROOTS } from "../../dev/harness/closed-roots";
import { HomeLook } from "../../dev/harness/HomeLook";
import { ScenarioStage } from "../../dev/harness/ScenarioStage";
import {
  builtInMaterial,
  buildThemeStylesheet,
  getPreset,
  themeModeVars,
  type ThemePreset,
} from "../../src/tokens";
import { mountScenario, settle } from "./mount";

function themed(id: string): ThemePreset {
  const found = getPreset(id);
  if (!found) throw new Error(`no theme ${id}`);
  return found;
}
const midnight = themed("midnight-glass");
const NAMES = ["--background", "--overlay-glass-fill", "--material-blur", "--material-clarity"];
const worn = (el: Element = document.documentElement) =>
  NAMES.map((name) => getComputedStyle(el).getPropertyValue(name).trim());
const wanted = (preset: ThemePreset, mode: "light" | "dark", material = preset.material) => {
  const vars = themeModeVars(preset.colors[mode], mode, { radius: preset.radius, material });
  return NAMES.map((name) => vars[name]);
};

describe("a mounted scenario", () => {
  it("wears Midnight Glass, day and night, and takes it off when it leaves", async () => {
    const bare = worn();
    await mountScenario("Checkbox", "default");
    expect(worn()).toEqual(wanted(midnight, "light"));
    document.documentElement.classList.add("dark");
    expect(worn()).toEqual(wanted(midnight, "dark"));
    document.documentElement.classList.remove("dark");
    cleanup();
    expect(worn()).toEqual(bare);
  });

  it("wears it inside a closed shadow root too", async () => {
    document.documentElement.classList.add("dark");
    await mountScenario("Checkbox", "in-shadow-root");
    const box = [...CLOSED_ROOTS][0]?.querySelector("[data-slot=checkbox]");
    if (!box) throw new Error("no checkbox in the closed root");
    expect(worn(box)).toEqual(wanted(midnight, "dark"));
  });
});

describe("the stage", () => {
  const stage = (theme: string | null, material: string | null) => {
    render(() => (
      <HomeLook theme={theme} material={material}>
        <ScenarioStage component="Checkbox" id="default" />
      </HomeLook>
    ));
    return settle();
  };

  it("wears Midnight Glass by default", async () => {
    await stage(null, null);
    expect(worn()).toEqual(wanted(midnight, "light"));
  });

  it("takes a theme and a material", async () => {
    await stage("sunrise-studio", "neon");
    expect(worn()).toEqual(wanted(themed("sunrise-studio"), "light", builtInMaterial("neon")));
  });

  it("takes a theme with the material it ships", async () => {
    await stage("retrowave", null);
    expect(worn()).toEqual(wanted(themed("retrowave"), "light"));
  });
});

it("a home's stylesheet answers day on the page and night on whatever is dark", () => {
  const css = buildThemeStylesheet(midnight.colors, { radius: 1 });
  expect(css).toMatch(
    /^:root \{[^}]*--radius: 1rem;[^}]*\}\s*\.dark \{[^}]*--radius: 1rem;[^}]*\}\s*$/,
  );
});
