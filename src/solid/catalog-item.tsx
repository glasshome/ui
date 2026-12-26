import { type JSX } from "@solidjs/web";
import { children, createUniqueId, Show } from "solid-js";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { HERO_BOX, hueTone } from "../lib/catalog-classes.js";
import { createPictureState } from "../lib/picture-state.js";
import { SECTION_INNER_RADIUS } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { MakerWords } from "./maker-words.js";
import { Skeleton } from "./skeleton.js";

type Shape = "item" | "rank";

export type CatalogItemProps = {
  name: string;
  /** Stands in where there is no picture, or it fails to load. */
  icon: string;
  /** Who made it, with its mark: one quiet line under the name. Plain words are cut short, the mark never. */
  by?: JSX.Element;
  /** Beside the name, such as a `TierBadge`. */
  badge?: JSX.Element;
  /** 0 to 359, the hue the picture stands on. */
  hue?: number;
  /** Drawn whole. An `<img>` that fails gives way to the icon. */
  picture?: JSX.Element;
  /** The picture covers its box to the edges: a wallpaper, a whole dashboard. */
  fill?: boolean;
  onOpen: () => void;
  /** Written as `data-item-key`, so a page can find the item again. */
  itemKey?: string;
  /** Its place in a list, drawn by `shape="rank"`. */
  rank?: number;
  /** A picture over its name, or a row with a small picture. */
  shape?: Shape;
  class?: string;
};

const ITEM = "group/catalog-item relative w-full min-w-0";
/* The button lies over the item, so its maker and badge stay words of their own beside it. */
const COVER = "peer/catalog-item absolute inset-0 z-10 cursor-pointer rounded-sm outline-none";
const SHAPE: Record<Shape, string> = {
  item: "flex flex-col gap-2",
  rank: "flex min-h-18 items-center gap-3",
};

const PICTURE = `${SECTION_ROW_SURFACE} relative flex shrink-0 items-center justify-center`;
const PICTURE_SHAPE: Record<Shape, string> = {
  item: "aspect-[3/2] w-full rounded-sm",
  rank: `size-14 [--_ink-corner:12px] ${SECTION_INNER_RADIUS}`,
};
const PICTURE_PRESS =
  "transition-glass duration-(--duration-expand) group-active/catalog-item:scale-[0.97] group-active/catalog-item:duration-(--duration-micro) peer-focus-visible/catalog-item:outline-[3px] peer-focus-visible/catalog-item:-outline-offset-3 peer-focus-visible/catalog-item:outline-ring peer-focus-visible/catalog-item:outline-solid";
/* The hue is mixed into the fill itself, so a material that takes no tint still shows it. */
const HUE =
  "[--glass-base:color-mix(in_oklab,var(--catalog-tone)_var(--catalog-mix),color-mix(in_srgb,var(--card)_var(--material-clarity),transparent))] [--catalog-mix:24%]";

const DRAWING = "absolute data-[failed]:invisible [&>*]:size-full";
const WHOLE =
  "transition-glass duration-(--duration-expand) group-hover/catalog-item:scale-[1.04] [&_img]:size-full [&_img]:object-contain";
const COVERS =
  "inset-0 overflow-hidden rounded-[inherit] [&>*]:transition-glass [&>*]:duration-(--duration-expand) group-hover/catalog-item:[&>*]:scale-[1.04]";
const DRAWING_SHAPE: Record<Shape, string> = {
  item: "inset-x-[9%] inset-y-[9%] drop-shadow-[0_8px_12px_rgb(0_0_0/0.3)]",
  rank: "inset-1.5 drop-shadow-[0_3px_5px_rgb(0_0_0/0.3)]",
};

const WORDS = "min-w-0 content-start gap-y-0.5 px-0.5";
const WORDS_SHAPE: Record<Shape, string> = {
  item: "flex flex-wrap gap-x-2",
  rank: "grid min-h-18 flex-1 grid-cols-[minmax(0,1fr)_auto] content-center border-y border-transparent",
};
const NAME = "text-foreground line-clamp-2 text-sm font-semibold break-words";
/* As wide as its longest word at the least, so a badge that would break it goes under the name. */
const NAME_SHAPE: Record<Shape, string> = { item: "w-min max-w-full grow", rank: "" };
const BY_SHAPE: Record<Shape, string> = {
  item: "basis-full",
  rank: "col-start-1 col-end-3 @min-[40rem]:col-end-2",
};
const BADGE_SHAPE: Record<Shape, string> = {
  item: "",
  rank: "col-start-2 row-start-1 ms-2 @min-[40rem]:row-span-2 @min-[40rem]:self-center",
};
const BY =
  "text-muted-foreground flex min-h-[1rem] min-w-0 items-center gap-1 text-xs [&>:not(:first-child)]:shrink-0";

/** One widget in a list: its picture, its name, who made it. The whole item is one button. */
export function CatalogItem(props: CatalogItemProps) {
  const id = createUniqueId();
  const picture = children(() => props.picture);
  const by = children(() => props.by);
  const badge = children(() => props.badge);
  const { failed, watch } = createPictureState();
  const shape = () => props.shape ?? "item";
  const ranked = () => shape() === "rank" && props.rank !== undefined;
  const described = () =>
    [ranked() && `${id}-rank`, badge() && `${id}-badge`, by() && `${id}-by`]
      .filter(Boolean)
      .join(" ") || undefined;
  const empty = () => failed() || !picture();
  return (
    <div
      data-slot="catalog-item"
      data-shape={shape()}
      class={cn(ITEM, SHAPE[shape()], props.class)}
    >
      <button
        type="button"
        data-slot="catalog-item-button"
        data-item-key={props.itemKey}
        aria-label={props.name}
        aria-describedby={described()}
        class={COVER}
        onClick={() => props.onOpen()}
      />
      <Show when={ranked()}>
        <span
          id={`${id}-rank`}
          data-slot="catalog-item-rank"
          class="text-muted-foreground w-4 shrink-0 text-center text-sm font-semibold tabular-nums"
        >
          {props.rank}
        </span>
      </Show>
      <span
        ref={watch}
        data-slot="catalog-item-picture"
        aria-hidden="true"
        class={cn(PICTURE, PICTURE_SHAPE[shape()], PICTURE_PRESS, HUE)}
        style={{ "--catalog-tone": hueTone(props.hue) }}
      >
        <Show when={picture()}>
          <span
            data-slot="catalog-item-drawing"
            data-failed={failed() ? "" : undefined}
            data-fill={props.fill ? "" : undefined}
            class={cn(DRAWING, props.fill ? COVERS : [WHOLE, DRAWING_SHAPE[shape()]])}
          >
            {picture()}
          </span>
        </Show>
        <Show when={empty()}>
          <Icon
            icon={props.icon}
            data-slot="catalog-item-icon"
            class="absolute top-1/2 left-1/2 size-[44%] max-h-14 max-w-14 -translate-1/2 text-[color-mix(in_oklab,var(--catalog-tone)_45%,var(--foreground))]"
          />
        </Show>
      </span>
      <span data-slot="catalog-item-words" class={cn(WORDS, WORDS_SHAPE[shape()])}>
        <span
          data-slot="catalog-item-name"
          aria-hidden="true"
          class={cn(NAME, NAME_SHAPE[shape()])}
        >
          {props.name}
        </span>
        <Show when={badge()}>
          <span
            id={`${id}-badge`}
            data-slot="catalog-item-badge"
            class={cn("flex h-[1.25rem] items-center", BADGE_SHAPE[shape()])}
          >
            {badge()}
          </span>
        </Show>
        <Show when={by()}>
          <span id={`${id}-by`} data-slot="catalog-item-by" class={cn(BY, BY_SHAPE[shape()])}>
            <MakerWords slot="catalog-item-by-words" parts={by.toArray()} />
          </span>
        </Show>
      </span>
    </div>
  );
}

/* The words' own colour, faint: `bg-muted` is lost on a light wallpaper. */
const BONE = "bg-foreground/10";
const BAR = `h-3 self-center ${BONE}`;

/** The place of an item that is on its way, as high as the item with its name on one line. */
export function CatalogItemSkeleton(props: {
  shape?: Shape | "hero";
  /** `false` where the items name no maker. */
  by?: boolean;
  /** `false` where the ranked rows have no number. */
  rank?: boolean;
  class?: string;
}) {
  return (
    <Show
      when={props.shape !== "hero"}
      fallback={
        <span
          data-slot="catalog-item-skeleton"
          data-shape="hero"
          aria-hidden="true"
          class={cn(HERO_BOX, props.class)}
        >
          <Skeleton class={cn("absolute inset-0 rounded-[inherit]", BONE)} />
          <span class="absolute inset-x-4 bottom-4 flex flex-col gap-2">
            <Skeleton class={cn("h-4 w-[48%]", BONE)} />
            <Skeleton class={cn("h-3 w-[72%]", BONE)} />
          </span>
        </span>
      }
    >
      <ItemSkeleton
        shape={props.shape === "rank" ? "rank" : "item"}
        by={props.by}
        rank={props.rank}
        class={props.class}
      />
    </Show>
  );
}

function ItemSkeleton(props: { shape: Shape; by?: boolean; rank?: boolean; class?: string }) {
  return (
    <span
      data-slot="catalog-item-skeleton"
      data-shape={props.shape}
      aria-hidden="true"
      class={cn("w-full min-w-0", SHAPE[props.shape], props.class)}
    >
      <Show when={props.shape === "rank" && props.rank !== false}>
        <span class="w-4 shrink-0" />
      </Show>
      <Skeleton class={cn("shrink-0", BONE, PICTURE_SHAPE[props.shape])} />
      <span data-slot="catalog-item-words" class={cn(WORDS, WORDS_SHAPE[props.shape])}>
        <span class="flex h-[1.25rem] basis-full">
          <Skeleton class={cn(BAR, "w-[64%]")} />
        </span>
        <span class={props.by === false ? "hidden" : "col-start-1 flex h-[1rem] basis-full"}>
          <Skeleton class={cn(BAR, "w-[42%]")} />
        </span>
      </span>
    </span>
  );
}
