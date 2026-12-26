import { type ComponentProps, type JSX } from "@solidjs/web";
import { children, createSignal, omit, onSettled, Show } from "solid-js";
import {
  type StageMode,
  type StageModeChange,
  StageModeButton,
  StageWall,
} from "../lib/stage-wall.js";
import { cn } from "../lib/utils.js";

export type PreviewStageProps = Omit<ComponentProps<"div">, "onChange" | "style"> & {
  /** Names what is shown. */
  "aria-label": string;
  /** Covers the stage, for the mode shown. */
  wallpaper?: JSX.Element;
  mode?: StageMode;
  /** One control at the stage's foot, dark over any wallpaper: the screens a dashboard is made for. */
  controls?: JSX.Element;
  /** Stands in the middle; `100cqw` and `100cqh` are the room it has. */
  children: JSX.Element;
} & StageModeChange;

/* The button's inset, its height and as much under it, above and below. */
const ROOM =
  "absolute inset-0 flex flex-col overflow-x-hidden overflow-y-auto px-4 pt-17 pb-5 [scrollbar-width:none] [container-type:size] outline-none data-[controls]:pb-20 focus-visible:ring-[3px] focus-visible:ring-white focus-visible:ring-inset [&>*]:m-auto [&>*]:shrink-0";

/* The control is its own plate, dark over any wallpaper. */
const CONTROLS = "text-white [&>*]:bg-[rgb(10_12_18/0.78)]";

/** One large preview on a wallpaper, by day and by night; what is taller than the stage scrolls inside it, and is a stop for the keyboard then. */
export function PreviewStage(props: PreviewStageProps) {
  const rest = omit(
    props,
    "aria-label",
    "wallpaper",
    "mode",
    "modeLabel",
    "onModeChange",
    "controls",
    "children",
    "class",
  );
  const controls = children(() => props.controls);
  const [scrolls, setScrolls] = createSignal(false);
  let room: HTMLDivElement | undefined;
  onSettled(() => {
    const el = room;
    if (!el) return;
    const heights = new Map<Element, number>();
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { target, contentRect, borderBoxSize } = entry;
        heights.set(
          target,
          target === el ? contentRect.height : (borderBoxSize[0]?.blockSize ?? 0),
        );
      }
      let drawn = 0;
      for (const child of el.children) drawn += heights.get(child) ?? 0;
      setScrolls(drawn > (heights.get(el) ?? 0) + 1);
    });
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  });
  return (
    <div
      data-slot="preview-stage"
      data-mode={props.mode ?? "day"}
      class={cn("relative isolate h-100 overflow-hidden", props.class)}
      {...rest}
    >
      <StageWall slot="preview-stage-wallpaper" wallpaper={props.wallpaper} />
      <div
        ref={(el) => {
          room = el;
        }}
        data-slot="preview-stage-room"
        data-controls={controls() ? "" : undefined}
        role="group"
        aria-label={props["aria-label"]}
        tabindex={scrolls() ? 0 : undefined}
        class={ROOM}
      >
        {props.children}
      </div>
      <StageModeButton
        slot="preview-stage-mode"
        mode={props.mode}
        label={props.modeLabel}
        onChange={props.onModeChange}
      />
      <Show when={controls()}>
        <div
          data-slot="preview-stage-controls"
          class="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center"
        >
          <div class={cn("dark pointer-events-auto max-w-full", CONTROLS)}>{controls()}</div>
        </div>
      </Show>
    </div>
  );
}
