import { cva } from "cva";

/* A see-through card fill scaled from the material tier; `glass-control` gives it the card floor outside a surface. */
const CONTROL_GLASS =
  "glass-control [--glass-base:color-mix(in_srgb,var(--card)_calc(var(--material-clarity)*0.6),transparent)] [--glass-light:0.1] isolate";

/* One outline material, worn by the pill and by Toggle: `glass` owns the
 * element's background and border, so a real border-input box is a no-op. */
export const OUTLINE_SURFACE = `glass ${CONTROL_GLASS} [--glass-edge:var(--border)] dark:[--glass-edge:oklch(1_0_0/0.16)] hover:[--glass-light:0.18]`;

/* Every class is literal for Tailwind's scanner. `size: none` is sizeless for
 * callers that own height/padding. */
/* Controls take the theme's corner (rounded-lg is --radius): a capsule at the
 * roundness every preset but the sharp one ships, square at zero. */
export type ButtonVariant =
  | "default"
  | "destructive"
  | "secondary"
  | "outline"
  | "outline-destructive"
  | "ghost"
  | "selected"
  | "link";
export type ButtonSize = "sm" | "md" | "lg" | "touch" | "icon" | "icon-lg" | "xl" | "none";

export const buttonVariants: (props?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  class?: string;
}) => string = cva({
  // structural-ok: the [&_svg]: utilities stay in Tailwind's utility layer so a
  // caller's own [&_svg]:size-* override can still win; unlayered real CSS in
  // globals.css would beat every consumer utility regardless of specificity.
  base: "transition-glass focus-visible:border-ring focus-visible:ring-ring aria-invalid:border-destructive aria-invalid:ring-destructive inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-[3px] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-progress aria-busy:opacity-50 aria-[current=true]:opacity-50 aria-[current=true]:not-aria-busy:cursor-default [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  variants: {
    variant: {
      // In the dark glass-fill bounds the tone so white words read, on a base a bright wallpaper hardly lights.
      default: `glass glass-tint glass-fill [--fill-l:0.69] hover:[--fill-l:0.64] ${CONTROL_GLASS} dark:text-primary-foreground dark:color-calc:[color:white] dark:color-calc:[--glass-tone:var(--fill-tone)] [--fill-from:var(--material-accent)] [--glass-text:0%] [--glass-tone:var(--material-accent)] [--glass-wash:55%] hover:[--fill-wash:0.7] hover:[--glass-edge:color-mix(in_srgb,var(--material-accent)_60%,transparent)] hover:[--glass-wash:65%] dark:[--glass-base:color-mix(in_srgb,var(--card)_clamp(95%,110%-var(--material-clarity)*0.25,100%),transparent)] dark:[--glass-wash:62%] dark:hover:[--glass-wash:70%]`,
      destructive: `glass glass-tint glass-fill [--fill-l:0.7] hover:[--fill-l:0.69] ${CONTROL_GLASS} focus-visible:ring-destructive dark:text-destructive-foreground dark:color-calc:[color:white] dark:color-calc:[--glass-tone:var(--fill-tone)] [--fill-from:var(--destructive)] [--glass-text:0%] [--glass-tone:var(--destructive)] [--glass-wash:55%] hover:[--fill-wash:0.7] hover:[--glass-edge:color-mix(in_srgb,var(--destructive)_60%,transparent)] hover:[--glass-wash:65%] dark:[--glass-base:color-mix(in_srgb,var(--card)_clamp(95%,110%-var(--material-clarity)*0.25,100%),transparent)] dark:[--glass-wash:62%] dark:hover:[--glass-wash:70%]`,
      secondary: `glass glass-tint glass-fill [--fill-l:0.69] hover:[--fill-l:0.64] ${CONTROL_GLASS} dark:text-accent-foreground dark:color-calc:[color:white] dark:color-calc:[--glass-tone:var(--fill-tone)] [--fill-from:var(--accent)] [--glass-text:0%] [--glass-tone:var(--accent)] [--glass-wash:55%] hover:[--fill-wash:0.7] hover:[--glass-edge:color-mix(in_srgb,var(--accent)_60%,transparent)] hover:[--glass-wash:65%] dark:[--glass-base:color-mix(in_srgb,var(--card)_clamp(95%,110%-var(--material-clarity)*0.25,100%),transparent)] dark:[--glass-wash:62%] dark:hover:[--glass-wash:70%]`,
      outline: OUTLINE_SURFACE,
      // The outline glass in red words, for a press that removes or leaves.
      "outline-destructive": `${OUTLINE_SURFACE} text-destructive focus-visible:ring-destructive`,
      ghost: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50",
      // What is chosen where nothing frames it: filled with the text colour, never the colour of a press.
      selected: "bg-foreground text-background hover:bg-foreground/90",
      link: "text-primary-tint-foreground underline-offset-4 hover:underline",
    },
    size: {
      md: "h-9 px-4 py-2 has-[>svg]:px-3",
      sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
      lg: "h-10 px-6 has-[>svg]:px-4",
      // A full touch target for a page's own word button, such as a group's footer action.
      touch: "h-11 px-5 has-[>svg]:px-4",
      icon: "size-9 p-2",
      // A full touch target for a page's own control, such as a group's back.
      "icon-lg": "size-11 p-2.5 [&_svg:not([class*='size-'])]:size-5",
      // The one size that wraps: a long label breaks into balanced lines and the pill grows.
      xl: "min-h-[72px] max-w-full gap-3.5 rounded-full py-2 pr-7 pl-3 text-left text-[17px] font-semibold text-balance whitespace-normal [--glass-lift:0.25] hover:-translate-y-0.5 hover:[--glass-lift:0.7] hover:[--glass-light:0.24] active:translate-y-0 [&_svg:not([class*='size-'])]:size-5",
      none: "",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

/* Ghost icon button (copy buttons, small icon actions). Size and text color
 * stay at the call site. */
export const ICON_BUTTON_CLASS =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg transition-glass duration-150 hover:bg-primary/10 active:scale-[0.97]";
