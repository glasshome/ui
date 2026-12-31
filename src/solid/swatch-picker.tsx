import { type JSX } from "@solidjs/web";
import { For } from "solid-js";
import { cn } from "../lib/utils.js";
import { useUiText } from "./locale.js";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";

/** One colour out of a few, as swatches sharing one row; `children` is the custom slot at the end (a picker). */
export function SwatchPicker(props: {
  value: string | null;
  colors: readonly string[];
  onChange: (color: string) => void;
  "aria-label": string;
  /** Names each swatch for assistive tech. */
  labelOf?: (color: string, index: number) => string;
  class?: string;
  children?: JSX.Element;
}) {
  const text = useUiText();
  return (
    <RadioGroup
      data-slot="swatch-picker"
      class={cn("grid auto-cols-fr grid-flow-col items-center gap-2", props.class)}
      value={props.value ?? ""}
      onChange={props.onChange}
      aria-label={props["aria-label"]}
    >
      <For each={props.colors}>
        {(color, index) => (
          <RadioGroupItem
            data-slot="swatch-picker-item"
            value={color}
            showControl={false}
            class="group/swatch"
          >
            <span
              data-slot="swatch-picker-swatch"
              class="border-foreground/15 transition-glass group-has-[:focus-visible]/swatch:ring-ring group-data-[checked]/swatch:ring-foreground group-data-[checked]/swatch:group-has-[:focus-visible]/swatch:ring-ring relative block aspect-square w-full max-w-9 rounded-full border duration-200 group-active/swatch:scale-90 group-has-[:focus-visible]/swatch:ring-[3px] group-data-[checked]/swatch:ring-2 group-data-[checked]/swatch:ring-offset-2 group-data-[checked]/swatch:ring-offset-transparent group-data-[checked]/swatch:group-has-[:focus-visible]/swatch:ring-[5px] after:absolute after:-inset-1"
              style={{ background: color }}
            />
            <span class="sr-only">
              {props.labelOf?.(color, index()) ??
                text("ui.swatch-picker.colour", { index: index() + 1 })}
            </span>
          </RadioGroupItem>
        )}
      </For>
      {props.children}
    </RadioGroup>
  );
}
