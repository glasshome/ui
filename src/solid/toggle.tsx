import { cva } from "cva";
import { type Accessor, children, omit } from "solid-js";
import { type JSX } from "@solidjs/web";
import { ButtonRoot, type ButtonRootProps } from "../lib/behavior/button-root.js";
import { createControllableSignal } from "../lib/behavior/controllable.js";
import { callEventHandler } from "../lib/behavior/solid.js";
import { OUTLINE_SURFACE } from "../lib/button-variants.js";
import { CONTROL_H } from "../lib/input-classes.js";
import { SEGMENT_ITEM } from "../lib/segment-classes.js";
import { cn } from "../lib/utils.js";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "sm" | "md" | "lg";

const toggleVariants: (props?: {
  variant?: ToggleVariant;
  size?: ToggleSize;
  class?: string;
}) => string = cva({
  base: `${SEGMENT_ITEM} aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 border border-transparent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
  variants: {
    variant: {
      default: "bg-transparent",
      outline: OUTLINE_SURFACE,
    },
    size: {
      md: `${CONTROL_H.md} min-w-9 px-2`,
      sm: `${CONTROL_H.sm} min-w-8 px-1.5`,
      lg: `${CONTROL_H.lg} min-w-10 px-2.5`,
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
  },
});

/* The hover fill lives here, not in the shared variants: a ToggleGroupItem
 * takes its pressed paint from the group's selection highlight, and
 * `:not([data-pressed]):hover` (0,3,0) outranks any plain `:hover` the group
 * adds to cancel it. Unpressed only, because a background utility is a no-op
 * once `data-[pressed]:glass` engages, so the pressed hover bumps a knob. */
const TOGGLE_HOVER: Record<"default" | "outline", string> = {
  default:
    "not-data-[pressed]:hover:bg-muted not-data-[pressed]:hover:text-muted-foreground data-[pressed]:hover:[--glass-wash:40%]",
  outline: "",
};

type ToggleProps = Omit<ButtonRootProps<"button">, "children" | "onChange"> &
  {
    variant?: ToggleVariant;
    size?: ToggleSize;
    pressed?: boolean;
    defaultPressed?: boolean;
    onChange?: (pressed: boolean) => void;
    children?: JSX.Element | ((state: { pressed: Accessor<boolean> }) => JSX.Element);
  };

function Toggle(props: ToggleProps) {
  const rest = omit(
    props,
    "class",
    "variant",
    "size",
    "pressed",
    "defaultPressed",
    "onChange",
    "onClick",
    "children",
  );
  const [pressed, setPressed] = createControllableSignal({
    value: () => props.pressed,
    defaultValue: () => props.defaultPressed ?? false,
    onChange: (next) => props.onChange?.(next),
  });
  const content = children(() => {
    const body = props.children;
    return typeof body === "function" ? body({ pressed }) : body;
  });
  return (
    <ButtonRoot
      data-slot="toggle"
      aria-pressed={pressed() ? "true" : "false"}
      data-pressed={pressed() ? "" : undefined}
      class={cn(
        toggleVariants({ variant: props.variant, size: props.size }),
        TOGGLE_HOVER[props.variant ?? "default"],
        "data-[pressed]:glass data-[pressed]:[--glass-tone:var(--material-accent)]",
        props.class,
      )}
      {...rest}
      onClick={(event: MouseEvent & { currentTarget: HTMLButtonElement; target: Element }) => {
        callEventHandler(event, props.onClick);
        if (!rest.disabled) setPressed(!pressed());
      }}
    >
      {content()}
    </ButtonRoot>
  );
}

export { Toggle, toggleVariants };
