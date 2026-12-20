import { children, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { CARD_BLUR, CARD_INTERACTIVE, CARD_SURFACE_BASE } from "../lib/card-classes.js";
import { PRESS_DIP } from "../lib/motion-classes.js";
import { SECTION_OUTER_RADIUS } from "../lib/section-tokens.js";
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
};

/** One navigation card of a settings home: a picture, the group's name bottom left, a quiet fact bottom right. */
export function GroupCard(props: GroupCardProps) {
  const wide = () => props.size === "wide";
  const meta = children(() => props.meta);
  const controls = children(() => props.children);
  return (
    <div
      data-slot="group-card"
      class={cn(
        CARD_SURFACE_BASE,
        CARD_BLUR,
        CARD_INTERACTIVE,
        PRESS_DIP,
        SECTION_OUTER_RADIUS,
        "has-[a:focus-visible]:after:ring-ring/50 relative isolate overflow-hidden [contain:layout_style_paint] after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] after:ring-[3px] after:ring-transparent after:ring-inset",
        wide() ? "w-full" : "h-[128px]",
        props.current && "[--glass-edge:var(--material-accent)] after:ring-(--material-accent)",
        props.class,
      )}
    >
      <div
        data-slot="group-card-picture"
        class={cn(
          "[&>*]:size-full [&>img]:object-cover",
          wide() ? "relative aspect-[16/10] w-full" : "absolute inset-0",
        )}
      >
        {props.picture}
      </div>
      <a
        data-slot="group-card-link"
        href={props.href}
        aria-current={props.current ? "page" : undefined}
        class="absolute inset-0 z-10 rounded-[inherit] outline-none"
      >
        <span class="sr-only">{props.label}</span>
      </a>
      <div
        data-slot="group-card-footer"
        class="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-baseline justify-between gap-2 p-3"
      >
        <span
          data-slot="group-card-label"
          aria-hidden="true"
          class="text-foreground min-w-0 truncate text-lg font-bold tracking-tight sm:text-xl"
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
      <Show when={controls()}>
        <div
          data-slot="group-card-controls"
          class="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-2 p-3 [&>*]:pointer-events-auto"
        >
          {controls()}
        </div>
      </Show>
    </div>
  );
}
