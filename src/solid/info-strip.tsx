import { type ComponentProps } from "@solidjs/web";
import { For, omit, Show } from "solid-js";
import { SCROLL_ROW } from "../lib/scroll-track.js";
import { cn } from "../lib/utils.js";

export type InfoStripProps = Omit<ComponentProps<"div">, "children"> & {
  /** Facts in a few words each; one with an empty value is left out. */
  items: { label: string; value: string }[];
};

/* `--shelf-bleed` is the page's own side padding: a row too long for the page runs out to its edge. */
const STRIP = `mx-[calc(-1*var(--shelf-bleed,0px))] flex justify-between gap-x-5 px-(--shelf-bleed,0px) scroll-px-(--shelf-bleed,0px) ${SCROLL_ROW} @min-[40rem]:flex-wrap @min-[40rem]:justify-start @min-[40rem]:gap-x-14 @min-[40rem]:gap-y-4 @min-[40rem]:overflow-visible`;

/** A few facts side by side, a small label over each value; space alone sets them apart. */
export function InfoStrip(props: InfoStripProps) {
  const rest = omit(props, "items", "class");
  const filled = () => props.items.filter((item) => item.value.trim() !== "");
  return (
    <Show when={filled().length > 0}>
      <div class="@container w-full">
        <div data-slot="info-strip" class={cn(STRIP, props.class)} {...rest}>
          <For each={filled()}>
            {(item) => (
              <div data-slot="info-strip-item" class="max-w-60 shrink-0 snap-start">
                <div role="term" class="text-muted-foreground truncate text-xs">
                  {item.label}
                </div>
                <div
                  role="definition"
                  class="text-foreground truncate text-base font-semibold tabular-nums"
                >
                  {item.value}
                </div>
              </div>
            )}
          </For>
        </div>
      </div>
    </Show>
  );
}
