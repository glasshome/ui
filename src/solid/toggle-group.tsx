import {
  type Accessor,
  type Component,
  createContext,
  createSignal,
  type ParentComponent,
  omit,
  merge,
  untrack,
} from "solid-js";
import { useRequired } from "../lib/context.js";
import { type ComponentProps, type JSX, type ValidComponent } from "@solidjs/web";
import { createControllableSignal } from "../lib/behavior/controllable.js";
import { Polymorphic } from "../lib/behavior/polymorphic.js";
import { BALANCE_CONTENT, BALANCED_ROWS, balanceRows } from "../lib/balance-rows.js";
import { TRACK_SURFACE } from "../lib/card-classes.js";
import { SCROLL_TRACK_FADE, trackScroll } from "../lib/scroll-track.js";
import { SEGMENT_RADIUS } from "../lib/segment-classes.js";
import { createToggleItem, createToggleSet, type ToggleSet } from "../lib/toggle-set.js";
import { cn } from "../lib/utils.js";
import {
  createSelectionScope,
  SelectionFlyer,
  type SelectionContextValue,
  trackHighlight,
} from "./selection.js";
import { type ToggleSize, type ToggleVariant, toggleVariants } from "./toggle.js";
import { forwardRef } from "../lib/behavior/solid.js";

type Orientation = "horizontal" | "vertical";

type SingleSelection = {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
};

type MultipleSelection = {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
};

type ToggleGroupProps = Omit<ComponentProps<"div">, "onChange"> &
  (SingleSelection | MultipleSelection) & {
    variant?: ToggleVariant;
    size?: ToggleSize;
    /** @deprecated Render the group's own element; for radio semantics pass `kind="radio"`. */
    as?: ValidComponent;
    /** `radio`: a pick-one announced as a radio group, its items as radios. */
    kind?: "toggle" | "radio";
    orientation?: Orientation;
    disabled?: boolean;
    /** CSS colour for the selected segment's glass. Default `var(--material-accent)`. */
    tone?: string;
    /** One row that scrolls sideways when it outgrows its container, instead of wrapping. */
    scroll?: boolean;
  };

// Single-select paints the pressed segment with the selection highlight; multi-select has none.
type ToggleGroupContextValue = { variant?: ToggleVariant; size?: ToggleSize } & {
  sliding: boolean;
  radio: boolean;
  selection: SelectionContextValue | undefined;
  disabled: Accessor<boolean>;
  set: ToggleSet;
};

// A stacked item keeps its control height: flex-1 in a column would shrink it to its text.
const STACKED_ITEMS = "[&_[data-slot=toggle-group-item]]:flex-none";

const ToggleGroupContext = createContext<ToggleGroupContextValue>();

const useToggleGroup = (): ToggleGroupContextValue => {
  const ctx = useRequired(ToggleGroupContext, "ToggleGroupItem", "ToggleGroup");
  return ctx;
};

const ITEM = '[data-slot="toggle-group-item"]';

const toList = (value: string | string[] | null | undefined): string[] | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return [];
  return typeof value === "string" ? [value] : value;
};

const sameList = (a: string[], b: string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

const ToggleGroup: ParentComponent<ToggleGroupProps> = (props) => {
  const rest = omit(
    props,
    "class",
    "variant",
    "size",
    "tone",
    "scroll",
    "children",
    "value",
    "defaultValue",
    "onChange",
    "multiple",
    "orientation",
    "disabled",
    "id",
    "ref",
    "as",
    "kind",
  );
  // A group is single or multiple, toggle or radio, for its whole life.
  const single = untrack(() => !props.multiple);
  const radio = untrack(() => props.kind === "radio");
  const as = untrack(() => props.as);
  const sliding = () => single;
  const orientation = () => props.orientation ?? "horizontal";
  const vertical = () => orientation() === "vertical";
  const [values, setValues] = createControllableSignal<string[]>({
    value: () => toList(props.value),
    defaultValue: () => toList(props.defaultValue) ?? [],
    equals: sameList,
    onChange: (next) => {
      if (props.multiple) props.onChange?.(next);
      else props.onChange?.(next[0] ?? null);
    },
  });
  const [root, setRoot] = createSignal<HTMLElement>();
  const [scope, setScope] = createSignal<HTMLElement>();
  const set = createToggleSet({
    root,
    itemSelector: `${ITEM}[data-key]`,
    values,
    setValues,
    multiple: () => props.multiple ?? false,
    orientation,
    id: () => (typeof props.id === "string" ? props.id : undefined),
  });

  trackScroll(() => (props.scroll ? root() : undefined), "[data-pressed]", values);
  const balanced = () => (props.scroll || vertical() ? undefined : root());
  balanceRows(balanced, () => balanced() && (scope() ?? root()), ITEM, set.members);

  const context: ToggleGroupContextValue = {
    get variant() {
      return props.variant;
    },
    get size() {
      return props.size;
    },
    get sliding() {
      return sliding();
    },
    radio,
    selection: undefined,
    disabled: () => props.disabled ?? false,
    set,
  };
  const selection = single
    ? createSelectionScope({ marker: "pressed", radius: () => SEGMENT_RADIUS })
    : undefined;
  context.selection = selection?.value;

  const own = merge({ "data-slot": "toggle-group" }, rest, {
    ref: (el: HTMLElement) => {
      setRoot(el);
      forwardRef(() => props.ref, el);
    },
    role: (radio ? "radiogroup" : "group") as "radiogroup" | "group",
    get id() {
      return set.id();
    },
    get "data-orientation"() {
      return orientation();
    },
    get "data-variant"() {
      return props.variant;
    },
    get "data-size"() {
      return props.size;
    },
    get "data-scroll"() {
      return props.scroll ? "" : undefined;
    },
    get [BALANCED_ROWS]() {
      return props.scroll || vertical() || sliding() ? undefined : "";
    },
    onKeyDown: (event: KeyboardEvent) => set.collection.onKeyDown(event),
    get class() {
      return cn(
        `group/toggle-group w-fit max-w-full items-center gap-y-1 rounded-lg data-[wrapped]:w-full ${TRACK_SURFACE} p-1 data-[variant=outline]:shadow-xs`,
        props.scroll
          ? `flex [scrollbar-width:none] flex-nowrap overflow-x-auto ${SCROLL_TRACK_FADE}`
          : vertical()
            ? `flex flex-col items-stretch ${STACKED_ITEMS}`
            : sliding()
              ? "flex"
              : undefined,
        props.class,
      );
    },
  });

  // w-full, not w-fit: a shrink-to-fit root still sizes to content, and a `class="w-full"` root can let its items share the width.
  const body = () => (
    <ToggleGroupContext value={context}>
      {selection ? (
        <div
          ref={(el: HTMLDivElement) => {
            setScope(el);
            selection.setRoot(el);
          }}
          data-selection-scope=""
          {...{ [BALANCED_ROWS]: props.scroll || vertical() ? undefined : "" }}
          class={cn(
            "relative isolate",
            props.scroll
              ? "flex w-max flex-nowrap items-center"
              : vertical()
                ? `flex w-full flex-col items-stretch gap-y-0.5 ${STACKED_ITEMS}`
                : "w-full items-center gap-y-1",
          )}
          style={props.tone ? { "--selection-tone": props.tone } : undefined}
        >
          {props.children}
          <SelectionFlyer ref={selection.setFlyer} />
        </div>
      ) : (
        props.children
      )}
    </ToggleGroupContext>
  );

  if (as)
    return (
      <Polymorphic {...merge(own, { as, defaultAs: "div" as ValidComponent })}>
        {body()}
      </Polymorphic>
    );
  return <div {...own}>{body()}</div>;
};

type ToggleGroupItemState = { pressed: Accessor<boolean> };

type ToggleGroupItemProps = Omit<ComponentProps<"button">, "children"> & {
  variant?: ToggleVariant;
  size?: ToggleSize;
  /** @deprecated Items render a button; the group's `kind` sets radio semantics. */
  as?: ValidComponent;
  value: string;
  disabled?: boolean;
  children?: JSX.Element | ((state: ToggleGroupItemState) => JSX.Element);
};

const ToggleGroupItem: Component<ToggleGroupItemProps> = (props) => {
  const context = useToggleGroup();
  const rest = omit(
    props,
    "class",
    "variant",
    "size",
    "children",
    "value",
    "disabled",
    "id",
    "ref",
    "as",
  );
  const as = untrack(() => props.as);
  const disabled = () => props.disabled || context.disabled();
  const item = createToggleItem(context.set, { value: () => props.value, disabled });
  const content = () => {
    const body = props.children;
    return typeof body === "function" ? body({ pressed: item.pressed }) : body;
  };

  const own = merge({ type: "button" as const }, rest, item.props, {
    "data-slot": "toggle-group-item",
    ref: (node: HTMLElement) => {
      item.ref(node);
      forwardRef(() => props.ref, node);
    },
    get id() {
      return props.id || item.props.id;
    },
    get role(): "radio" | undefined {
      return context.radio ? "radio" : undefined;
    },
    get "aria-checked"(): "true" | "false" | undefined {
      if (!context.radio) return undefined;
      return item.pressed() ? "true" : "false";
    },
    get "aria-pressed"() {
      return context.radio ? undefined : item.props["aria-pressed"];
    },
    get "data-variant"() {
      return context.variant || props.variant;
    },
    get "data-size"() {
      return context.size || props.size;
    },
    get class() {
      return cn(
        toggleVariants({
          variant: context.variant || props.variant,
          size: context.size || props.size,
        }),
        "relative isolate min-w-max flex-1 shrink-0 rounded-md px-4 shadow-none focus:z-10 focus-visible:z-10 data-[variant=outline]:border-l-0 data-[variant=outline]:first-of-type:border-l",
        // A hover fill would read as a second, squarer selection, so hover only tints the text.
        context.sliding
          ? "hover:text-(--material-accent)"
          : "data-[pressed]:bg-muted data-[pressed]:text-foreground not-data-[pressed]:hover:text-(--material-accent)",
        props.class,
      );
    },
  });

  const selection = context.selection;
  let highlight: JSX.Element = null;
  if (selection) {
    let span!: HTMLSpanElement;
    highlight = (
      <span
        ref={span}
        data-selection-highlight=""
        data-on={selection.marker}
        data-sliding-indicator=""
        aria-hidden="true"
        class="glass glass-tint"
      />
    );
    trackHighlight(selection, span, item.pressed);
  }
  const inner = () => [highlight, <span {...{ [BALANCE_CONTENT]: "" }}>{content()}</span>];

  if (as)
    return (
      <Polymorphic {...merge(own, { as, defaultAs: "button" as ValidComponent })}>
        {inner()}
      </Polymorphic>
    );
  return <button {...own}>{inner()}</button>;
};

export { ToggleGroup, ToggleGroupItem };
