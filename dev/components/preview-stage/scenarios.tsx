import { createSignal } from "solid-js";
import { PreviewStage, type StageMode, ToggleGroup, ToggleGroupItem } from "../../../src/solid";
import { WALLPAPER } from "../../catalog-pictures";
import { defineScenarios } from "../../harness/types";

const Wall = () => <img src={WALLPAPER} alt="" width="1600" height="1000" decoding="async" />;

const Board = () => {
  const [mode, setMode] = createSignal<StageMode>("night");
  const [screen, setScreen] = createSignal("Tablet");
  return (
    <PreviewStage
      class="h-96 w-full"
      aria-label="Evening at home"
      wallpaper={<Wall />}
      mode={mode()}
      onModeChange={setMode}
      modeLabel={mode() === "night" ? "See it by day" : "See it at night"}
      controls={
        <ToggleGroup aria-label="Screen" value={screen()} onChange={(at) => at && setScreen(at)}>
          <ToggleGroupItem value="Phone">Phone</ToggleGroupItem>
          <ToggleGroupItem value="Tablet">Tablet</ToggleGroupItem>
        </ToggleGroup>
      }
    >
      <div
        data-preview={screen()}
        class={
          screen() === "Phone"
            ? "h-160 w-56 rounded-xl bg-white/30"
            : "aspect-3/2 w-[min(100cqw,150cqh)] rounded-xl bg-white/30"
        }
      />
    </PreviewStage>
  );
};

const Plain = () => (
  <PreviewStage class="h-80 w-full" aria-label="Paper">
    <div data-preview="Paper" class="bg-muted aspect-square w-[min(100cqw,100cqh)] rounded-xl" />
  </PreviewStage>
);

export default defineScenarios({
  component: "PreviewStage",
  scenarios: [
    {
      id: "board",
      title: "A dashboard on the home's wallpaper, by night and by day, on a tablet and a phone",
      render: Board,
      steps: [
        { press: { role: "button", name: "See it by day" } },
        { press: { role: "button", name: "Phone" } },
      ],
      keyboard: [
        { key: "Tab" },
        { key: "Enter" },
        { key: "Tab" },
        { key: "ArrowLeft" },
        { key: "Enter" },
      ],
    },
    { id: "plain", title: "A preview alone, with nothing round it", render: Plain },
  ],
});
