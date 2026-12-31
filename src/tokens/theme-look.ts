import { FROSTED, type BlurMode, type Material, resolveMaterial } from "./material.js";
import { foregroundOn, overlayGlass } from "./readability.js";
import { ensureFullThemeColors, themeColorCssVars, type ThemeColors } from "./theme-colors.js";

export interface ThemeLook {
  radius: number;
  /** Absent is Frosted. */
  material?: Material;
  /** The home's blur setting; the material composes with it (no blur lifts clarity). */
  blurMode?: BlurMode;
}

/** Everything a theme writes on the page for one mode: its colors, the words on them, its radius and its material. */
export function themeModeVars(
  colors: ThemeColors,
  mode: "light" | "dark",
  look: ThemeLook,
): Record<string, string> {
  const c = ensureFullThemeColors(colors, mode);
  const material = resolveMaterial(look.material ?? FROSTED, look.blurMode ?? "dynamic", mode);
  const glass = overlayGlass(c, mode);
  const words = foregroundOn(c.background, mode);
  return {
    ...themeColorCssVars(c),
    "--foreground": words,
    "--primary-foreground": foregroundOn(c.primary, mode),
    "--secondary-foreground": foregroundOn(c.secondary, mode),
    "--accent-foreground": foregroundOn(c.accent, mode),
    "--card-foreground": foregroundOn(c.card, mode),
    "--popover-foreground": foregroundOn(c.popover, mode),
    "--destructive-foreground": "oklch(1 0 0)",
    "--radius": `${look.radius}rem`,
    "--selection-plate":
      mode === "light" && words === foregroundOn("oklch(1 0 0)", mode)
        ? "oklch(1 0 0)"
        : "color-mix(in srgb, var(--foreground) 16%, transparent)",
    "--overlay-glass-base": `var(--${glass.base})`,
    "--overlay-glass-fill": `${glass.fill}%`,
    "--overlay-glass-muted": glass.muted,
    ...material,
  };
}

/**
 * The stylesheet a home wears. The dark block is bare `.dark`: a widget's shadow host carries the
 * class too, and `:root.dark` would leave it on theme.css's own dark colors.
 */
export function buildThemeStylesheet(
  colors: { light: ThemeColors; dark: ThemeColors },
  look: ThemeLook,
): string {
  const block = (mode: "light" | "dark") =>
    Object.entries(themeModeVars(colors[mode], mode, look))
      .map(([name, value]) => `${name}: ${value};`)
      .join("\n");
  return `:root {\n${block("light")}\n}\n\n.dark {\n${block("dark")}\n}\n`;
}
