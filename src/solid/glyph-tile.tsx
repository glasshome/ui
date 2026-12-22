import { children, createContext, createSignal, Show } from "solid-js";
import { useRequired } from "../lib/context.js";
import { type JSX } from "@solidjs/web";
import { FIELD_CHROME } from "../lib/input-classes.js";
import { SCROLL_TRACK_FADE, trackScroll } from "../lib/scroll-track.js";
import { createToggleItem, createToggleSet, type ToggleSet } from "../lib/toggle-set.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { SelectionHighlight, SelectionScope } from "./selection.js";

const GlyphContext = createContext<{ set: ToggleSet; fill: () => boolean }>();

const FILL_TILE_RADIUS = "var(--radius-xl)";

/**
 * Tiles that scroll sideways below `sm` and wrap from `sm` up. Tapping the picked tile again clears the pick, unless `required`.
 * `fill` makes one sunk track of equal tiles that share the width, the pick lit in the material's accent. `reason` greys the group and says why under it; tiles stay pickable.
 * `dimmed` greys the group and `describedBy` names a line elsewhere that says why, for several groups under one line.
 */
export function GlyphTileGroup(props: {
  value: string | null;
  onChange: (value: string | null) => void;
  "aria-label": string;
  required?: boolean;
  fill?: boolean;
  reason?: JSX.Element;
  dimmed?: boolean;
  describedBy?: string;
  class?: string;
  children: JSX.Element;
}) {
  const [root, setRoot] = createSignal<HTMLDivElement>();
  const set = createToggleSet({
    root,
    itemSelector: '[data-slot="glyph-tile"][data-key]',
    values: () => (props.value === null ? [] : [props.value]),
    setValues: (next) => props.onChange(next[0] ?? null),
    multiple: () => false,
    required: () => props.required ?? false,
  });
  const reason = children(() => props.reason);
  const reasonId = () => `${set.id()}-reason`;
  const describedBy = () =>
    [reason() ? reasonId() : undefined, props.describedBy].filter(Boolean).join(" ") || undefined;
  trackScroll(root, "[data-pressed]", () => props.value);
  const context = { set, fill: () => props.fill ?? false };
  return (
    <GlyphContext value={context}>
      <div
        ref={setRoot}
        role="group"
        id={set.id()}
        data-orientation={set.orientation()}
        data-slot="glyph-tile-group"
        data-fill={props.fill ? "" : undefined}
        data-dimmed={reason() || props.dimmed ? "" : undefined}
        aria-label={props["aria-label"]}
        aria-describedby={describedBy()}
        class={cn(
          "transition-opacity duration-(--duration-expand) data-[dimmed]:opacity-50",
          props.fill
            ? `${FIELD_CHROME} rounded-2xl p-1`
            : `flex snap-x snap-proximity [scrollbar-width:none] gap-2 overflow-x-auto overscroll-x-contain py-0.5 [&::-webkit-scrollbar]:hidden ${SCROLL_TRACK_FADE} sm:flex-wrap sm:overflow-visible`,
          props.class,
        )}
        onKeyDown={(event) => set.collection.onKeyDown(event)}
      >
        <Show when={props.fill} fallback={props.children}>
          <SelectionScope
            marker="pressed"
            radius={FILL_TILE_RADIUS}
            class="grid auto-cols-[minmax(0,1fr)] grid-flow-col gap-1"
          >
            {props.children}
          </SelectionScope>
        </Show>
      </div>
      <Show when={reason()}>
        {(line) => (
          <p
            id={reasonId()}
            data-slot="glyph-tile-reason"
            class="text-muted-foreground mt-1.5 text-xs"
          >
            {line()}
          </p>
        )}
      </Show>
    </GlyphContext>
  );
}

/** A glyph over a name: a room, a kind, a place. A `badge` icon marks it while picked. */
export function GlyphTile(props: {
  value: string;
  icon: string;
  label: string;
  /** The accessible name when the visible word is shorter than the full one. */
  name?: string;
  /** Shown in the corner only while this tile is picked. */
  badge?: string;
  class?: string;
}) {
  const group = useRequired(GlyphContext, "GlyphTile", "GlyphTileGroup");
  const item = createToggleItem(group.set, { value: () => props.value, disabled: () => false });
  const itemProps = item.props;
  return (
    <button
      ref={item.ref}
      type="button"
      {...itemProps}
      aria-label={props.name}
      data-slot="glyph-tile"
      class={cn(
        "transition-glass group/glyph-tile focus-visible:ring-ring/50 relative flex shrink-0 touch-manipulation snap-start flex-col items-center justify-center gap-1.5 px-1 text-xs font-medium duration-(--duration-expand) outline-none focus-visible:ring-[3px] active:scale-[0.97]",
        group.fill()
          ? "text-muted-foreground data-[pressed]:text-foreground h-11 w-auto gap-1 rounded-xl duration-(--duration-state)"
          : `${FIELD_CHROME} text-foreground h-17 w-22 rounded-2xl data-[pressed]:[--glass-base:color-mix(in_oklab,var(--primary)_16%,var(--input))] data-[pressed]:[--glass-edge:var(--primary)]`,
        props.class,
      )}
    >
      <Show
        when={group.fill()}
        fallback={
          <span
            aria-hidden="true"
            data-slot="glyph-tile-ring"
            class="ring-primary transition-glass pointer-events-none absolute inset-0 rounded-[inherit] ring-inset group-data-[pressed]/glyph-tile:ring-2"
          />
        }
      >
        <SelectionHighlight active={item.pressed()} />
      </Show>
      <Icon
        icon={props.icon}
        width={group.fill() ? 20 : 22}
        height={group.fill() ? 20 : 22}
        class="shrink-0"
      />
      <span data-slot="glyph-tile-label" class="max-w-full truncate">
        {props.label}
      </span>
      <Show when={props.badge}>
        {(badge) => (
          <span
            data-slot="glyph-tile-badge"
            class="bg-primary text-primary-foreground absolute top-1 right-1 z-10 hidden size-[18px] items-center justify-center rounded-full group-data-[pressed]/glyph-tile:flex"
          >
            <Icon icon={badge()} width={12} height={12} />
          </span>
        )}
      </Show>
    </button>
  );
}
