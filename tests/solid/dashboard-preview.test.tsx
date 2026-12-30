import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { afterEach, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { DashboardPreview, type DashboardPreviewTile } from "../../src/solid/dashboard-preview.js";
import { input } from "../harness/input";

afterEach(async () => {
  cleanup();
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

const tile = (over: Partial<DashboardPreviewTile>): DashboardPreviewTile => ({
  key: "t",
  x: 0,
  y: 0,
  w: 2,
  h: 2,
  icon: "lucide:clock",
  label: "Clock",
  ...over,
});

it("draws a render as an image and a widget without one as an icon tile", () => {
  const { container } = render(() => (
    <DashboardPreview
      columns={12}
      tiles={[
        tile({ key: "a", src: "/clock-2x2.webp" }),
        tile({ key: "b", x: 2, label: "Thermostat", description: "Heat and cool" }),
      ]}
    />
  ));
  const tiles = container.querySelectorAll('[data-slot="dashboard-preview-tile"]');
  expect(tiles).toHaveLength(2);
  expect(tiles[0]?.querySelector("img")?.getAttribute("src")).toBe("/clock-2x2.webp");
  const icon = tiles[1]?.querySelector('[data-slot="dashboard-preview-icon-tile"]');
  expect(icon?.textContent).toContain("Thermostat");
  expect(icon?.textContent).toContain("Heat and cool");
});

it("keeps a small icon tile to its name", () => {
  const { container } = render(() => (
    <DashboardPreview columns={12} tiles={[tile({ w: 2, h: 1, description: "Heat and cool" })]} />
  ));
  expect(container.textContent).not.toContain("Heat and cool");
});

it("places a tile at its lattice position and sizes the board to the rows it shows", () => {
  const { container } = render(() => (
    <DashboardPreview columns={12} maxRows={2} tiles={[tile({ x: 6, y: 0, w: 6, h: 4 })]} />
  ));
  const board = container.querySelector<HTMLElement>('[data-slot="dashboard-preview"]');
  const placed = container.querySelector<HTMLElement>('[data-slot="dashboard-preview-tile"]');
  expect(board?.style.aspectRatio).toBe("1256 / 156");
  expect(placed?.style.left).toMatch(/%$/);
  expect(Number.parseFloat(placed?.style.left ?? "")).toBeCloseTo(((6 * 106) / 1256) * 100, 3);
});

it("wraps the board in a well only when staged", () => {
  const staged = render(() => <DashboardPreview stage columns={4} tiles={[tile({})]} />);
  expect(staged.container.querySelector('[data-slot="dashboard-preview-stage"]')).not.toBeNull();
  cleanup();
  const bare = render(() => <DashboardPreview columns={4} tiles={[tile({})]} />);
  expect(bare.container.querySelector('[data-slot="dashboard-preview-stage"]')).toBeNull();
});

const glyphPx = (host: HTMLElement) => {
  const icon = host.querySelector('[data-slot="dashboard-preview-icon-tile"] [data-slot="icon"]');
  return Number.parseFloat(getComputedStyle(icon as Element).fontSize);
};
const labelShown = (host: HTMLElement) => {
  const name = host.querySelector('[data-slot="dashboard-preview-icon-tile-label"]');
  return getComputedStyle(name as Element).display !== "none";
};
const iconBoard = (width: number) => (
  <div style={{ width: `${width}px` }}>
    <DashboardPreview columns={12} tiles={[tile({ w: 3, h: 3 })]} />
  </div>
);

it("fills a small picture's icon tile with its glyph and leaves the name out", () => {
  const { container } = render(() => iconBoard(200));
  expect(labelShown(container)).toBe(false);
  expect(glyphPx(container)).toBeGreaterThan(12);
});

it("keeps a large picture's glyph and name as they were", () => {
  const { container } = render(() => iconBoard(800));
  expect(labelShown(container)).toBe(true);
  expect(glyphPx(container)).toBeCloseTo(32 * (800 / 1256), 0);
});

it("asks for each render at the share of the board its tile takes", () => {
  const { container } = render(() => (
    <DashboardPreview
      columns={12}
      boardWidth="min(90vw, 30rem)"
      tiles={[
        tile({ key: "a", w: 6, src: "/a.png", srcset: "/a-320.webp 320w, /a.png 816w" }),
        tile({ key: "b", x: 6, w: 6, src: "/b.png" }),
      ]}
    />
  ));
  const [withSet, without] = container.querySelectorAll("img");
  expect(withSet?.getAttribute("srcset")).toBe("/a-320.webp 320w, /a.png 816w");
  expect(withSet?.getAttribute("sizes")).toBe(
    `calc(min(90vw, 30rem) * ${((6 * 90 + 5 * 16) / 1256).toFixed(4)})`,
  );
  expect(without?.hasAttribute("srcset")).toBe(false);
  expect(without?.hasAttribute("sizes")).toBe(false);
});

it("takes the viewport as the board's width when none is given", () => {
  const { container } = render(() => (
    <DashboardPreview
      columns={12}
      tiles={[tile({ w: 12, src: "/a.png", srcset: "/a.png 816w" })]}
    />
  ));
  expect(container.querySelector("img")?.getAttribute("sizes")).toBe("calc(100vw * 1.0000)");
});

it("existing props render as before", () => {
  const { container } = render(() => (
    <DashboardPreview
      stage
      columns={12}
      maxRows={3}
      class="max-w-xl"
      tiles={[
        tile({ key: "a", w: 4, h: 3, src: "/a.png", srcset: "/a.png 816w" }),
        tile({ key: "b", x: 4, w: 2, h: 1, label: "Lock", icon: "lucide:lock" }),
      ]}
    />
  ));
  expect(container.innerHTML).toMatchInlineSnapshot(
    `"<div data-slot="dashboard-preview-stage" class="glass glass-sink [--glass-base:var(--input)] [--glass-light:0.04] flex justify-center rounded-xl p-3"><div data-slot="dashboard-preview" class="@container relative w-full overflow-hidden max-w-xl" style="aspect-ratio: 1256 / 242;"><div class="absolute inset-0" style="--dp-unit: calc(100cqw / 1256);"><div data-slot="dashboard-preview-tile" class="absolute" style="left: 0%; top: 0%; width: 32.4841%; height: 100%;"><img loading="lazy" decoding="async" class="block h-full w-full" src="/a.png" srcset="/a.png 816w" sizes="calc(100vw * 0.3248)" alt="Clock"></div><div data-slot="dashboard-preview-tile" class="absolute" style="left: 33.758%; top: 0%; width: 15.6051%; height: 28.9256%;"><div data-slot="dashboard-preview-icon-tile" class="glass glass-item [--glass-rim:0.3] [--glass-base:color-mix(in_srgb,var(--card)_var(--material-clarity),transparent)] [--_ink-corner:8px] text-muted-foreground flex h-full w-full items-center overflow-hidden justify-center" style="border-radius: calc(var(--dp-unit) * 20); gap: calc(var(--dp-unit) * 10); padding: calc(var(--dp-unit) * 12); --dp-glyph: calc(var(--dp-unit) * 22); --dp-glyph-fit: calc(var(--dp-unit) * 29.4);"><svg data-slot="icon" data-icon="lucide:lock" aria-hidden="true" fill="currentColor" viewBox="0 0 16 16" width="1em" height="1em" class="text-foreground/80 shrink-0 text-[length:var(--dp-glyph)] @max-[520px]:text-[length:var(--dp-glyph-fit)]"></svg><div data-slot="dashboard-preview-icon-tile-label" class="flex min-w-0 flex-col @max-[520px]:hidden" style="gap: calc(var(--dp-unit) * 4);"><span class="text-foreground/90 truncate font-medium" style="font-size: calc(var(--dp-unit) * 13);">Lock</span></div></div></div></div><!----></div></div>"`,
  );
});

const DOCK = { edge: "bottom", style: "floating" } as const;
const wide = (child: () => ReturnType<typeof DashboardPreview>) => (
  <div style={{ width: "600px" }}>{child()}</div>
);
const board = () => document.querySelector<HTMLElement>('[data-slot="dashboard-preview"]');
const dockControl = () => screen.getByRole("button", { name: "Dock" });

it("chip text is announced in a live region", () => {
  const [chip, setChip] = createSignal("Slide up");
  render(() => <DashboardPreview columns={12} tiles={[tile({})]} chip={chip()} />);
  const region = screen.getByRole("status");
  expect(region.textContent).toBe("Slide up");
  setChip("Left");
  flush();
  expect(screen.getByRole("status")).toBe(region);
  expect(region.textContent).toBe("Left");
});

it('dragging the dock past the left third calls onDockEdge("left")', async () => {
  const edges: string[] = [];
  let styled = 0;
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={DOCK}
        dockLabel="Dock"
        onDockEdge={(edge) => edges.push(edge)}
        onDockStyle={() => styled++}
      />
    )),
  );
  const frame = board()?.getBoundingClientRect() as DOMRect;
  const dock = dockControl().getBoundingClientRect();
  const x = frame.left + frame.width * 0.15 - (dock.left + dock.width / 2);
  await input.drag(dockControl(), { x, y: -frame.height / 3 }, 16);
  expect(edges).toEqual(["left"]);
  expect(styled).toBe(0);
});

it.each([
  { edge: "left", style: "floating" },
  { edge: "right", style: "fixed" },
  { edge: "bottom", style: "hidden" },
] as const)("a drag from the $style $edge dock lands on the third it ends over", async (start) => {
  const edges: string[] = [];
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={start}
        dockLabel="Dock"
        onDockEdge={(edge) => edges.push(edge)}
      />
    )),
  );
  for (const at of [0.15, 0.5, 0.85]) {
    const frame = board()?.getBoundingClientRect() as DOMRect;
    const dock = dockControl().getBoundingClientRect();
    const x = frame.left + frame.width * at - (dock.left + dock.width / 2);
    await input.drag(dockControl(), { x, y: -20 }, 16);
  }
  expect(edges).toEqual(["left", "bottom", "right"]);
});

it("a tap on the dock calls onDockStyle and moves no edge", async () => {
  const edges: string[] = [];
  let styled = 0;
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={DOCK}
        dockLabel="Dock"
        onDockEdge={(edge) => edges.push(edge)}
        onDockStyle={() => styled++}
      />
    )),
  );
  await input.press(dockControl());
  expect(styled).toBe(1);
  expect(edges).toEqual([]);
});

it("arrow keys on the focused dock move it to an edge, Enter and Space change its style", async () => {
  const edges: string[] = [];
  let styled = 0;
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={DOCK}
        dockLabel="Dock"
        onDockEdge={(edge) => edges.push(edge)}
        onDockStyle={() => styled++}
      />
    )),
  );
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(dockControl());
  await userEvent.keyboard("{ArrowLeft}{ArrowRight}{ArrowDown}{ArrowUp}");
  expect(edges).toEqual(["left", "right", "bottom"]);
  await userEvent.keyboard("{Enter} ");
  expect(styled).toBe(2);
});

const positioner = () =>
  document.querySelector<HTMLElement>('[data-slot="dashboard-preview-dock"]') as HTMLElement;
const centreOf = (el: Element) => {
  const box = el.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

it("a hidden dock leaves only its handle to press, a finger wide", async () => {
  let styled = 0;
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={{ edge: "bottom", style: "hidden" }}
        dockLabel="Dock"
        onDockEdge={() => {}}
        onDockStyle={() => styled++}
      />
    )),
  );
  const dock = positioner();
  expect(dock.getAttribute("aria-hidden")).toBe("true");
  expect(dock.hasAttribute("tabindex")).toBe(false);
  const at = centreOf(dock);
  expect(dock.contains(document.elementFromPoint(at.x, at.y))).toBe(false);
  const handle = dockControl();
  expect(handle.dataset.slot).toBe("dashboard-preview-dock-handle");
  expect(handle.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  await input.press(handle);
  expect(styled).toBe(1);
});

it.each(["bottom", "left", "right"] as const)(
  "the %s handle is 44 px across on a small copy",
  (edge) => {
    render(() => (
      <div style={{ width: "200px" }}>
        <DashboardPreview
          columns={12}
          tiles={[tile({ w: 12, h: 4 })]}
          dock={{ edge, style: "hidden" }}
          dockLabel="Dock"
          onDockStyle={() => {}}
        />
      </div>
    ));
    const box = dockControl().getBoundingClientRect();
    expect(edge === "bottom" ? box.height : box.width).toBeGreaterThanOrEqual(44);
  },
);

async function midDrag(by: { x: number; y: number }, look: () => void) {
  const from = centreOf(dockControl());
  await commands.mouse("move", from.x, from.y);
  await commands.mouse("down", from.x, from.y);
  await commands.mouse("move", from.x + by.x / 2, from.y + by.y / 2);
  await commands.mouse("move", from.x + by.x, from.y + by.y);
  look();
  await commands.mouse("up", from.x + by.x, from.y + by.y);
}

const zoneOpacity = () =>
  [...document.querySelectorAll('[data-slot="dashboard-preview-dock-zones"] > span')].map((zone) =>
    zone.classList.contains("opacity-100"),
  );

it("the three edge targets show only while a drag is live", async () => {
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={DOCK}
        dockLabel="Dock"
        onDockEdge={() => {}}
      />
    )),
  );
  const zones = document.querySelector('[data-slot="dashboard-preview-dock-zones"]');
  expect(zones?.getAttribute("aria-hidden")).toBe("true");
  expect(zoneOpacity()).toEqual([false, false, false]);
  let during: boolean[] = [];
  await midDrag({ x: -80, y: -40 }, () => {
    during = zoneOpacity();
  });
  expect(during).toEqual([true, true, true]);
  expect(zoneOpacity()).toEqual([false, false, false]);
});

it("with only onDockStyle, a drag leaves the pill in place and draws no targets", async () => {
  let styled = 0;
  render(() =>
    wide(() => (
      <DashboardPreview
        columns={12}
        tiles={[tile({ w: 12, h: 4 })]}
        dock={DOCK}
        dockLabel="Dock"
        onDockStyle={() => styled++}
      />
    )),
  );
  let transform = "unread";
  await midDrag({ x: -80, y: -40 }, () => {
    transform = positioner().style.transform;
  });
  expect(transform).toBe("");
  expect(document.querySelector('[data-slot="dashboard-preview-dock-zones"]')).toBeNull();
  expect(styled).toBe(0);
});

it.each(["floating", "hidden"] as const)(
  "a %s dock with no handler draws no handle and no drop zones",
  (style) => {
    const { container } = render(() => (
      <DashboardPreview columns={12} tiles={[tile({})]} dock={{ edge: "bottom", style }} />
    ));
    expect(container.querySelector('[data-slot="dashboard-preview-dock-handle"]')).toBeNull();
    expect(container.querySelector('[data-slot="dashboard-preview-dock-zones"]')).toBeNull();
  },
);

it("a dock with no handler is decoration", () => {
  const { container } = render(() => (
    <DashboardPreview columns={12} tiles={[tile({})]} dock={DOCK} dockLabel="Dock" />
  ));
  const dock = container.querySelector('[data-slot="dashboard-preview-dock"]');
  expect(dock?.getAttribute("aria-hidden")).toBe("true");
  expect(dock?.hasAttribute("tabindex")).toBe(false);
  expect(screen.queryByRole("button")).toBeNull();
});

const MOTION = {
  appear: { transform: "translateY(24px)", duration: 300, easing: "ease-out" },
  leave: { transform: "scale(0)", duration: 250, easing: "ease-in" },
  marker: "glass" as const,
};
const animated = () =>
  [
    ...document.querySelectorAll(
      '[data-slot="dashboard-preview-tile"], [data-slot="dashboard-preview-marker"]',
    ),
  ].flatMap((el) => el.getAnimations());

function playable(still = false) {
  const [token, setToken] = createSignal(0);
  render(() => (
    <DashboardPreview
      columns={12}
      still={still}
      tiles={[tile({ key: "a" }), tile({ key: "b", x: 2 })]}
      play={{ ...MOTION, token: token() }}
    />
  ));
  flush();
  return () => {
    setToken(token() + 1);
    flush();
  };
}

it("a token change plays the motion once, and mount does not", () => {
  const replay = playable();
  expect(animated()).toEqual([]);
  replay();
  const running = animated();
  expect(running).toHaveLength(3);
  expect(running.every((a) => a.playState === "running")).toBe(true);
  cleanup();
  expect(running.every((a) => a.playState === "idle")).toBe(true);
});

it("a token change mid-play cancels the first run and starts the next", () => {
  const replay = playable();
  replay();
  const first = animated();
  expect(first).toHaveLength(3);
  replay();
  expect(first.every((a) => a.playState === "idle")).toBe(true);
  const second = animated();
  expect(second).toHaveLength(3);
  expect(second.every((a) => a.playState === "running")).toBe(true);
});

it("a still copy and reduced motion play nothing", async () => {
  playable(true)();
  expect(animated()).toEqual([]);
  cleanup();
  await commands.emulateMedia({ reducedMotion: "reduce" });
  playable()();
  expect(animated()).toEqual([]);
});

it("still renders no animation class", () => {
  const props = {
    columns: 12,
    tiles: [tile({})],
    chip: "Left",
    dock: { edge: "left", style: "hidden" } as const,
    dockLabel: "Dock",
    onDockEdge: () => {},
    play: { ...MOTION, token: 0 },
  };
  const moving = () => document.querySelectorAll('[class*="animate-"], [class*="transition"]');
  render(() => <DashboardPreview {...props} />);
  expect(moving().length).toBeGreaterThan(0);
  cleanup();
  render(() => <DashboardPreview {...props} still />);
  expect(moving()).toHaveLength(0);
  expect(screen.getByRole("status").textContent).toBe("Left");
});

it("scopes material, night and wallpaper on its own wrapper", () => {
  render(() => (
    <DashboardPreview
      columns={12}
      tiles={[tile({})]}
      material={{ v: 1, preset: "frost" }}
      blurMode="none"
      mode="night"
      wallpaper={'/wall "a".jpg'}
    />
  ));
  const wrapper = board() as HTMLElement;
  expect(wrapper.classList.contains("dark")).toBe(true);
  expect(wrapper.style.getPropertyValue("--material-blur")).toBe("0px");
  expect(wrapper.style.backgroundImage).toContain("wall");
});

it("draws the sun slot over the boxes", () => {
  render(() => (
    <DashboardPreview columns={12} tiles={[tile({})]} sun={<button type="button">Sun</button>} />
  ));
  expect(board()?.querySelector('[data-slot="dashboard-preview-sun"]')?.textContent).toBe("Sun");
});

it("rows fixes the board's height whatever the boxes use", () => {
  render(() => (
    <DashboardPreview columns={12} rows={4} tiles={[tile({ h: 1 }), tile({ key: "b", y: 6 })]} />
  ));
  expect(board()?.style.aspectRatio).toBe("1256 / 328");
});

it("a backdrop sits behind the boxes and frames them like a wallpaper", () => {
  render(() => (
    <DashboardPreview columns={12} tiles={[tile({})]} backdrop={<div data-testid="wall" />} />
  ));
  const wall = screen.getByTestId("wall");
  const root = board() as HTMLElement;
  const layer = wall.parentElement as HTMLElement;
  expect(layer.getAttribute("data-slot")).toBe("dashboard-preview-backdrop");
  expect(layer.getBoundingClientRect().width).toBeCloseTo(root.getBoundingClientRect().width, 0);
  expect(root.firstElementChild).toBe(layer);
  const box = root.querySelector('[data-slot="dashboard-preview-tile"]') as HTMLElement;
  expect(box.getBoundingClientRect().left).toBeGreaterThan(root.getBoundingClientRect().left);
});
