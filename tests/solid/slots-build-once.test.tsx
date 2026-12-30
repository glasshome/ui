import { cleanup, render } from "@solidjs/testing-library";
import { type JSX } from "@solidjs/web";
import { afterEach, describe, expect, it } from "vitest";

import { type EntityDataAdapter, EntityDataContext } from "../../src/solid/entity-data.js";
import * as ui from "../../src/solid/index.js";

afterEach(cleanup);

// A slot read twice builds its JSX twice; under SSR hydration the first build claims
// keys the server never emitted, and a Dynamic inside it throws.

const SOURCES = import.meta.glob<string>("../../src/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
});
const sourceKey = (file: string) => {
  const parts: string[] = ["..", "..", "src"];
  for (const part of `solid/${file}`.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== ".") parts.push(part);
  }
  return parts.join("/");
};
const read = (file: string) => SOURCES[sourceKey(file)] ?? "";
const moduleFile = (base: string) =>
  [`${base}.tsx`, `${base}.ts`].find((file) => sourceKey(file) in SOURCES) ?? `${base}.tsx`;

/** A module's source with every barrel it re-exports from inlined. */
function sourceOf(file: string): string {
  const source = read(file);
  const dir = file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ".";
  const reexported = [...source.matchAll(/from\s*"\.\/([^"]+)\.js"/g)].map(([, base]) =>
    sourceOf(moduleFile(dir === "." ? (base ?? "") : `${dir}/${base ?? ""}`)),
  );
  return [source, ...reexported].join("\n");
}

/** Export name to the source file index.ts re-exports it from. */
function exportFiles(): Map<string, string> {
  const files = new Map<string, string>();
  for (const block of read("index.ts").matchAll(
    /export\s*(?:type\s*)?\{([^}]*)\}\s*from\s*"((?:\.\.?\/)[^"]+)\.js"/g,
  )) {
    const [, names = "", file = ""] = block;
    for (const entry of names.split(",")) {
      const name = entry
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)
        .pop();
      if (name) files.set(name, moduleFile(file));
    }
  }
  return files;
}

/** Prop names a source file types as JSX (directly or through a local alias of JSX.Element). */
function jsxPropNames(file: string): Set<string> {
  const source = sourceOf(file);
  const jsx = ["JSX\\.Element"];
  for (const [, alias] of source.matchAll(/type\s+(\w+)\s*=\s*[^;]*JSX\.Element[^;]*;/g)) {
    if (alias) jsx.push(`\\b${alias}\\b`);
  }
  const typed = new RegExp(`^\\s*(\\w+)\\??:\\s*[^;\\n]*(?:${jsx.join("|")})`, "gm");
  return new Set([...source.matchAll(typed)].map(([, name]) => name ?? ""));
}

type Fixture = {
  props?: Record<string, unknown>;
  wrap?: (child: () => JSX.Element) => JSX.Element;
  /** Names the file types as JSX elsewhere but this component takes as data. */
  notSlots?: Record<string, string>;
};

const noop = () => {};
const adapter: EntityDataAdapter = {
  entityIdsByDomain: () => ({}),
  useEntities: () => () => [],
  getEntityView: () => undefined,
  useAreas: () => () => [],
};

const inside =
  (Root: (p: Record<string, unknown>) => JSX.Element, props: Record<string, unknown> = {}) =>
  (child: () => JSX.Element) => <Root {...props}>{child()}</Root>;

const inDialog = inside(ui.Dialog as never, { open: true });
const inAlertDialog = inside(ui.AlertDialog as never, { open: true });
const inResponsive = inside(ui.ResponsiveDialog as never, { open: true });
const inPopover = inside(ui.Popover as never, { open: true });
const inHoverCard = inside(ui.HoverCard as never, { open: true });
const inTooltip = inside(ui.Tooltip as never, { open: true });
const inCollapsible = inside(ui.Collapsible as never, { open: true });
const inCarousel = inside(ui.Carousel as never);
const inAvatar = inside(ui.Avatar as never);
const inTabs = inside(ui.Tabs as never, { value: "a" });
const inToggleGroup = inside(ui.ToggleGroup as never, { value: "a" });
const inRadioGroup = inside(ui.RadioGroup as never, { value: "a" });
const inOptionGroup = inside(ui.OptionCardGroup as never, { value: "a", onChange: noop });
const inGlyphGroup = inside(ui.GlyphTileGroup as never, {
  value: null,
  onChange: noop,
  "aria-label": "Tiles",
});
const inFaceGroup = inside(ui.FaceToggleGroup as never, {
  value: [],
  onChange: noop,
  "aria-label": "Faces",
});
const inEntityData = (child: () => JSX.Element) => (
  <EntityDataContext value={adapter}>{child()}</EntityDataContext>
);
const inAccordionItem = (child: () => JSX.Element) => (
  <ui.Accordion defaultValue={["a"]}>
    <ui.AccordionItem value="a">{child()}</ui.AccordionItem>
  </ui.Accordion>
);
const inDropdown = inside(ui.DropdownMenu as never, { open: true });
const inDropdownContent = (child: () => JSX.Element) => (
  <ui.DropdownMenu open>
    <ui.DropdownMenuContent>{child()}</ui.DropdownMenuContent>
  </ui.DropdownMenu>
);
const inDropdownGroup = (child: () => JSX.Element) =>
  inDropdownContent(() => <ui.DropdownMenuGroup>{child()}</ui.DropdownMenuGroup>);
const inDropdownRadio = (child: () => JSX.Element) =>
  inDropdownContent(() => (
    <ui.DropdownMenuRadioGroup value="a">{child()}</ui.DropdownMenuRadioGroup>
  ));
const inContextMenu = inside(ui.ContextMenu as never);
const inContextContent = (child: () => JSX.Element) => (
  <ui.ContextMenu>
    <ui.ContextMenuContent>{child()}</ui.ContextMenuContent>
  </ui.ContextMenu>
);

const head = { icon: "lucide:check", title: "Title" };
const widget = { scope: "glasshome", name: "clock" };

/** Context and required data a component needs to mount at all; everything else mounts bare. */
const FIXTURES: Record<string, Fixture> = {
  ConfirmDialog: {
    props: {
      open: true,
      icon: "lucide:trash-2",
      title: "Remove it?",
      line: "Gone.",
      actionLabel: "Remove",
      onConfirm: noop,
      onOpenChange: noop,
    },
  },
  AccordionItem: { wrap: inside(ui.Accordion as never), props: { value: "a" } },
  AccordionTrigger: { wrap: inAccordionItem },
  AccordionContent: { wrap: inAccordionItem },
  AlertDialogAction: { wrap: inAlertDialog },
  AlertDialogCancel: { wrap: inAlertDialog },
  AlertDialogContent: { wrap: inAlertDialog },
  AlertDialogHead: { wrap: inAlertDialog, props: { ...head, line: "One line." } },
  AreaChart: { props: { data: [] } },
  AreaPicker: { wrap: inEntityData, props: { value: "", onChange: noop } },
  AvatarFallback: { wrap: inAvatar },
  AvatarImage: { wrap: inAvatar },
  BarList: { props: { items: [] } },
  CarouselContent: { wrap: inCarousel },
  CarouselDots: { wrap: inCarousel },
  CarouselItem: { wrap: inCarousel },
  CollapsibleContent: { wrap: inCollapsible },
  CreatorRow: { props: { name: "mira" } },
  InfoStrip: { props: { "aria-label": "Facts", items: [] } },
  PreviewStage: { props: { "aria-label": "Preview" } },
  WidgetStage: {
    props: { sizes: [] },
    notSlots: { picture: "a field of a size, built once per size" },
  },
  CollapsibleTrigger: { wrap: inCollapsible },
  ContextMenuContent: { wrap: inContextMenu },
  ContextMenuItem: { wrap: inContextContent },
  ContextMenuTrigger: { wrap: inContextMenu },
  DashboardPreview: { props: { columns: 12, tiles: [] } },
  DialogClose: { wrap: inDialog },
  DialogContent: { wrap: inDialog },
  DialogHead: { wrap: inDialog, props: head },
  Dock: { props: { items: [] } },
  DockedPanel: { props: { open: true } },
  DropdownMenuContent: { wrap: inDropdown },
  DropdownMenuGroup: { wrap: inDropdownContent },
  DropdownMenuItem: { wrap: inDropdownContent },
  DropdownMenuLabel: { wrap: inDropdownGroup },
  DropdownMenuRadioGroup: { wrap: inDropdownContent },
  DropdownMenuRadioItem: { wrap: inDropdownRadio, props: { value: "a" } },
  DropdownMenuTrigger: { wrap: inDropdown },
  EntitySelector: {
    wrap: inEntityData,
    props: { domain: "light", value: [], onChange: noop },
  },
  HoverCardContent: { wrap: inHoverCard },
  HoverCardTrigger: { wrap: inHoverCard },
  IconPicker: { props: { value: "", onChange: noop } },
  MediaTile: {
    props: {
      item: { id: "a", mimeType: "image/png", width: 1, height: 1, size: 1, usedBy: 0 },
      thumbUrl: "/t",
      label: "l",
      broken: false,
      onSelect: noop,
      onBroken: noop,
    },
  },
  OptionCard: { wrap: inOptionGroup, props: { value: "a", title: "t" } },
  OptionChoice: {
    wrap: (child) =>
      inOptionGroup(() => (
        <ui.OptionCard value="a" title="t" subValue="b" onSubChange={noop}>
          {child()}
        </ui.OptionCard>
      )),
    props: { value: "b", label: "l" },
  },
  PopoverContent: { wrap: inPopover },
  PopoverTrigger: { wrap: inPopover },
  PreviewTile: { wrap: inRadioGroup, props: { value: "a", label: "l" } },
  PreviewTileAction: { props: { label: "More", icon: "lucide:plus" } },
  SlotButton: { props: { "aria-label": "Slot" } },
  FaceToggle: { wrap: inFaceGroup, props: { id: "a", name: "A", kind: "person" } },
  Face: {
    props: { name: "A" },
    notSlots: {
      name: "text",
      initial: "text",
      color: "a colour",
      icon: "an icon name",
      size: "a number",
    },
  },
  IconTile: {
    props: { icon: "lucide:eye", label: "A" },
    notSlots: { icon: "an icon name", label: "text", mark: "a mark name" },
  },
  FaceToggleGroup: { props: { value: [], onChange: noop, "aria-label": "Faces" } },
  LimitMeter: {
    props: {
      label: "Files",
      used: 1,
      limit: 2,
      max: 4,
      limitLabel: "Limit",
      maxLabel: "Max",
      step: 1,
      format: String,
      onLimit: noop,
    },
    notSlots: {
      label: "text",
      icon: "an icon name",
      used: "a number",
      limit: "a number",
      max: "a number",
      maxLabel: "text",
      step: "a number",
      format: "a function",
      onLimit: "a callback",
    },
  },
  ConnectionLine: {
    props: {
      state: "connected",
      start: { icon: "lucide:house", label: "A" },
      end: { icon: "lucide:house", label: "B" },
      pressLabel: "Link",
    },
    notSlots: {
      state: "a state name",
      start: "an icon and label",
      end: "an icon and label",
      pressLabel: "text",
    },
  },
  ListTriad: { props: { state: "loaded" } },
  GlyphTile: { wrap: inGlyphGroup, props: { value: "a", icon: "lucide:plus", label: "A" } },
  GlyphTileGroup: { props: { value: null, onChange: noop, "aria-label": "Tiles" } },
  RadioGroupItem: { wrap: inRadioGroup, props: { value: "a" } },
  RangeToggle: { props: { value: 7, onChange: noop } },
  ResponsiveDialogClose: { wrap: inResponsive },
  ResponsiveDialogContent: { wrap: inResponsive },
  ResponsiveDialogHead: { wrap: inResponsive, props: head },
  SchemaForm: { props: { schema: { type: "object", properties: {} }, data: {}, onChange: noop } },
  Select: { props: { options: [], value: undefined, onChange: noop } },
  StackedBar: { props: { segments: [] } },
  TableFilterSelect: {
    props: { options: [], value: "", onChange: noop, label: (v: string) => v, "aria-label": "a" },
    notSlots: { label: "a render function, called once per option" },
  },
  TabsContent: { wrap: inTabs, props: { value: "a" } },
  TabsList: { wrap: inTabs },
  TabsTrigger: { wrap: inTabs, props: { value: "a" } },
  Term: { props: { term: { icon: "lucide:cloud", title: "Hub account", line: "l" } } },
  ToggleGroupItem: { wrap: inToggleGroup, props: { value: "a" } },
  TooltipContent: { wrap: inTooltip },
  TooltipTrigger: { wrap: inTooltip },
  WidgetIdentity: { props: { widget } },
  WidgetMeta: { props: { widget } },
};

/** Exports that cannot be mounted as a component here, each with why. */
const SKIPPED: Record<string, string> = {};

const isComponent = ([name, value]: [string, unknown]) =>
  /^[A-Z]/.test(name) &&
  typeof value === "function" &&
  !/^class\b/.test(Function.prototype.toString.call(value));

const files = exportFiles();
const components = Object.entries(ui).filter(isComponent) as [
  string,
  (props: Record<string, unknown>) => JSX.Element,
][];
const mounted = components.filter(([name]) => !(name in SKIPPED));

function slotsOf(name: string): string[] {
  const file = files.get(name);
  if (!file) throw new Error(`${name} is not re-exported from a file index.ts names`);
  const notSlots = FIXTURES[name]?.notSlots ?? {};
  return [...new Set(["children", ...jsxPropNames(file)])].filter((slot) => !(slot in notSlots));
}

function mountWith(
  name: string,
  Component: (p: Record<string, unknown>) => JSX.Element,
  slot: string,
) {
  const fixture = FIXTURES[name] ?? {};
  let built = 0;
  const props = { ...fixture.props };
  Object.defineProperty(props, slot, {
    enumerable: true,
    get: () => {
      built++;
      return <span data-testid="slot-probe" />;
    },
  });
  const view = () => <Component {...props} />;
  render(() => (fixture.wrap ? fixture.wrap(view) : view()));
  return built;
}

describe("slot props build once", { shuffle: false }, () => {
  it("discovers every exported component, or skips it with a reason", () => {
    expect(mounted.length).toBeGreaterThan(150);
    const exported = new Set(components.map(([name]) => name));
    const stale = [...Object.keys(FIXTURES), ...Object.keys(SKIPPED)].filter(
      (n) => !exported.has(n),
    );
    expect(stale).toEqual([]);
  });

  const reached = new Set<string>();

  it.each(mounted.map(([name, Component]) => [name, Component] as const))(
    "%s",
    (name, Component) => {
      const twice: string[] = [];
      for (const slot of slotsOf(name)) {
        const built = mountWith(name, Component, slot);
        cleanup();
        if (built === 1) reached.add(name);
        if (built > 1) twice.push(`${slot} built ${built} times`);
      }
      expect(twice).toEqual([]);
    },
  );

  // Slotless components (charts, skeletons, inputs) and parts closed in their fixture read
  // no slot; the floor keeps the harness from going quietly vacuous.
  it("reaches a slot in most components", () => {
    // test-change-ok the floor drops with the 58 dead families and parts that left the barrel
    expect(reached.size).toBeGreaterThanOrEqual(159);
  });
});
