import { For, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { FIELD_CHROME } from "../lib/input-classes.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";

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

/** A dashboard drawn from widget renders at their true grid positions, scaled to its box. */
export function DashboardPreview(props: {
  columns: number;
  tiles: DashboardPreviewTile[];
  /** Rows shown at most; the rest is cut at the bottom edge. */
  maxRows?: number;
  /** The widest the board draws, as a CSS length; tiles with a srcset ask for their share of it. */
  boardWidth?: string;
  /** Sit the dashboard in a recessed well, the ground it would stand on. */
  stage?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}) {
  const rows = () => {
    const used = Math.max(1, ...props.tiles.map((t) => t.y + t.h));
    return props.maxRows ? Math.min(used, props.maxRows) : used;
  };
  const width = () => span(props.columns, CELL.w);
  const height = () => span(rows(), CELL.h);
  const pct = (value: number, of: number) => `${(value / of) * 100}%`;

  const board = () => (
    <div
      data-slot="dashboard-preview"
      class={cn("@container relative w-full overflow-hidden", props.class)}
      style={{ "aspect-ratio": `${width()} / ${height()}`, ...props.style }}
    >
      <div
        class="absolute inset-0"
        style={{ "--dp-unit": `calc(100cqw / ${width()})` } as JSX.CSSProperties}
      >
        <For each={props.tiles}>
          {(tile) => (
            <div
              data-slot="dashboard-preview-tile"
              class="absolute"
              style={{
                left: pct(tile.x * (CELL.w + CELL.gap), width()),
                top: pct(tile.y * (CELL.h + CELL.gap), height()),
                width: pct(span(tile.w, CELL.w), width()),
                height: pct(span(tile.h, CELL.h), height()),
              }}
            >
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
        </For>
      </div>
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
