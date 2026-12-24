import { children, For, Repeat, Show, omit, useContext } from "solid-js";
import { type ComponentProps, type JSX } from "@solidjs/web";
import {
  CARD_BLUR,
  CARD_SURFACE_BASE,
  FLAT_ROW_INTERACTIVE,
  SECTION_ROW_INTERACTIVE,
  SECTION_ROW_SURFACE,
  SECTION_SURFACE,
} from "../lib/card-classes.js";
import { OnPanel } from "../lib/on-panel.js";
import { ICON_PILL, ICON_PILL_TINT } from "../lib/pill-classes.js";
import {
  PANEL_ROW,
  SECTION_INNER_RADIUS,
  SECTION_OUTER_RADIUS,
  SECTION_PADDING,
} from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { CountPill } from "./count-pill.js";
import { Icon } from "./icon.js";

type SectionCardProps = {
  icon?: string;
  title?: JSX.Element;
  subtitle?: JSX.Element;
  count?: number | string;
  action?: JSX.Element;
  toolbar?: JSX.Element;
  headerClass?: string;
  subtitleClass?: string;
  /** Holds one tint over any wallpaper, with one gap at every width: for a page of sections over a picture. */
  steady?: boolean;
  class?: string;
  children?: JSX.Element;
};

// The section owns every gap; the header, toolbar and rows inside it add none.
export function SectionCard(props: SectionCardProps) {
  const title = children(() => props.title);
  const subtitle = children(() => props.subtitle);
  const action = children(() => props.action);
  const toolbar = children(() => props.toolbar);
  const hasHeader = () =>
    props.icon != null || title() != null || action() != null || props.count != null;
  // A header-only card must not pay the section gap for an empty body slot.
  const body = children(() => props.children);
  const hasBody = () => body.toArray().some((child) => child != null && child !== false);

  return (
    <section
      data-slot="section-card"
      class={cn(
        props.steady ? SECTION_SURFACE : `${CARD_SURFACE_BASE} ${CARD_BLUR}`,
        SECTION_OUTER_RADIUS,
        SECTION_PADDING,
        "transition-glass relative flex flex-col gap-3 overflow-hidden [contain:layout_style_paint]",
        !props.steady && "md:gap-4",
        props.class,
      )}
    >
      <Show when={hasHeader()}>
        <header
          data-slot="section-card-header"
          class={cn("flex flex-wrap items-center gap-2 sm:gap-3", props.headerClass)}
        >
          <Show when={props.icon}>
            {(icon) => <SectionIcon icon={icon()} tone="var(--primary)" />}
          </Show>
          <div
            data-slot="section-card-headings"
            class={cn(
              "flex flex-col gap-0.5",
              props.steady ? "min-w-0 flex-auto" : "min-w-[min(100%,9rem)] flex-1",
            )}
          >
            <div data-slot="section-card-headline" class="flex min-w-0 items-center gap-2 sm:gap-3">
              <Show when={title()}>
                <SectionTitle>{title()}</SectionTitle>
              </Show>
              <Show when={props.count != null}>
                <CountPill>{props.count}</CountPill>
              </Show>
            </div>
            <Show when={subtitle()}>
              <SectionMeta class={props.subtitleClass}>{subtitle()}</SectionMeta>
            </Show>
          </div>
          <Show when={action()}>
            <div
              data-slot="section-card-actions"
              class="ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2"
            >
              {action()}
            </div>
          </Show>
        </header>
      </Show>
      <Show when={toolbar()}>
        <div
          data-slot="section-card-toolbar"
          class={cn(hasHeader() && "border-border/50 border-t pt-3")}
        >
          {toolbar()}
        </div>
      </Show>
      <Show when={hasBody()}>
        <div data-slot="section-card-body">{body()}</div>
      </Show>
    </section>
  );
}

type SectionRowProps = ComponentProps<"div"> & {
  interactive?: boolean;
  /** It waits for an answer now, so it keeps its surface on a panel. */
  asks?: boolean;
};

export function SectionRow(props: SectionRowProps) {
  return <RowBox {...props} />;
}

function RowBox(props: SectionRowProps & { alone?: boolean }) {
  const rest = omit(props, "class", "interactive", "alone", "asks");
  const onPanel = useContext(OnPanel);
  const flat = () => onPanel && !props.asks;
  const plate = () =>
    props.alone
      ? `${SECTION_SURFACE} ${SECTION_OUTER_RADIUS}`
      : `${SECTION_ROW_SURFACE} ${SECTION_INNER_RADIUS}`;
  return (
    <div
      data-slot={props.asks ? "ask-row" : "section-row"}
      class={cn(
        flat() ? PANEL_ROW : `${plate()} ${SECTION_PADDING}`,
        props.interactive && (flat() ? FLAT_ROW_INTERACTIVE : SECTION_ROW_INTERACTIVE),
        props.class,
      )}
      {...rest}
    />
  );
}

type ListRowProps = {
  /** Leading visual: SectionIcon, Avatar, drag handle. */
  leading?: JSX.Element;
  title: JSX.Element;
  /** Chips inline after the title. */
  badges?: JSX.Element;
  subtitle?: JSX.Element;
  /** Quiet trailing text: versions, timestamps, counts. */
  meta?: JSX.Element;
  /** Controls at the row's end. Stacked above the open overlay. */
  actions?: JSX.Element;
  /** Activates the whole row. Renders a chevron when there are no actions. */
  onOpen?: () => void;
  /** The whole row is a link. Same chevron and press target as onOpen. */
  href?: string;
  /** Accessible name for the whole-row activation; required with href or onOpen. */
  openLabel?: string;
  /** Title and subtitle wrap to show a whole sentence instead of truncating. */
  wrap?: boolean;
  /** The page the row links to is open: a ring, and `aria-current` on its link. */
  current?: boolean;
  /** The row stands by itself over the page, outside any section, and wears the section's surface. */
  alone?: boolean;
  class?: string;
};

/**
 * One labelled fact: the name on the left, the value hard against the right.
 * The counterpart of ListRow for a detail panel, where the rows are key/value
 * rather than navigable items.
 */
export function FactRow(props: { label: JSX.Element; children: JSX.Element; class?: string }) {
  return (
    <div
      data-slot="fact-row"
      class={cn("flex items-baseline justify-between gap-3 py-1.5", props.class)}
    >
      <span class="text-muted-foreground shrink-0 text-xs">{props.label}</span>
      <span class="min-w-0 text-right text-sm">{props.children}</span>
    </div>
  );
}

const LIST_ROW_CURRENT =
  "[--glass-edge:var(--material-accent)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-2 after:ring-(--material-accent) after:ring-inset";

/**
 * One item in a settings list. Fixed slots so every list reads the same
 * whatever it holds; the row itself, not a nested button, is what you press.
 */
export function ListRow(props: ListRowProps) {
  const opens = () => props.onOpen !== undefined || props.href !== undefined;
  const leading = children(() => props.leading);
  const subtitle = children(() => props.subtitle);
  const meta = children(() => props.meta);
  const actions = children(() => props.actions);
  return (
    <RowBox
      alone={props.alone}
      interactive={opens()}
      data-current={props.current ? "" : undefined}
      class={cn(
        "@container/list-row relative flex items-center gap-3",
        props.current && LIST_ROW_CURRENT,
        props.class,
      )}
    >
      <Show when={props.href}>
        {(href) => (
          <a
            href={href()}
            aria-current={props.current ? "page" : undefined}
            class="absolute inset-0 rounded-[inherit] outline-none"
          >
            <span class="sr-only">{props.openLabel}</span>
          </a>
        )}
      </Show>
      <Show when={props.href === undefined && props.onOpen}>
        <button
          type="button"
          class="absolute inset-0 rounded-[inherit] outline-none"
          aria-label={props.openLabel}
          onClick={() => props.onOpen?.()}
        />
      </Show>
      <Show when={leading()}>
        <span class="flex shrink-0 items-center gap-2">{leading()}</span>
      </Show>
      <div class={cn("min-w-[min(9rem,40%)]", props.wrap ? "flex-1" : "flex-auto")}>
        <div class="flex min-w-0 items-center gap-2">
          <p
            class={cn(
              "text-sm font-semibold",
              props.wrap ? "leading-snug text-pretty wrap-anywhere" : "truncate leading-tight",
            )}
          >
            {props.title}
          </p>
          {props.badges}
        </div>
        <Show when={subtitle()}>
          <p
            class={cn(
              "text-muted-foreground mt-1 w-0 min-w-full text-xs",
              !props.wrap && "truncate",
            )}
          >
            {subtitle()}
          </p>
        </Show>
      </div>
      {/* Too narrow for both, the meta wraps between its words first, then the name shortens to its floor; a name that wraps leaves the meta its line. */}
      <div
        data-slot="list-row-meta"
        class="text-muted-foreground min-w-min shrink-999999 text-end text-xs leading-tight empty:hidden"
      >
        {meta()}
      </div>
      <Show when={actions()}>
        <div class="relative flex shrink-0 items-center gap-1">{actions()}</div>
      </Show>
      <Show when={opens() && actions() === undefined}>
        <Icon
          icon="lucide:chevron-right"
          width={16}
          height={16}
          class="text-muted-foreground shrink-0"
          aria-hidden="true"
        />
      </Show>
    </RowBox>
  );
}

type SectionIconSize = "sm" | "md" | "lg";

const ICON_DIMENSIONS: Record<SectionIconSize, string> = {
  sm: "size-7 [&>[data-slot=icon]]:text-[16px]",
  md: "size-10 sm:size-11 [&>[data-slot=icon]]:text-[20px] sm:[&>[data-slot=icon]]:text-[22px]",
  lg: "size-12 sm:size-14 [&>[data-slot=icon]]:text-[24px] sm:[&>[data-slot=icon]]:text-[28px]",
};

/* A row's icon on a panel: no plate, on the panel's edge. */
const QUIET_ICON =
  "text-muted-foreground flex size-7 shrink-0 items-center [&>[data-slot=icon]]:text-[20px]";

export function SectionIcon(props: {
  icon?: string;
  children?: JSX.Element;
  size?: SectionIconSize;
  /** Any CSS color. */
  tone?: string;
  class?: string;
}) {
  const flat = useContext(OnPanel);
  const size = () => props.size ?? "md";
  const quiet = () => flat && size() === "sm";
  const tone = () => (quiet() ? undefined : props.tone);
  const glyph = children(() => props.children);
  return (
    <span
      data-slot="section-icon"
      class={cn(
        quiet()
          ? QUIET_ICON
          : [
              tone() ? ICON_PILL_TINT : `${ICON_PILL} text-foreground/80`,
              SECTION_INNER_RADIUS,
              ICON_DIMENSIONS[size()],
            ],
        props.class,
      )}
      style={tone() ? { "--glass-tone": tone() } : undefined}
    >
      <Show when={glyph()} fallback={props.icon ? <Icon icon={props.icon} /> : null}>
        {glyph()}
      </Show>
    </span>
  );
}

export function SectionTitle(props: { children: JSX.Element; class?: string }) {
  return (
    <h2
      data-slot="section-title"
      class={cn(
        "text-foreground line-clamp-2 text-lg font-bold tracking-tight text-balance [overflow-wrap:anywhere] sm:text-xl",
        props.class,
      )}
    >
      {props.children}
    </h2>
  );
}

export function SectionHeading(props: { children: JSX.Element; class?: string }) {
  return (
    <h3
      data-slot="section-subtitle"
      class={cn("text-base leading-tight font-semibold", props.class)}
    >
      {props.children}
    </h3>
  );
}

/** One labelled group inside a `SectionCard`: icon, label, optional count and
 *  action, then its rows. Proximity does the grouping, so a label sits close to
 *  its own rows and far from the group above; no rule is drawn. A zero count
 *  renders no pill: the empty group below already says it. */
export function SectionGroup(props: {
  icon: string;
  label: JSX.Element;
  count?: number | string;
  action?: JSX.Element;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <section data-slot="section-group" class={cn("mt-7 first:mt-3", props.class)}>
      <header
        data-slot="section-group-header"
        class="mb-2 flex flex-wrap items-center justify-between gap-2"
      >
        <div data-slot="section-group-heading" class="flex min-w-0 items-center gap-2">
          <SectionIcon icon={props.icon} size="sm" tone="var(--primary)" />
          <SectionHeading>{props.label}</SectionHeading>
          <Show when={props.count}>
            <CountPill>{props.count}</CountPill>
          </Show>
        </div>
        {props.action}
      </header>
      {props.children}
    </section>
  );
}

export function SectionMeta(props: { children: JSX.Element; class?: string }) {
  return (
    <p data-slot="section-meta" class={cn("text-muted-foreground text-xs", props.class)}>
      {props.children}
    </p>
  );
}

/* On a panel a held row takes the room of the flat row it stands for, its plate 6px inside at both ends. */
function SectionRowSkeleton(props: { height?: number }) {
  const flat = useContext(OnPanel);
  return (
    <div
      data-slot="section-row-skeleton"
      aria-hidden="true"
      class={cn(
        SECTION_ROW_SURFACE,
        SECTION_INNER_RADIUS,
        flat && "my-1.5",
        props.height === undefined && (flat ? "h-11" : "h-14"),
        "animate-pulse [--glass-rim:0.15]",
      )}
      style={
        props.height === undefined
          ? undefined
          : { height: flat ? `calc(${props.height}px - var(--spacing) * 3)` : `${props.height}px` }
      }
    />
  );
}

export function SectionRowSkeletons(props: { count?: number; heights?: number[] }) {
  const flat = useContext(OnPanel);
  return (
    <div
      data-slot="section-row-skeletons"
      class={cn("flex flex-col", !flat && "gap-2")}
      aria-busy="true"
    >
      <Show
        when={props.heights}
        fallback={<Repeat count={props.count ?? 3}>{() => <SectionRowSkeleton />}</Repeat>}
      >
        {(heights) => (
          <For each={heights().filter((height) => height > 0)}>
            {(height) => <SectionRowSkeleton height={height} />}
          </For>
        )}
      </Show>
    </div>
  );
}
