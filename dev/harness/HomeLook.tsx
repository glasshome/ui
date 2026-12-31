import { createEffect, onCleanup, untrack } from "solid-js";
import { type JSX } from "@solidjs/web";
import {
  builtInMaterial,
  buildThemeStylesheet,
  DEFAULT_THEME_ID,
  getPreset,
  MATERIAL_PRESETS,
  type MaterialPresetId,
} from "../../src/tokens";

const isMaterial = (name: string): name is MaterialPresetId =>
  Object.hasOwn(MATERIAL_PRESETS, name);

function sheetOf(theme: string | null, material: string | null): string {
  const id = theme ?? DEFAULT_THEME_ID;
  const preset = getPreset(id);
  if (!preset) throw new Error(`no theme ${id}`);
  if (material !== null && !isMaterial(material)) throw new Error(`no material ${material}`);
  return buildThemeStylesheet(preset.colors, {
    radius: preset.radius,
    material: material === null ? preset.material : builtInMaterial(material),
  });
}

/** Dresses the page as a home on this theme and material, Midnight Glass when neither is named. */
export function HomeLook(props: {
  theme?: string | null;
  material?: string | null;
  children: JSX.Element;
}) {
  const sheet = () => sheetOf(props.theme ?? null, props.material ?? null);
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
