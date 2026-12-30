import { type JSX } from "@solidjs/web";
import { children, createMemo, createUniqueId, Show } from "solid-js";
import { CATALOG_COLUMNS } from "../lib/catalog-classes.js";
import { SCROLL_ROW } from "../lib/scroll-track.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { SectionTitle } from "./section-card.js";

export type ShelfProps = {
  title: string;
  /** Beside the title: a count, a `Badge`. */
  state?: JSX.Element;
  /** At the end of the title's line: the way to all of them. */
  action?: {
    label: string;
    onPress: () => void;
    /** Written as `data-item-key`, so a page can find the button again. */
    itemKey?: string;
  };
  /** Three stacks three ranked items to a column. */
  lines?: 1 | 3;
  /** Draws `skeleton` in the items' place. */
  loading?: boolean;
  /** `CatalogItemSkeleton`s, one per item that is on its way. */
  skeleton?: JSX.Element;
  class?: string;
  children: JSX.Element;
};

/* `--shelf-bleed` is the page's own side padding: the row runs out to the page's edge, its items still start on the title's. */
const TRACK = cn(
  CATALOG_COLUMNS,
  SCROLL_ROW,
  "relative mx-[calc(-1*var(--shelf-bleed,0px))] scroll-px-(--shelf-bleed,0px) auto-cols-[calc((100cqi+var(--shelf-bleed,0px)-var(--shelf-peek)-var(--catalog-columns)*var(--catalog-gap))/var(--catalog-columns))] grid-flow-col grid-cols-none gap-y-0 px-(--shelf-bleed,0px) [--shelf-peek:1.5rem] *:snap-start has-[>[data-shape=hero]]:[--catalog-columns:1] @min-[40rem]:[--shelf-peek:2.5rem] @min-[40rem]:has-[>[data-shape=hero]]:[--catalog-columns:2]",
);
/* A long name ends in an ellipsis here, beside its badge, so the row is as high loading as loaded; a grid gives it a second line. */
const ONE_LINE =
  "[&_[data-slot=catalog-item-name]]:line-clamp-1 [&_[data-slot=catalog-item-name]]:w-0";
/* On a phone the peek reaches the next picture: a number alone would read as the row's own count. */
const THREE_LINES =
  "grid-rows-3 [--catalog-columns:1] [--catalog-gap:1rem] [--shelf-peek:3.5rem] @min-[40rem]:[--catalog-columns:2] @min-[60rem]:[--catalog-columns:3] @min-[72rem]:[--catalog-columns:3] [&>:not(:nth-child(3n+1))>[data-slot=catalog-item-words]]:border-t-foreground/10";

/* The browser leaves an item that peeks in where it is when Tab lands on it, so the row brings it whole.
 * On the key's release, which only the keyboard sends: a press must not move the item under the finger. */
function revealTabbed(event: KeyboardEvent): void {
  if (event.key === "Tab" && event.target instanceof Element)
    event.target.scrollIntoView({ block: "nearest", inline: "nearest" });
}

/** One titled row of a catalog that scrolls sideways, its next item peeking in. */
export function Shelf(props: ShelfProps) {
  const id = createUniqueId();
  const state = children(() => props.state);
  const action = createMemo(() => props.action);
  // A caller's new action object with the same key writes nothing.
  const itemKey = createMemo(() => action()?.itemKey);
  return (
    <section
      data-slot="shelf"
      aria-labelledby={id}
      aria-busy={props.loading ? "true" : undefined}
      class={cn("@container flex min-w-0 flex-col gap-3", props.class)}
    >
      <div data-slot="shelf-head" class="flex min-h-7 items-center gap-2">
        <SectionTitle id={id}>{props.title}</SectionTitle>
        <Show when={state()}>
          <span data-slot="shelf-state" class="flex shrink-0 items-center">
            {state()}
          </span>
        </Show>
        <Show when={action()}>
          {(shown) => (
            <button
              type="button"
              data-slot="shelf-action"
              data-item-key={itemKey()}
              aria-describedby={id}
              onClick={() => shown().onPress()}
              class="text-primary-tint-foreground transition-glass focus-visible:ring-ring relative ms-auto flex shrink-0 items-center gap-0.5 rounded-sm text-sm font-semibold outline-none after:absolute after:-inset-3 focus-visible:ring-[3px] active:scale-[0.97]"
            >
              {shown().label}
              <Icon icon="lucide:chevron-right" width={16} height={16} aria-hidden="true" />
            </button>
          )}
        </Show>
      </div>
      <div
        data-slot="shelf-track"
        onKeyUp={revealTabbed}
        class={cn(
          TRACK,
          props.lines === 3 ? THREE_LINES : ONE_LINE,
          props.loading && "overflow-x-hidden",
        )}
      >
        <Show when={props.loading} fallback={props.children}>
          {props.skeleton}
        </Show>
      </div>
    </section>
  );
}
