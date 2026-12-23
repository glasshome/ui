import { createEffect } from "solid-js";
import { cn } from "../lib/utils.js";

type InlineTextProps = {
  value: string;
  /** Runs on Enter or blur with the trimmed text, when it is not empty and differs from `value`. */
  onCommit: (value: string) => void;
  "aria-label": string;
  maxlength?: number;
  autocomplete?: string;
  /** Type size and weight; the field takes the text's own. */
  class?: string;
};

/** Text edited where it stands: Enter or blur keeps it, Escape or an emptied field puts it back. */
export function InlineText(props: InlineTextProps) {
  let field: HTMLInputElement | undefined;
  // A value binding beside other attributes compiles to heldRead, which the frozen guest lacks.
  createEffect(
    () => props.value,
    (value) => {
      if (field) field.value = value;
    },
  );
  // Reads the element, since a signal written by the last keystroke is not yet flushed on Enter.
  const commit = (input: HTMLInputElement) => {
    const next = input.value.trim();
    if (next === "") input.value = props.value;
    else if (next !== props.value) props.onCommit(next);
  };
  return (
    <input
      ref={field}
      data-slot="inline-text"
      defaultValue={props.value}
      maxlength={props.maxlength}
      autocomplete={props.autocomplete}
      aria-label={props["aria-label"]}
      onBlur={(event) => commit(event.currentTarget)}
      onKeyDown={(event) => {
        if (event.key === "Escape") event.currentTarget.value = props.value;
        if (event.key === "Enter" || event.key === "Escape") event.currentTarget.blur();
      }}
      class={cn(
        "text-foreground block min-h-11 w-full min-w-0 border-b-[1.5px] border-transparent bg-transparent mask-r-from-[calc(100%-1.5rem)] outline-none focus:mask-r-from-100% focus-visible:border-(--material-accent) rtl:mask-r-from-100% rtl:mask-l-from-[calc(100%-1.5rem)] rtl:focus:mask-l-from-100%",
        props.class,
      )}
    />
  );
}
