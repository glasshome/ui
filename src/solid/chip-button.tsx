import { omit, Show } from "solid-js";
import { type ButtonRootProps } from "../lib/behavior/button-root.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Icon } from "./icon.js";

type ChipButtonProps = Omit<ButtonRootProps<"button">, "type"> & {
  icon?: string;
  /** Set where the chip is one of a choice. */
  pressed?: boolean;
};

/** A small press in a row of its kind: 36px to see, 44px to press. */
export function ChipButton(props: ChipButtonProps) {
  const rest = omit(props, "icon", "pressed", "class", "children");
  return (
    <Button
      data-slot="chip-button"
      variant={props.pressed ? "selected" : "ghost"}
      class={cn(
        "relative max-w-full after:absolute after:inset-x-0 after:-inset-y-1",
        !props.pressed && "bg-foreground/8",
        props.class,
      )}
      aria-pressed={props.pressed === undefined ? undefined : props.pressed ? "true" : "false"}
      {...rest}
    >
      <Show when={props.icon}>{(icon) => <Icon icon={icon()} aria-hidden="true" />}</Show>
      <span class="truncate">{props.children}</span>
    </Button>
  );
}
