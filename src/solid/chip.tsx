import { createSignal, omit, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { type ButtonRootProps } from "../lib/behavior/button-root.js";
import { OUTLINE_SURFACE } from "../lib/button-variants.js";
import { FOCUS_RING, INPUT_SURFACE } from "../lib/input-classes.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Icon } from "./icon.js";

type ChipProps = {
  icon?: string;
  children: JSX.Element;
  class?: string;
  /** A write about this value is in flight: the remove press keeps focus and does nothing. */
  busy?: boolean;
} & (
  | { onRemove?: undefined; removeLabel?: undefined }
  | { onRemove: () => void; removeLabel: string }
);

/** One value in a short list, at a touch height, with an optional remove press at its end. */
export function Chip(props: ChipProps) {
  return (
    <span
      data-slot="chip"
      class={cn(
        OUTLINE_SURFACE,
        "inline-flex h-11 max-w-full min-w-0 items-center gap-2 rounded-full pl-3.5 text-sm",
        props.onRemove ? "pr-0" : "pr-3.5",
        props.class,
      )}
    >
      <Show when={props.icon}>
        {(icon) => (
          <Icon
            icon={icon()}
            width={16}
            height={16}
            class="text-muted-foreground size-4 shrink-0"
          />
        )}
      </Show>
      <span data-slot="chip-label" class="min-w-0 truncate">
        {props.children}
      </span>
      <Show when={props.onRemove}>
        {(remove) => (
          <button
            type="button"
            data-slot="chip-remove"
            aria-label={props.removeLabel}
            aria-busy={props.busy ? "true" : undefined}
            aria-disabled={props.busy ? "true" : undefined}
            onClick={() => {
              if (!props.busy) remove()();
            }}
            class={cn(
              FOCUS_RING,
              "text-muted-foreground hover:text-destructive flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors aria-busy:cursor-progress aria-busy:opacity-50",
            )}
          >
            <Icon icon="lucide:x" width={16} height={16} class="size-4" />
          </button>
        )}
      </Show>
    </span>
  );
}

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

type ChipAddProps = {
  /** The word the dashed chip shows until it is typed in. */
  label: string;
  /** The field's accessible name. */
  "aria-label": string;
  type?: "text" | "url";
  /** Runs on Enter with the trimmed text; true, or a promise of true, empties the field for the next one. A rejected promise counts as false. */
  onAdd: (value: string) => boolean | Promise<boolean>;
  /** A write is in flight elsewhere: Enter waits and the text stays. */
  busy?: boolean;
  class?: string;
};

/** A dashed chip that is the field for one more value: Enter adds it, Escape empties it. */
export function ChipAdd(props: ChipAddProps) {
  const [adding, setAdding] = createSignal(false);
  const busy = () => adding() || props.busy === true;
  const add = async (field: HTMLInputElement, next: string) => {
    setAdding(true);
    try {
      if (await props.onAdd(next)) field.value = "";
    } catch {
      // A refused add keeps the text, as false does.
    } finally {
      setAdding(false);
    }
  };
  return (
    <label
      data-slot="chip-add"
      class={cn(
        "group text-muted-foreground border-border has-focus-visible:ring-ring relative isolate inline-flex h-11 w-32 max-w-full min-w-0 cursor-text items-center gap-2 rounded-full border border-dashed pl-3.5 text-sm focus-within:w-72 focus-within:border-transparent has-focus-visible:ring-[3px]",
        props.class,
      )}
    >
      <span
        aria-hidden="true"
        class={cn(
          INPUT_SURFACE,
          "absolute inset-0 -z-10 rounded-full opacity-0 transition-opacity group-focus-within:opacity-100",
        )}
      />
      <Icon icon="lucide:plus" width={16} height={16} class="size-4 shrink-0" />
      <input
        data-slot="chip-add-field"
        type={props.type ?? "text"}
        placeholder={props.label}
        aria-label={props["aria-label"]}
        aria-busy={busy() ? "true" : undefined}
        readonly={busy()}
        onKeyDown={(event) => {
          const field = event.currentTarget;
          if (event.key === "Escape" && !busy()) {
            field.value = "";
            field.blur();
          }
          if (event.key !== "Enter" || busy()) return;
          const next = field.value.trim();
          if (next !== "") void add(field, next);
        }}
        class="text-foreground placeholder:text-muted-foreground h-full min-w-0 flex-1 bg-transparent pr-3.5 outline-none aria-busy:cursor-progress aria-busy:opacity-50"
      />
    </label>
  );
}
