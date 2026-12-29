import { type ComponentProps } from "@solidjs/web";
import { createMemo, createSignal, For, omit, Show } from "solid-js";
import { SCROLL_ROW, SCROLL_TRACK_FADE, trackClip } from "../lib/scroll-track.js";
import { cn } from "../lib/utils.js";

export type InfoStripProps = Omit<ComponentProps<"div">, "children" | "aria-label"> & {
  /** Names the strip while it is too long for its box: it is a stop for the keyboard then. */
  "aria-label": string;
  /** Facts in a few words each; one with an empty value is left out. */
  items: { label: string; value: string }[];
};

/* `--shelf-bleed` is the page's own side padding: a row too long for the page runs out to its edge. */
const STRIP = `mx-[calc(-1*var(--shelf-bleed,0px))] flex justify-between gap-x-5 px-(--shelf-bleed,0px) scroll-px-(--shelf-bleed,0px) ${SCROLL_ROW} ${SCROLL_TRACK_FADE} rounded-md ring-ring outline-none ring-inset focus-visible:ring-[3px] @min-[40rem]:flex-wrap @min-[40rem]:justify-start @min-[40rem]:gap-x-14 @min-[40rem]:gap-y-4 @min-[40rem]:overflow-visible`;

/** A few facts side by side, a small label over each value; space alone sets them apart. */
export function InfoStrip(props: InfoStripProps) {
  const rest = omit(props, "items", "class", "aria-label");
  const filled = createMemo(() => props.items.filter((item) => item.value.trim() !== ""));
  const [strip, setStrip] = createSignal<HTMLDivElement>();
  const [scrolls, setScrolls] = createSignal(false);
  trackClip(strip, filled, setScrolls);
  return (
    <Show when={filled().length > 0}>
      <div class="@container w-full">
        <div
          ref={setStrip}
          data-slot="info-strip"
          role={scrolls() ? "group" : undefined}
          aria-label={scrolls() ? props["aria-label"] : undefined}
          tabindex={scrolls() ? 0 : undefined}
          class={cn(STRIP, props.class)}
          {...rest}
        >
          <For each={filled()} keyed={(item) => item.label}>
            {(item) => (
              <div data-slot="info-strip-item" class="max-w-60 shrink-0 snap-start">
                <div role="term" class="text-muted-foreground truncate text-xs">
                  {item().label}
                </div>
                <div
                  role="definition"
                  class="text-foreground truncate text-base font-semibold tabular-nums"
                >
                  {item().value}
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </Show>
  );
}
