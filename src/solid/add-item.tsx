import { type JSX } from "@solidjs/web";
import { Show } from "solid-js";
import { PANEL_ROW, SECTION_INNER_RADIUS } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { Spinner } from "./spinner.js";

type AddShape = "face" | "cell" | "wide" | "square" | "row";

type AddItemProps = {
  /** What stands beside it: a face, a cell's picture box, a dashboard's, a square picture, or the icon in a row. */
  shape: AddShape;
  /** The word, where its neighbours have their names; `square` says it inside the outline. */
  label: JSX.Element;
  /** What the press does in full, when the word alone does not say it. */
  name?: string;
  /** A face's diameter in px. */
  size?: number;
  /** Width over height of the pictures beside a `wide` one. */
  ratio?: number;
  /** What it adds is on its way: the plus turns, and pressing does nothing. */
  busy?: boolean;
  onPress: () => void;
  class?: string;
};

const FRAME: Record<AddShape, string> = {
  face: "flex flex-col items-center gap-1.5 rounded-lg text-xs",
  cell: "flex w-full min-w-0 flex-col gap-2 rounded-lg",
  wide: "flex w-full min-w-0 flex-col gap-2 rounded-lg",
  square: `flex w-full min-w-0 flex-col ${SECTION_INNER_RADIUS}`,
  row: `flex w-full items-center gap-3 rounded-lg text-start ${PANEL_ROW}`,
};
const OUTLINE: Record<AddShape, string> = {
  face: "rounded-full",
  cell: `aspect-[5/4] w-full ${SECTION_INNER_RADIUS}`,
  wide: `aspect-[16/10] w-full ${SECTION_INNER_RADIUS}`,
  square: `aspect-square w-full ${SECTION_INNER_RADIUS}`,
  row: `size-7 ${SECTION_INNER_RADIUS}`, // ui-text-ok: class names
};
const WORD: Record<AddShape, string> = {
  face: "text-muted-foreground text-xs",
  cell: "text-center text-sm font-medium max-sm:min-h-[2lh] max-sm:text-xs",
  wide: "text-sm font-semibold text-start",
  square: "px-1 text-center text-xs font-medium",
  row: "min-w-0 flex-1 text-sm font-semibold",
};
const FACE_PX = 56;

/** The last of a set: a dashed outline in the shape of what it adds, one plus, and its word. A dashed outline means Add and nothing else. */
export function AddItem(props: AddItemProps) {
  const word = () => (
    <span data-slot="add-item-label" class={WORD[props.shape]}>
      {props.label}
    </span>
  );
  return (
    <button
      type="button"
      data-slot="add-item"
      data-shape={props.shape}
      aria-label={props.name}
      aria-busy={props.busy ? "true" : undefined}
      onClick={() => {
        if (!props.busy) props.onPress();
      }}
      class={cn(
        "group/add-item focus-visible:ring-ring/50 cursor-pointer touch-manipulation outline-none focus-visible:ring-[3px] aria-busy:cursor-progress",
        FRAME[props.shape],
        props.class,
      )}
    >
      <span
        data-slot="add-item-outline"
        class={cn(
          "border-foreground/40 text-muted-foreground group-hover/add-item:border-foreground/70 group-hover/add-item:text-foreground group-active/add-item:bg-foreground/10 flex shrink-0 flex-col items-center justify-center gap-1 border-[1.5px] border-dashed",
          OUTLINE[props.shape],
        )}
        style={
          props.shape === "face"
            ? { width: `${props.size ?? FACE_PX}px`, height: `${props.size ?? FACE_PX}px` }
            : props.shape === "wide" && props.ratio
              ? { "aspect-ratio": props.ratio.toFixed(4) }
              : undefined
        }
      >
        <Show
          when={props.busy}
          fallback={<Icon icon="lucide:plus" width={20} height={20} aria-hidden="true" />}
        >
          <Spinner class="size-5" aria-hidden="true" />
        </Show>
        <Show when={props.shape === "square"}>{word()}</Show>
      </span>
      <Show when={props.shape !== "square"}>{word()}</Show>
    </button>
  );
}
