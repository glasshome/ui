import { children, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { CARD_INTERACTIVE, SECTION_SURFACE } from "../lib/card-classes.js";
import { PRESS_DIP } from "../lib/motion-classes.js";
import {
  SECTION_INNER_RADIUS,
  SECTION_OUTER_RADIUS,
  SECTION_PADDING,
} from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";

type GroupCardProps = {
  href: string;
  label: string;
  picture: JSX.Element;
  meta?: JSX.Element;
  current?: boolean;
  /** `half` is a fixed 128px; `wide` spans its row and reserves its picture at 16 by 10. */
  size?: "wide" | "half";
  class?: string;
  /** Interactive parts, stacked above the link so each takes its own tap. */
  children?: JSX.Element;
  /** One control over the picture's top inline-end corner, above the link. */
  corner?: JSX.Element;
  /** The picture is itself a control: it stacks above the link and takes its own taps. */
  live?: boolean;
};

const CARD = `${SECTION_SURFACE} ${CARD_INTERACTIVE} ${PRESS_DIP} ${SECTION_OUTER_RADIUS} ${SECTION_PADDING} relative isolate flex flex-col overflow-hidden [contain:layout_style_paint]`;
/** On the link, since a material may draw on the card's pseudos. The open ring is a shadow and focus an outline, so an open card shows both; in another colour, since a theme's ring can be its accent. */
const LINK =
  "focus-visible:outline-foreground absolute inset-0 z-10 rounded-[inherit] outline-none ring-(--material-accent) ring-inset focus-visible:outline-[3px] focus-visible:-outline-offset-3 focus-visible:outline-solid aria-[current=page]:ring-[3px] aria-[current=page]:focus-visible:-outline-offset-8";
const PICTURE = `${SECTION_INNER_RADIUS} relative overflow-hidden [&>*]:size-full [&>img]:object-cover`;

/** One navigation card of a settings home: a picture, interactive parts, the group's name bottom left, a quiet fact bottom right. */
export function GroupCard(props: GroupCardProps) {
  const wide = () => props.size === "wide";
  const meta = children(() => props.meta);
  const controls = children(() => props.children);
  const corner = children(() => props.corner);
  const card = () =>
    `${CARD} ${wide() ? "w-full gap-2.5" : "h-[128px] gap-1.5"}${props.current ? " [--glass-edge:var(--material-accent)]" : ""}`;
  return (
    <div data-slot="group-card" class={props.class ? cn(card(), props.class) : card()}>
      <div
        data-slot="group-card-picture"
        class={`${PICTURE} ${wide() ? "aspect-[16/10] w-full flex-none" : "min-h-0 flex-1"}${props.live ? " z-30" : ""}`}
      >
        {props.picture}
      </div>
      <Show when={corner()}>
        <div data-slot="group-card-corner" class="absolute end-5 top-5 z-30">
          {corner()}
        </div>
      </Show>
      <a
        data-slot="group-card-link"
        href={props.href}
        aria-current={props.current ? "page" : undefined}
        class={LINK}
      >
        <span class="sr-only">{props.label}</span>
      </a>
      <Show when={controls()}>
        <div
          data-slot="group-card-controls"
          class="pointer-events-none relative z-30 flex flex-none items-center justify-between gap-2 [&>*]:pointer-events-auto"
        >
          {controls()}
        </div>
      </Show>
      <div
        data-slot="group-card-footer"
        class="pointer-events-none relative z-20 flex min-h-[22px] flex-none items-center justify-between gap-2"
      >
        <span
          data-slot="group-card-label"
          aria-hidden="true"
          class="text-foreground min-w-0 truncate text-[15px] font-semibold"
        >
          {props.label}
        </span>
        <Show when={meta()}>
          <span
            data-slot="group-card-meta"
            class="text-muted-foreground shrink-0 text-xs font-medium"
          >
            {meta()}
          </span>
        </Show>
      </div>
    </div>
  );
}
