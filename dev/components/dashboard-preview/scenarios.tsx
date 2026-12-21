import { createSignal } from "solid-js";
import { Button, DashboardPreview, type DashboardPreviewDock, Icon } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const TILES = [
  { key: "clock", x: 0, y: 0, w: 4, h: 2, icon: "lucide:clock", label: "Clock" },
  { key: "weather", x: 4, y: 0, w: 2, h: 2, icon: "lucide:cloud-sun", label: "Weather" },
  { key: "light", x: 6, y: 0, w: 2, h: 2, icon: "lucide:lightbulb", label: "Light" },
  { key: "media", x: 0, y: 2, w: 4, h: 2, icon: "lucide:music", label: "Media" },
  { key: "lock", x: 4, y: 2, w: 2, h: 2, icon: "lucide:lock", label: "Lock" },
  { key: "thermo", x: 6, y: 2, w: 2, h: 2, icon: "lucide:thermometer", label: "Thermostat" },
];

const WALL = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 5"><linearGradient id="g" x2="1" y2="1"><stop stop-color="#1e3a5f"/><stop offset="1" stop-color="#3b2a52"/></linearGradient><rect width="8" height="5" fill="url(#g)"/></svg>',
)}`;

const MOTION = {
  appear: { transform: "translateY(24px)", duration: 300, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
  leave: { transform: "scale(0)", duration: 250, easing: "ease-in" },
  marker: "glass" as const,
};

const NEXT_STYLE = { floating: "fixed", fixed: "hidden", hidden: "floating" } as const;
const WORD = {
  floating: "Floating",
  fixed: "Fixed",
  hidden: "Hidden",
  bottom: "Bottom",
  left: "Left",
  right: "Right",
} as const;

const Copy = () => {
  const [dock, setDock] = createSignal<DashboardPreviewDock>({ edge: "bottom", style: "floating" });
  const [chip, setChip] = createSignal("");
  const [token, setToken] = createSignal(0);
  return (
    <div
      class="flex w-full max-w-[480px] flex-col gap-3 p-4"
      data-edge={dock().edge}
      data-dock={dock().style}
      data-token={token()}
    >
      <DashboardPreview
        columns={8}
        tiles={TILES}
        class="rounded-2xl"
        wallpaper={WALL}
        material={{ v: 1, preset: "frost" }}
        mode="night"
        dock={dock()}
        dockLabel="Dock"
        onDockStyle={() => {
          const style = NEXT_STYLE[dock().style];
          setDock({ ...dock(), style });
          setChip(WORD[style]);
        }}
        onDockEdge={(edge) => {
          setDock({ ...dock(), edge });
          setChip(WORD[edge]);
        }}
        chip={chip()}
        sun={
          <Button size="icon" variant="outline" aria-label="Day, night or auto">
            <Icon icon="lucide:moon" width="18" height="18" />
          </Button>
        }
        play={{ ...MOTION, token: token() }}
      />
      <Button variant="outline" class="self-start" onClick={() => setToken(token() + 1)}>
        Replay
      </Button>
    </div>
  );
};

const Backdrop = () => {
  const [style, setStyle] = createSignal<DashboardPreviewDock["style"]>("floating");
  const [chip, setChip] = createSignal("");
  return (
    <div class="w-full max-w-[480px] p-4">
      <DashboardPreview
        columns={8}
        rows={5}
        tiles={TILES}
        class="rounded-2xl"
        backdrop={<div class="from-primary/40 to-accent/40 bg-linear-to-br" />}
        dock={{ edge: "bottom", style: style() }}
        dockLabel="Dock"
        onDockStyle={() => {
          const next = NEXT_STYLE[style()];
          setStyle(next);
          setChip(WORD[next]);
        }}
        chip={chip()}
      />
    </div>
  );
};

const dockButton = { role: "button", name: "Dock" };
const tap = { ...dockButton, by: { x: 3, y: 0 }, stepMs: 16 };

export default defineScenarios({
  component: "DashboardPreview",
  scenarios: [
    {
      id: "dock-tap",
      title:
        "A tap on the dock, a finger's wobble within the slop, changes its style: fixed, then hidden",
      render: () => <Copy />,
      steps: [{ drag: tap }, { drag: tap }],
    },
    {
      id: "dock-drag",
      title: "Dragging the dock past the left third of the copy moves it to the left edge",
      render: () => <Copy />,
      steps: [{ drag: { ...dockButton, by: { x: -200, y: -60 }, stepMs: 16 } }],
    },
    {
      id: "dock-keys",
      title: "Arrow keys move the focused dock to an edge, Enter changes its style",
      render: () => <Copy />,
      steps: [
        { key: "Tab" },
        { key: "ArrowLeft" },
        { key: "ArrowRight" },
        { key: "ArrowDown" },
        { key: "Enter" },
      ],
      keyboard: [
        { key: "Tab" },
        { key: "ArrowLeft" },
        { key: "ArrowRight" },
        { key: "ArrowDown" },
        { key: "Enter" },
      ],
    },
    {
      id: "replay",
      title: "Replay plays leave, then appear across the boxes, then the drop marker",
      render: () => <Copy />,
      steps: [{ press: { role: "button", name: "Replay" } }],
    },
    {
      id: "still",
      title: "A still thumbnail: night, frost, wallpaper and a dock, no motion and no touches",
      render: () => (
        <div class="w-full max-w-[480px] p-4">
          <DashboardPreview
            still
            columns={8}
            tiles={TILES}
            class="rounded-2xl"
            wallpaper={WALL}
            material={{ v: 1, preset: "frost" }}
            blurMode="none"
            mode="night"
            dock={{ edge: "left", style: "fixed" }}
            chip="Blur off"
          />
        </div>
      ),
    },
    {
      id: "backdrop",
      title: "A fixed shape over a drawn backdrop, framed like a wallpaper; its dock takes a tap",
      render: () => <Backdrop />,
      steps: [{ drag: tap }],
    },
  ],
});
