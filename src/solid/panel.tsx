import { type ComponentProps, type JSX } from "@solidjs/web";
import { children, omit, onSettled, Show } from "solid-js";
import { CARD_SURFACE_OPAQUE, FLAT_ROW_INTERACTIVE, SECTION_SURFACE } from "../lib/card-classes.js";
import { VEIL_MOTION } from "../lib/motion-classes.js";
import { OnPanel, type PanelLook } from "../lib/on-panel.js";
import { HEAD_INSET, measureGutter, SCROLL_AREA, SCROLL_INSET } from "../lib/panel-classes.js";
import { PANEL_COLUMN, PANEL_ROW } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { SectionTitle } from "./section-card.js";

type PanelProps = Omit<ComponentProps<"section">, "style"> & {
  /** Fills the screen over another page: opaque, square corners, no blur. */
  sheet?: boolean;
  /** Room in px that something else covers, counted up from the window's bottom edge, where the panel ends; the home bar's room at least. The last content rests above it, and so does a control reached by Tab. */
  clear?: number;
  /** Room in px at the very bottom, part of `clear`, where nothing of the page is drawn: under a floating dock. */
  floor?: number;
};

/* A row's icon has no plate and stands on the panel's edge. */
const LOOK: PanelLook = {
  row: PANEL_ROW,
  pressRow: FLAT_ROW_INTERACTIVE,
  icon: "text-muted-foreground flex size-7 shrink-0 items-center [&>[data-slot=icon]]:text-[20px]", // ui-text-ok: class names
};

const PANEL = "relative flex min-h-0 min-w-0 flex-col pb-(--panel-floor)";
const SAFE_BOTTOM = "var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px))";
/* The fill reaches the glass; the page inside keeps clear of the notch and the home bar. */
const SHEET = `${CARD_SURFACE_OPAQUE} pt-[var(--safe-area-inset-top,env(safe-area-inset-top,0px))] pr-[var(--safe-area-inset-right,env(safe-area-inset-right,0px))] pl-[var(--safe-area-inset-left,env(safe-area-inset-left,0px))]`;
/* Under 480 px of window the page scrolls, head and all. Never the panel: it outlives a page change and would keep the last page's place. */
const PAGE =
  "relative flex min-h-0 flex-1 flex-col rounded-t-[inherit] [@media(max-height:479.98px)]:overflow-y-auto [@media(max-height:479.98px)]:scroll-pb-[calc(var(--panel-clear)+var(--spacing)*4)]";
const BODY = `${SCROLL_AREA} ${SCROLL_INSET} relative flex-1 pb-[calc(var(--panel-clear)+var(--spacing)*8)] scroll-pt-4 scroll-pb-[calc(var(--panel-clear)+var(--spacing)*4)] [@media(max-height:479.98px)]:flex-none [@media(max-height:479.98px)]:overflow-visible [@media(max-height:479.98px)]:pr-6`;

/** One surface for a page that has a list beside it: a head that stays and a body that scrolls. What is drawn on it is flat. */
export function Panel(props: PanelProps) {
  const rest = omit(props, "class", "sheet", "clear", "floor", "children");
  return (
    <section
      data-slot="panel"
      class={cn(
        PANEL,
        props.sheet
          ? SHEET
          : `${SECTION_SURFACE} rounded-t-[var(--radius)] rounded-b-none border-b-0`,
        props.class,
      )}
      style={{
        "--panel-floor": props.sheet
          ? `max(${props.floor ?? 0}px, ${SAFE_BOTTOM})`
          : `${props.floor ?? 0}px`,
        "--panel-clear": `max(0px, max(${props.clear ?? 0}px, ${SAFE_BOTTOM}) - var(--panel-floor))`,
      }}
      {...rest}
    >
      <OnPanel value={LOOK}>{props.children}</OnPanel>
    </section>
  );
}

type PanelPageProps = ComponentProps<"div"> & {
  /** Arrives with its panel, on a sheet that slides in as a whole, so it does not fade. */
  still?: boolean;
};

/** What a page change swaps: the head and the body of one page, faded in on the surface that stays. */
export function PanelPage(props: PanelPageProps) {
  const rest = omit(props, "class", "still");
  return (
    <div
      data-slot="panel-page"
      class={cn(PAGE, !props.still && VEIL_MOTION, props.class)}
      {...rest}
    />
  );
}

/** The panel's head: it stays while the body scrolls, and the line under it is always drawn. */
export function PanelHead(props: ComponentProps<"div">) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="panel-head"
      class={cn("border-border flex items-center gap-3 border-b", HEAD_INSET, props.class)}
      {...rest}
    />
  );
}

/** The panel's scroll area, its bands from the head's left edge and at most two columns of 30rem and the gap between them. */
export function PanelBody(props: { class?: string; children: JSX.Element }) {
  let el: HTMLDivElement | undefined;
  onSettled(() => {
    if (el) measureGutter(el);
  });
  return (
    <div ref={(node) => (el = node)} data-slot="panel-body" class={cn(BODY, props.class)}>
      <div class="@container/panel max-w-[calc(60rem+var(--spacing)*12)]">{props.children}</div>
    </div>
  );
}

/** One section, or two side by side from 42rem of panel; a thin line parts it from the band before. */
export function PanelBand(props: { class?: string; children: JSX.Element }) {
  return (
    <div data-slot="panel-band" class={cn("grid min-w-0 text-sm", props.class)}>
      {props.children}
    </div>
  );
}

type PanelAnchorProps = {
  /** The person, the home or the thing itself, before its name. */
  media?: JSX.Element;
  /** Words become the section's heading; an element is drawn as it is. */
  title: JSX.Element;
  /** How it stands now, beside the title. */
  state?: JSX.Element;
  /** One quiet line under the title. */
  line?: JSX.Element;
  /** Stands where the section's content ends. */
  action?: JSX.Element;
  class?: string;
};

/** Where the eye lands in a section: its title, or its picture with its name. */
export function PanelAnchor(props: PanelAnchorProps) {
  const media = children(() => props.media);
  const title = children(() => props.title);
  const state = children(() => props.state);
  const line = children(() => props.line);
  const action = children(() => props.action);
  return (
    <header
      data-slot="panel-anchor"
      class={cn("flex min-h-8 flex-wrap items-start gap-3", props.class)}
    >
      <Show when={media()}>
        <span class="flex shrink-0 items-center">{media()}</span>
      </Show>
      <div class="grid min-h-8 min-w-[min(100%,5rem)] grid-cols-1 flex-1 content-center self-center">
        <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <Show when={typeof title() === "string"} fallback={title()}>
            <SectionTitle>{title()}</SectionTitle>
          </Show>
          {state()}
        </div>
        <Show when={line()}>
          <div class="text-muted-foreground text-sm">{line()}</div>
        </Show>
      </div>
      <Show when={action()}>
        <div data-slot="panel-section-action" class="flex shrink-0 items-center gap-2 self-center">
          {action()}
        </div>
      </Show>
    </header>
  );
}

type PanelSectionProps = Omit<PanelAnchorProps, "title"> & {
  /** Left out where the content draws its own anchor, or is one row named by itself. */
  title?: JSX.Element;
  /** Rows with a value or a control: the section ends where a column does, its action with it. */
  narrow?: boolean;
  class?: string;
  children?: JSX.Element;
};

/** One flat section of a panel: an anchor, and the content under it. */
export function PanelSection(props: PanelSectionProps) {
  return (
    <section
      data-slot="panel-section"
      class={cn("flex min-w-0 flex-col gap-3", props.narrow && PANEL_COLUMN, props.class)}
    >
      <Show when={props.title}>
        {(title) => (
          <PanelAnchor
            media={props.media}
            title={title()}
            state={props.state}
            line={props.line}
            action={props.action}
          />
        )}
      </Show>
      {props.children}
    </section>
  );
}

/** Rows parted by one thin line that starts at their words; a row that draws nothing, or stands alone, has none. */
export function RowList(props: {
  /** The rows have no icon, so the line starts at the edge. */
  plain?: boolean;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <div
      data-slot="row-list"
      data-plain={props.plain ? "" : undefined}
      class={cn("flex min-w-0 flex-col", PANEL_COLUMN, props.class)}
    >
      {props.children}
    </div>
  );
}

/** The rows waiting for an answer, `SectionRow asks`, first in a `RowList`; empty, it takes no room. */
export function AskRows(props: { class?: string; children: JSX.Element }) {
  return (
    <div data-slot="ask-rows" class={cn("flex flex-col gap-2.5 pb-2 empty:hidden", props.class)}>
      {props.children}
    </div>
  );
}
