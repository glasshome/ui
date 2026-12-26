import { createSignal } from "solid-js";
import { type StageMode, WidgetStage } from "../../../src/solid";
import { WALLPAPER } from "../../catalog-pictures";
import { STAGE_SIZES } from "../../stage-pictures";
import { defineScenarios } from "../../harness/types";

const Wall = () => <img src={WALLPAPER} alt="" width="1600" height="1000" decoding="async" />;

const Sizes = () => {
  const [mode, setMode] = createSignal<StageMode>("night");
  return (
    <WidgetStage
      class="h-80 w-full"
      aria-label="Sizes"
      sizes={STAGE_SIZES}
      wallpaper={<Wall />}
      mode={mode()}
      onModeChange={setMode}
      modeLabel={mode() === "night" ? "See it by day" : "See it at night"}
      dotsLabel={(index, count) => `Size ${index} of ${count}`}
    />
  );
};

const Single = () => (
  <WidgetStage
    class="h-80 w-full"
    aria-label="Sizes"
    sizes={STAGE_SIZES.slice(0, 1)}
    wallpaper={<Wall />}
  />
);

export default defineScenarios({
  component: "WidgetStage",
  scenarios: [
    {
      id: "sizes",
      title: "A light widget's three sizes on the home's wallpaper, by night and by day",
      render: Sizes,
      steps: [
        { press: { role: "button", name: "See it by day" } },
        { press: { role: "tab", name: "Size 2 of 3" } },
      ],
      keyboard: [{ key: "Tab" }, { key: "Enter" }, { key: "Tab" }, { key: "ArrowRight" }],
    },
    { id: "single", title: "A widget with one size and one picture", render: Single },
  ],
});
