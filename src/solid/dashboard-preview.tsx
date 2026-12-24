import { children, createEffect, For, Show, untrack } from "solid-js";
import { type JSX } from "@solidjs/web";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { cssUrl } from "../lib/css-url.js";
import { FIELD_CHROME } from "../lib/input-classes.js";
import { cn } from "../lib/utils.js";
import { type BlurMode, type Material, resolveMaterial } from "../tokens/material.js";
import {
  type DashboardPreviewDock,
  type DockEdge,
  dockBand,
  PreviewDock,
} from "./dashboard-preview-dock.js";
import { Icon } from "./icon.js";

export type { DashboardPreviewDock } from "./dashboard-preview-dock.js";

/** Dash's lattice: the grid a widget render is shot on. */
const CELL = { w: 90, h: 70, gap: 16 } as const;

export interface DashboardPreviewTile {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** A render shot at exactly this w x h; never a render of another size. */
  src?: string;
  /** Smaller copies of `src` as a srcset; the tile's share of `boardWidth` picks one. */
  srcset?: string;
  icon: string;
  label: string;
  description?: string;
}

const span = (n: number, cell: number) => n * cell + (n - 1) * CELL.gap;

/** Width over height of a preview of this many columns and rows, for what stands beside one. */
export const dashboardPreviewRatio = (columns: number, rows: number) =>
  span(columns, CELL.w) / span(rows, CELL.h);

/** A box's motion, the shape of the grid's own tile motion. */
export interface PreviewMotion {
  transform: string;
  duration: number;
  easing: string;
}

export interface DashboardPreviewPlay {
  appear: PreviewMotion;
  leave: PreviewMotion;
  marker: "glass" | "outline";
  /** A new value plays the motions once. */
  token: number;
}

const STAGGER_MS = 40;
const MARKER_MS = 1600;
const SMALLEST_BOARD = 0.4;
const CHIP_MOTION =
  "animate-[dashboard-preview-chip_1.3s_var(--ease-emphasis)_both] motion-reduce:animate-none in-[.reduce-motion]:animate-none";
const MARKER_LOOK = {
  glass: "bg-primary/35 ring-2 ring-primary ring-inset",
  outline: "border-2 border-dashed border-primary",
} as const;
const FRAME = 24;

const quiet = (el: Element) =>
  matchMedia("(prefers-reduced-motion: reduce)").matches || el.closest(".reduce-motion") !== null;

function playOnce(
  boxes: HTMLElement[],
  marker: HTMLElement | undefined,
  play: DashboardPreviewPlay,
) {
  const { leave, appear } = play;
  const total = leave.duration + appear.duration;
  const turn = total > 0 ? leave.duration / total : 0;
  const running =
    total > 0
      ? boxes.map((box, i) =>
          box.animate(
            [
              { offset: 0, transform: "none", easing: leave.easing },
              { offset: turn, transform: leave.transform },
              { offset: turn, transform: appear.transform, easing: appear.easing },
              { offset: 1, transform: "none" },
            ],
            { duration: total, delay: i * STAGGER_MS },
          ),
        )
      : [];
  const after = total > 0 ? (boxes.length - 1) * STAGGER_MS + total : 0;
  const mark = marker?.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
    { duration: MARKER_MS, delay: after },
  );
  return mark ? [...running, mark] : running;
}

/** A dashboard drawn from widget renders at their true grid positions, scaled to its box. */
export function DashboardPreview(props: {
  columns: number;
  tiles: DashboardPreviewTile[];
  /** Rows shown at most; the rest is cut at the bottom edge. */
  maxRows?: number;
  /** Rows drawn exactly, so the board keeps one shape whatever it holds; boxes past it are cut. */
  rows?: number;
  /** The widest the board draws, as a CSS length; tiles with a srcset ask for their share of it. */
  boardWidth?: string;
  /** Sit the dashboard in a recessed well, the ground it would stand on. */
  stage?: boolean;
  /** An image URL drawn as the wallpaper behind the boxes. */
  wallpaper?: string;
  /** Drawn behind the boxes in place of a wallpaper image, framing them the same way. */
  backdrop?: JSX.Element;
  material?: Material;
  blurMode?: BlurMode;
  mode?: "day" | "night";
  dock?: DashboardPreviewDock;
  /** The dock's accessible name when it takes touches. */
  dockLabel?: string;
  onDockEdge?: (edge: DockEdge) => void;
  onDockStyle?: () => void;
  /** No animation at all: a thumbnail. */
  still?: boolean;
  /** A short word announced in a polite live region and faded in over the copy. */
  chip?: string;
  /** Top inline-end corner, over the boxes. */
  sun?: JSX.Element;
  play?: DashboardPreviewPlay;
  class?: string;
  style?: JSX.CSSProperties;
}) {
  let boardEl: HTMLDivElement | undefined;
  let marker: HTMLDivElement | undefined;
  const sun = children(() => props.sun);
  const backdrop = children(() => props.backdrop);
  const walled = () => props.wallpaper !== undefined || backdrop() !== undefined;
  const rows = () => {
    if (props.rows) return props.rows;
    const used = Math.max(1, ...props.tiles.map((t) => t.y + t.h));
    return props.maxRows ? Math.min(used, props.maxRows) : used;
  };
  const width = () => span(props.columns, CELL.w);
  const height = () => span(rows(), CELL.h);
  const pct = (value: number, of: number) => `${(value / of) * 100}%`;
  const unit = () => `calc(100cqw / ${width()})`;
  const framed = () => props.dock !== undefined || walled();
  const fit = () => {
    const margin = walled() ? FRAME : 0;
    const band = props.dock ? Math.max(margin, dockBand(props.dock)) : margin;
    const side = (edge: DockEdge) => (props.dock?.edge === edge ? band : margin);
    const roomW = width() - side("left") - side("right");
    const roomH = height() - margin - side("bottom");
    const scale = Math.max(SMALLEST_BOARD, Math.min(roomW / width(), roomH / height()));
    const x = side("left") + (roomW - width() * scale) / 2;
    const y = margin + (roomH - height() * scale) / 2;
    return `translate(${pct(x, width())}, ${pct(y, height())}) scale(${scale})`;
  };
  const lastTile = () => props.tiles.at(-1);
  const place = (tile: DashboardPreviewTile) => ({
    left: pct(tile.x * (CELL.w + CELL.gap), width()),
    top: pct(tile.y * (CELL.h + CELL.gap), height()),
    width: pct(span(tile.w, CELL.w), width()),
    height: pct(span(tile.h, CELL.h), height()),
  });

  createEffect(
    () => props.play?.token,
    (token, prev) => {
      const play = untrack(() => props.play);
      if (token === undefined || prev === undefined || token === prev || !play || !boardEl) return;
      if (untrack(() => props.still) || quiet(boardEl)) return;
      const boxes = [
        ...boardEl.querySelectorAll<HTMLElement>('[data-slot="dashboard-preview-tile"]'),
      ];
      const running = playOnce(boxes, marker, play);
      return () => {
        for (const animation of running) animation.cancel();
      };
    },
  );

  const board = () => (
    <div
      data-slot="dashboard-preview"
      class={cn(
        "@container relative w-full overflow-hidden",
        props.mode === "night" && "dark",
        props.wallpaper && "bg-cover bg-center",
        props.class,
      )}
      style={{
        "aspect-ratio": `${width()} / ${height()}`,
        ...(props.material
          ? resolveMaterial(
              props.material,
              props.blurMode ?? "dynamic",
              props.mode === "night" ? "dark" : "light",
            )
          : undefined),
        "background-image": props.wallpaper ? cssUrl(props.wallpaper) : undefined,
        ...props.style,
      }}
    >
      <Show when={backdrop()}>
        <div data-slot="dashboard-preview-backdrop" class="absolute inset-0 [&>*]:size-full">
          {backdrop()}
        </div>
      </Show>
      <div
        ref={boardEl}
        class={cn(
          "absolute inset-0",
          framed() &&
            !props.still &&
            "transition-transform duration-(--duration-morph) ease-(--ease-morph)",
        )}
        style={
          {
            "--dp-unit": unit(),
            transform: framed() ? fit() : undefined,
            "transform-origin": framed() ? "0 0" : undefined,
          } as JSX.CSSProperties
        }
      >
        {[
          <For each={props.tiles}>
            {(tile) => (
              <div data-slot="dashboard-preview-tile" class="absolute" style={place(tile)}>
                <Show when={tile.src} fallback={<IconTile tile={tile} />}>
                  {(src) => (
                    <img
                      src={src()}
                      srcset={tile.srcset}
                      sizes={
                        tile.srcset
                          ? // ui-text-ok: a CSS length for sizes
                            `calc(${props.boardWidth ?? "100vw"} * ${(span(tile.w, CELL.w) / width()).toFixed(4)})`
                          : undefined
                      }
                      alt={tile.label}
                      loading="lazy"
                      decoding="async"
                      class="block h-full w-full"
                    />
                  )}
                </Show>
              </div>
            )}
          </For>,
          <Show when={props.play && lastTile()}>
            {(tile) => (
              <div
                ref={marker}
                data-slot="dashboard-preview-marker"
                data-marker={props.play?.marker}
                aria-hidden="true"
                class={cn(
                  "pointer-events-none absolute opacity-0",
                  MARKER_LOOK[props.play?.marker ?? "glass"],
                )}
                style={{ ...place(tile()), "border-radius": `calc(var(--dp-unit) * 20)` }}
              />
            )}
          </Show>,
        ]}
      </div>
      {[
        <Show when={props.dock}>
          {(dock) => (
            <PreviewDock
              dock={dock()}
              unit={unit()}
              latticeWidth={width()}
              still={props.still}
              label={props.dockLabel}
              onEdge={props.onDockEdge}
              onStyle={props.onDockStyle}
            />
          )}
        </Show>,
        <Show when={props.chip !== undefined}>
          <div
            role="status"
            data-slot="dashboard-preview-chip-region"
            class="pointer-events-none absolute inset-x-0 top-2.5 flex justify-center"
          >
            <Show when={props.chip} keyed>
              {(text) => (
                <span
                  data-slot="dashboard-preview-chip"
                  class={cn(
                    "dark bg-popover/85 text-popover-foreground rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap shadow-md",
                    !props.still && CHIP_MOTION,
                  )}
                >
                  {text}
                </span>
              )}
            </Show>
          </div>
        </Show>,
        <Show when={sun()}>
          <div data-slot="dashboard-preview-sun" class="absolute end-2 top-2">
            {sun()}
          </div>
        </Show>,
      ]}
    </div>
  );
  return (
    <Show when={props.stage} fallback={board()}>
      <div
        data-slot="dashboard-preview-stage"
        class={cn(FIELD_CHROME, "flex justify-center rounded-xl p-3")}
      >
        {board()}
      </div>
    </Show>
  );
}

const u = (n: number) => `calc(var(--dp-unit) * ${n})`;

/** The share of a small icon tile's shorter side its glyph fills. */
const GLYPH_SHARE = 0.42;

/** Below this board width a name would be a smudge, so the glyph takes the tile instead. */
const NAMED_FROM = "@max-[520px]:hidden";

function IconTile(props: { tile: DashboardPreviewTile }) {
  const roomy = () => props.tile.w >= 2 && props.tile.h >= 2;
  const fitted = () =>
    Math.min(span(props.tile.w, CELL.w), span(props.tile.h, CELL.h)) * GLYPH_SHARE;
  return (
    <div
      data-slot="dashboard-preview-icon-tile"
      class={cn(
        SECTION_ROW_SURFACE,
        "[--_ink-corner:8px]",
        "text-muted-foreground flex h-full w-full items-center overflow-hidden",
        roomy() ? "flex-col justify-center text-center" : "justify-center",
      )}
      style={{
        "border-radius": u(20),
        gap: u(roomy() ? 8 : 10),
        padding: u(12),
        "--dp-glyph": u(roomy() ? 32 : 22),
        "--dp-glyph-fit": u(fitted()),
      }}
    >
      <Icon
        icon={props.tile.icon}
        width="1em"
        height="1em"
        class="text-foreground/80 shrink-0 text-[length:var(--dp-glyph)] @max-[520px]:text-[length:var(--dp-glyph-fit)]"
      />
      <div
        data-slot="dashboard-preview-icon-tile-label"
        class={cn("flex min-w-0 flex-col", NAMED_FROM)}
        style={{ gap: u(4) }}
      >
        <span class="text-foreground/90 truncate font-medium" style={{ "font-size": u(13) }}>
          {props.tile.label}
        </span>
        <Show when={roomy() && props.tile.description}>
          <span class="line-clamp-2" style={{ "font-size": u(11), "line-height": 1.3 }}>
            {props.tile.description}
          </span>
        </Show>
      </div>
    </div>
  );
}
