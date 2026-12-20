import { createSignal } from "solid-js";
import { GlyphTile, GlyphTileGroup } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const ROOMS = [
  { name: "Garage", icon: "lucide:car" },
  { name: "Kitchen", icon: "lucide:cooking-pot" },
  { name: "Bedroom", icon: "lucide:bed" },
  { name: "Office", icon: "lucide:monitor" },
];

const Rooms = () => {
  const [value, setValue] = createSignal<string | null>("Kitchen");
  return (
    <GlyphTileGroup aria-label="Room" value={value()} onChange={setValue} class="w-96">
      {ROOMS.map((room) => (
        <GlyphTile value={room.name} icon={room.icon} label={room.name} badge="lucide:check" />
      ))}
    </GlyphTileGroup>
  );
};

const MODES = [
  { name: "Day", icon: "lucide:sun" },
  { name: "Night", icon: "lucide:moon" },
  { name: "Auto", icon: "lucide:sun-moon" },
];

const FiveFilled = () => {
  const [value, setValue] = createSignal<string | null>("Kitchen");
  return (
    <div class="w-96">
      <GlyphTileGroup fill aria-label="Room" value={value()} onChange={setValue}>
        {[...ROOMS, { name: "Hallway", icon: "lucide:door-open" }].map((room) => (
          <GlyphTile value={room.name} icon={room.icon} label={room.name} />
        ))}
      </GlyphTileGroup>
    </div>
  );
};

const Required = () => {
  const [value, setValue] = createSignal<string | null>("Night");
  return (
    <GlyphTileGroup required aria-label="Mode" value={value()} onChange={setValue} class="w-96">
      {MODES.map((mode) => (
        <GlyphTile value={mode.name} icon={mode.icon} label={mode.name} />
      ))}
    </GlyphTileGroup>
  );
};

const Reason = () => {
  const [value, setValue] = createSignal<string | null>("Day");
  return (
    <GlyphTileGroup
      aria-label="Edge"
      value={value()}
      onChange={setValue}
      reason="Widgets show up without moving."
      class="w-96"
    >
      {MODES.map((mode) => (
        <GlyphTile value={mode.name} icon={mode.icon} label={mode.name} />
      ))}
    </GlyphTileGroup>
  );
};

const tile = (name: string) => ({ press: { role: "button", name } });

export default defineScenarios({
  component: "GlyphTile",
  scenarios: [
    { id: "default", title: "Four rooms, Kitchen picked", render: Rooms },
    {
      id: "press",
      title: "A press moves the pick, a second press clears it",
      render: Rooms,
      steps: [tile("Office"), tile("Office")],
      keyboard: [{ key: "Tab" }, { key: "End" }, { key: "Enter" }, { key: " " }],
    },
    {
      id: "keyboard-nav",
      title: "Arrow keys move between rooms without picking",
      render: Rooms,
      steps: [tile("Garage"), { key: "ArrowRight" }, { key: "ArrowLeft" }, { key: "ArrowLeft" }],
      keyboard: [
        { key: "Tab" },
        { key: "Home" },
        { key: "Enter" },
        { key: "ArrowRight" },
        { key: "ArrowLeft" },
        { key: "ArrowLeft" },
      ],
    },
    { id: "fill-five", title: "Five rooms share one row", render: FiveFilled },
    {
      id: "required",
      title: "A second press keeps the pick",
      render: Required,
      steps: [tile("Night"), tile("Auto")],
      keyboard: [{ key: "Tab" }, { key: "Enter" }, { key: "ArrowRight" }, { key: "Enter" }],
    },
    {
      id: "reason",
      title: "Greyed with a line under it, still pickable",
      render: Reason,
      steps: [tile("Auto")],
    },
    {
      id: "in-shadow-root",
      title: "Inside a closed shadow root",
      render: Rooms,
      within: "shadow-root",
      steps: [tile("Office")],
    },
  ],
});
