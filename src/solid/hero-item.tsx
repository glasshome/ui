import { type JSX } from "@solidjs/web";
import { children, createUniqueId, Show } from "solid-js";
import { HERO_BOX, hueTone } from "../lib/catalog-classes.js";
import { PRESS_DIP } from "../lib/motion-classes.js";
import { createPictureState } from "../lib/picture-state.js";
import { cn } from "../lib/utils.js";
import type { CatalogItemProps } from "./catalog-item.js";
import { Icon } from "./icon.js";
import { MakerWords } from "./maker-words.js";

export type HeroItemProps = Omit<CatalogItemProps, "rank" | "shape"> & {
  /** One short sentence: what it does. */
  line?: string;
  /** Covers the whole item; without one the hue does. It stands bare where there is no picture. */
  wallpaper?: JSX.Element;
};

const HERO =
  "group/hero-item text-white transition-glass duration-(--duration-expand) bg-[color-mix(in_oklab,var(--catalog-tone)_55%,oklch(0.24_0.02_250))]";
const WALL = "absolute inset-0 -z-10 [&_img]:size-full [&_img]:object-cover [&>*]:size-full";
const DRAWING =
  "size-full drop-shadow-[0_18px_26px_rgb(0_0_0/0.45)] transition-glass duration-(--duration-expand) group-hover/hero-item:scale-[1.03] data-[failed]:invisible [&_img]:size-full [&_img]:object-contain [&>*]:size-full";
/* The words take what they need and the picture ends above them. */
const STAGE = "absolute inset-0 grid grid-cols-1 grid-rows-[8fr_minmax(0,54fr)_38fr]";
/* Dark enough by the top of the words, one line or more, to carry them over a white wallpaper. */
const SHADE =
  "before:absolute before:inset-x-0 before:-top-10 before:bottom-0 before:-z-10 before:bg-[linear-gradient(to_bottom,transparent,rgb(8_10_16/0.04)_calc(var(--spacing)*2),rgb(8_10_16/0.14)_calc(var(--spacing)*4),rgb(8_10_16/0.3)_calc(var(--spacing)*6),rgb(8_10_16/0.46)_calc(var(--spacing)*8),rgb(8_10_16/0.56)_calc(var(--spacing)*10),rgb(8_10_16/0.62)_calc(var(--spacing)*12),rgb(8_10_16/0.78))]";
const FOOT = `relative row-start-3 flex items-center gap-3 self-end px-4 pt-2 pb-4 ${SHADE}`;
/* A white ring with a dark line inside it, so one of the two shows on any wallpaper. */
const COVER =
  "absolute inset-0 cursor-pointer rounded-[inherit] ring-1 ring-white/20 outline-none ring-inset focus-visible:ring-[5px] focus-visible:ring-black/60 focus-visible:outline-[3px] focus-visible:-outline-offset-3 focus-visible:outline-white focus-visible:outline-solid";

/** One featured widget, large: its picture on a wallpaper, its name and what it does along the foot. The whole item is one button. */
export function HeroItem(props: HeroItemProps) {
  const id = createUniqueId();
  const wallpaper = children(() => props.wallpaper);
  const picture = children(() => props.picture);
  const by = children(() => props.by);
  const badge = children(() => props.badge);
  const { failed, watch } = createPictureState();
  const described = () =>
    [props.line && `${id}-line`, badge() && `${id}-badge`, by() && `${id}-by`]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div
      data-slot="hero-item"
      data-shape="hero"
      class={cn(HERO_BOX, HERO, PRESS_DIP, props.class)}
      style={{ "--catalog-tone": hueTone(props.hue) }}
    >
      <Show when={wallpaper()}>
        <span data-slot="hero-item-wallpaper" aria-hidden="true" class={WALL}>
          {wallpaper()}
        </span>
      </Show>
      <span class={STAGE}>
        <span
          ref={watch}
          data-slot="hero-item-picture"
          aria-hidden="true"
          class="row-start-2 mx-[11%] flex min-h-0 items-center justify-center"
        >
          <Show when={picture()}>
            <span
              data-slot="hero-item-drawing"
              data-failed={failed() ? "" : undefined}
              class={DRAWING}
            >
              {picture()}
            </span>
          </Show>
        </span>
        <span data-slot="hero-item-foot" class={FOOT}>
          <span
            data-slot="hero-item-well"
            aria-hidden="true"
            class="grid size-10 shrink-0 place-items-center rounded-[max(0px,calc(var(--radius)-var(--spacing)*3))] bg-white/18 ring-1 ring-white/22 ring-inset"
          >
            <Icon icon={props.icon} width={22} height={22} />
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span
              data-slot="hero-item-name"
              aria-hidden="true"
              class="line-clamp-2 text-lg leading-6 font-semibold tracking-tight break-words"
            >
              {props.name}
            </span>
            <Show when={props.line}>
              <span
                id={`${id}-line`}
                data-slot="hero-item-line"
                class="truncate text-sm leading-5 text-white/80"
              >
                {props.line}
              </span>
            </Show>
            <Show when={by()}>
              <span
                id={`${id}-by`}
                data-slot="hero-item-by"
                class="flex items-center gap-1 text-xs text-white/80 [&>:not(:first-child)]:shrink-0"
              >
                <MakerWords slot="hero-item-by-words" parts={by.toArray()} />
              </span>
            </Show>
          </span>
          <Show when={badge()}>
            <span id={`${id}-badge`} data-slot="hero-item-badge" class="flex shrink-0 items-center">
              {badge()}
            </span>
          </Show>
        </span>
      </span>
      <button
        type="button"
        data-slot="hero-item-button"
        data-item-key={props.itemKey}
        aria-label={props.name}
        aria-describedby={described()}
        class={COVER}
        onClick={() => props.onOpen()}
      />
    </div>
  );
}
