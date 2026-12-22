import { Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { PRESS_DIP } from "../lib/motion-classes.js";
import { SECTION_INNER_RADIUS, SECTION_PADDING } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type IconTileProps = {
  icon: string;
  label: string;
  /** A small sign at the end of the row: a play button for a guide, a star for Pro. */
  mark?: "play" | "pro";
  /** A small plate after the word, such as a tier badge. */
  plate?: JSX.Element;
  /** Draws the tile as chosen, in the material's accent. */
  on?: boolean;
  onPress?: () => void;
  class?: string;
};

const MARK_ICON = { play: "lucide:play", pro: "lucide:star" } as const;

const TILE =
  "transition-none flex min-h-11 w-full min-w-0 items-center gap-2.5 text-start text-sm font-medium";

const ON =
  "[--glass-base:color-mix(in_oklab,var(--material-accent)_18%,var(--card))] [--glass-edge:var(--material-accent)] [&>[data-slot=icon]]:text-(--material-accent)";

/** One item with an icon and a word, on the item surface. With `onPress` the whole tile is one button named by its label. */
export function IconTile(props: IconTileProps) {
  const body = () => (
    <>
      <Icon icon={props.icon} width={20} height={20} class="shrink-0" aria-hidden="true" />
      <span
        data-slot="icon-tile-label"
        class="min-w-0 flex-1 leading-tight [overflow-wrap:anywhere] hyphens-auto"
      >
        {props.label}
      </span>
      {/* The space keeps the words apart in the name. */}
      {"plate" in props ? <> {props.plate}</> : null}
      <Show when={props.mark}>
        {(mark) => (
          <span
            data-slot="icon-tile-mark"
            data-mark={mark()}
            aria-hidden="true"
            class="text-muted-foreground shrink-0"
          >
            <Icon icon={MARK_ICON[mark()]} width={14} height={14} />
          </span>
        )}
      </Show>
    </>
  );
  const paint = () =>
    cn(
      SECTION_ROW_SURFACE,
      SECTION_INNER_RADIUS,
      SECTION_PADDING,
      TILE,
      props.on && ON,
      props.class,
    );
  return (
    <Show
      when={props.onPress}
      fallback={
        <div data-slot="icon-tile" class={paint()}>
          {body()}
        </div>
      }
    >
      <button
        type="button"
        data-slot="icon-tile"
        aria-pressed={props.on === undefined ? undefined : props.on ? "true" : "false"}
        onClick={() => props.onPress?.()}
        class={cn(
          paint(),
          PRESS_DIP,
          "focus-visible:ring-ring/50 cursor-pointer touch-manipulation outline-none focus-visible:ring-[3px]",
        )}
      >
        {body()}
      </button>
    </Show>
  );
}
