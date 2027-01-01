import { createEffect, onCleanup, untrack } from "solid-js";
import { type JSX } from "@solidjs/web";
import {
  builtInMaterial,
  buildThemeStylesheet,
  DEFAULT_THEME_ID,
  getPreset,
  MATERIAL_PRESETS,
  type MaterialPresetId,
  type ThemePreset,
} from "../../src/tokens";

const isMaterial = (name: string): name is MaterialPresetId =>
  Object.hasOwn(MATERIAL_PRESETS, name);

function named(id: string): ThemePreset {
  const preset = getPreset(id);
  if (!preset) throw new Error(`no theme ${id}`);
  return preset;
}

function sheetOf(theme: string | ThemePreset, material: string | null): string {
  const preset = typeof theme === "string" ? named(theme) : theme;
  if (material !== null && !isMaterial(material)) throw new Error(`no material ${material}`);
  return buildThemeStylesheet(preset.colors, {
    radius: preset.radius,
    material: material === null ? preset.material : builtInMaterial(material),
  });
}

/** Dresses the page as a home on this theme and material, Midnight Glass when neither is named. */
export function HomeLook(props: {
  /** A built-in theme's id, or a theme of the caller's own. */
  theme?: string | ThemePreset | null;
  material?: string | null;
  children: JSX.Element;
}) {
  const sheet = () => sheetOf(props.theme ?? DEFAULT_THEME_ID, props.material ?? null);
  const tag = document.createElement("style");
  // A closed shadow root copies the page's sheets as it is made, so this one is there before the children.
  tag.textContent = untrack(sheet);
  document.head.append(tag);
  onCleanup(() => tag.remove());
  createEffect(sheet, (css) => {
    if (tag.textContent !== css) tag.textContent = css;
  });
  return <>{props.children}</>;
}
