import { Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

type IconTileProps = {
  icon: string;
  label: string;
  /** A small sign in the top right corner: a play button for a guide, a star for Pro. */
  mark?: "play" | "pro";
  /** A small plate on the word's line, such as a tier badge. */
  plate?: JSX.Element;
  /** Draws the tile as chosen. */
  on?: boolean;
  onPress?: () => void;
  class?: string;
};

const MARK_ICON = { play: "lucide:play", pro: "lucide:star" } as const;

const TILE =
  "relative flex flex-col items-center gap-[7px] rounded-2xl px-1 pt-3 pb-2.5 text-[12.5px] font-semibold";

/** A small picture-and-word choice. With `onPress` the whole tile is one button named by its label. */
export function IconTile(props: IconTileProps) {
  const body = () => (
    <>
      <Icon icon={props.icon} width={26} height={26} aria-hidden="true" />
      {"plate" in props ? (
        <span class="inline-flex items-center gap-1">
          {/* The space keeps the words apart in the name where no flex layout splits them. */}
          <span data-slot="icon-tile-label">{props.label}</span> {props.plate}
        </span>
      ) : (
        <span data-slot="icon-tile-label">{props.label}</span>
      )}
      <Show when={props.mark}>
        {(mark) => (
          <span
            data-slot="icon-tile-mark"
            data-mark={mark()}
            aria-hidden="true"
            class="text-muted-foreground absolute top-2 right-2"
          >
            <Icon icon={MARK_ICON[mark()]} width={14} height={14} />
          </span>
        )}
      </Show>
    </>
  );
  const paint = () =>
    cn(
      TILE,
      props.on
        ? "text-foreground bg-[color-mix(in_oklab,var(--material-accent)_18%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--material-accent)_60%,transparent)] [&_svg:first-child]:text-(--material-accent)"
        : "text-muted-foreground bg-[color-mix(in_oklab,var(--foreground)_6%,transparent)]",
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
          "focus-visible:ring-ring/50 touch-manipulation outline-none focus-visible:ring-[3px] active:scale-[0.97]",
        )}
      >
        {body()}
      </button>
    </Show>
  );
}
