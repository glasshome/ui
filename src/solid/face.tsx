import { createMemo, createUniqueId, Show, untrack } from "solid-js";
import { type JSX } from "@solidjs/web";
import { cn } from "../lib/utils.js";
import { Avatar, AvatarFallback, AvatarImage } from "./avatar.js";
import { Icon } from "./icon.js";

type FaceMark = "crown" | "waiting" | "own-look";

type FaceProps = {
  /** Names the button when the face is pressable; a dashed face that does not press is hidden from assistive tech. */
  name: string;
  /** Defaults to the first letter of `name`. */
  initial?: string;
  /** Any CSS colour for the disc. */
  color?: string;
  /** Disc diameter in px. */
  size?: number;
  /** Sizes the disc by class, in place of `size`. */
  discClass?: string;
  /** Initial font size in px; defaults to 0.4 of `size`. */
  initialSize?: number;
  /** Icon size in px; defaults to 0.45 of `size`. */
  iconSize?: number;
  /** Runs the home, has not joined yet, or goes by a look of their own. Drawn only: say it in words beside it. */
  mark?: FaceMark;
  dashed?: boolean;
  /** An icon drawn in place of the initial. */
  icon?: string;
  /** A picture over a glass disc, once it loads; the initial stays until then. */
  image?: string | null;
  caption?: JSX.Element;
  onPress?: () => void;
  /** A parent already names or hides this face: the disc carries no image role or label. */
  decorative?: boolean;
  /** One of a stack: it pulls over the face before it, ringed in the page colour so each edge reads. Read once. */
  overlap?: boolean;
  class?: string;
};

const MARKS: Record<FaceMark, { icon: string; class: string }> = {
  crown: { icon: "lucide:crown", class: "bg-warning text-background" },
  waiting: { icon: "lucide:clock", class: "bg-muted text-foreground" },
  "own-look": { icon: "lucide:palette", class: "bg-foreground text-background" },
};
const DEFAULT_SIZE = 40;
const OVERLAP = "-ml-2 first:ml-0";
const OVERLAP_RING = "ring-background ring-2";

const glassOf = (props: FaceProps) => !props.color && !props.dashed;
const fontSizeOf = (props: FaceProps) => props.initialSize ?? (props.size ?? DEFAULT_SIZE) * 0.4;
const iconSizeOf = (props: FaceProps) => props.iconSize ?? (props.size ?? DEFAULT_SIZE) * 0.45;

function FaceContent(props: FaceProps) {
  return (
    <Show
      when={props.icon}
      fallback={<Show when={!props.dashed}>{props.initial ?? props.name.slice(0, 1)}</Show>}
    >
      {(icon) => <Icon icon={icon()} width={iconSizeOf(props)} height={iconSizeOf(props)} />}
    </Show>
  );
}

/** A person as a round initial, with an optional mark and a caption under it. */
export function Face(props: FaceProps) {
  const initialPlain = untrack(
    () => glassOf(props) && !props.mark && !props.onPress && !("caption" in props),
  );
  const overlap = untrack(() => props.overlap) ? [OVERLAP, OVERLAP_RING] : undefined;
  return initialPlain ? (
    <Avatar
      role={props.decorative ? undefined : "img"}
      aria-label={props.decorative ? undefined : props.name}
      class={cn(props.discClass, overlap, props.class)}
      style={
        props.discClass
          ? undefined
          : { width: `${props.size ?? DEFAULT_SIZE}px`, height: `${props.size ?? DEFAULT_SIZE}px` }
      }
    >
      <Show when={props.image}>{(src) => <AvatarImage src={src()} alt="" />}</Show>
      <AvatarFallback style={{ "font-size": `${fontSizeOf(props)}px` }}>
        <Show when={props.icon} fallback={props.initial ?? props.name.slice(0, 1)}>
          <Icon icon={props.icon ?? ""} width={iconSizeOf(props)} height={iconSizeOf(props)} />
        </Show>
      </AvatarFallback>
    </Avatar>
  ) : (
    <FramedFace {...props} />
  );
}

function FramedFace(props: FaceProps) {
  const overlap = untrack(() => props.overlap);
  const size = () => props.size ?? DEFAULT_SIZE;
  const captionId = createUniqueId();
  const caption = createMemo(() => props.caption);
  const disc = () => (
    <span
      data-slot="face-disc"
      role={props.dashed || props.decorative ? undefined : "img"}
      aria-label={props.dashed || props.decorative ? undefined : props.name}
      aria-hidden={props.dashed ? "true" : undefined}
      class={cn("relative flex-none rounded-full", overlap && OVERLAP_RING, props.discClass)}
      style={props.discClass ? undefined : { width: `${size()}px`, height: `${size()}px` }}
    >
      <Show
        when={glassOf(props)}
        fallback={
          <span
            class={cn(
              "grid size-full place-items-center rounded-full font-semibold",
              props.dashed
                ? "text-muted-foreground shadow-[inset_0_0_0_2px_color-mix(in_oklab,var(--foreground)_35%,transparent)]"
                : "text-neutral-950",
            )}
            style={{ "font-size": `${fontSizeOf(props)}px`, "background-color": props.color }}
          >
            <FaceContent {...props} />
          </span>
        }
      >
        <Avatar class="size-full">
          <Show when={props.image}>{(src) => <AvatarImage src={src()} alt="" />}</Show>
          <AvatarFallback style={{ "font-size": `${fontSizeOf(props)}px` }}>
            <FaceContent {...props} />
          </AvatarFallback>
        </Avatar>
      </Show>
      <Show when={props.mark}>
        {(mark) => (
          <span
            data-slot="face-mark"
            data-mark={mark()}
            aria-hidden="true"
            class={cn(
              "ring-background absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full ring-2",
              MARKS[mark()].class,
            )}
            style={{ width: `${size() * 0.42}px`, height: `${size() * 0.42}px` }}
          >
            <Icon icon={MARKS[mark()].icon} width="62%" height="62%" />
          </span>
        )}
      </Show>
    </span>
  );
  const body = () => (
    <>
      {disc()}
      <Show when={caption()}>
        {(text) => (
          <span
            id={captionId}
            data-slot="face-caption"
            aria-hidden={props.onPress ? "true" : undefined}
            class="text-muted-foreground text-xs"
          >
            {text()}
          </span>
        )}
      </Show>
    </>
  );
  const frame = "flex touch-manipulation flex-col items-center gap-1.5 text-xs";
  return (
    <Show
      when={props.onPress}
      fallback={
        <span
          data-slot="face"
          aria-hidden={props.dashed ? "true" : undefined}
          class={cn(frame, overlap && OVERLAP, props.class)}
        >
          {body()}
        </span>
      }
    >
      <button
        type="button"
        data-slot="face"
        aria-label={props.dashed ? props.name : undefined}
        aria-describedby={caption() ? captionId : undefined}
        onClick={() => props.onPress?.()}
        class={cn(
          frame,
          "focus-visible:ring-ring/50 rounded-lg outline-none focus-visible:ring-[3px] active:scale-[0.97]",
          overlap && OVERLAP,
          props.class,
        )}
      >
        {body()}
      </button>
    </Show>
  );
}
