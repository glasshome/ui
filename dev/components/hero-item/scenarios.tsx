import { createSignal } from "solid-js";
import { CatalogItemSkeleton, HeroItem, Shelf } from "../../../src/solid";
import { Picture, Pro, WALLPAPER } from "../../catalog-pictures";
import { defineScenarios } from "../../harness/types";

const Wall = () => <img src={WALLPAPER} alt="" width="1600" height="1000" decoding="async" />;

const Featured = () => {
  const [opened, setOpened] = createSignal("nothing");
  return (
    <div class="w-full p-4 [--shelf-bleed:1rem]">
      <Shelf title="Featured">
        <HeroItem
          name="Weather"
          icon="lucide:cloud-sun"
          hue={212}
          line="The sky outside, hour by hour"
          badge={<Pro />}
          picture={<Picture of="weather" />}
          wallpaper={<Wall />}
          itemKey="glasshome/weather"
          onOpen={() => setOpened("Weather")}
        />
        <HeroItem
          name="Record player"
          icon="lucide:music"
          hue={338}
          line="A turntable for the speaker in any room"
          wallpaper={<Wall />}
          onOpen={() => setOpened("Record player")}
        />
        <CatalogItemSkeleton shape="hero" />
      </Shelf>
      <span data-out="">{opened()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "HeroItem",
  scenarios: [
    {
      id: "featured",
      title: "Two picked widgets on the home's wallpaper, one without a picture, one on its way",
      render: Featured,
      steps: [{ press: { role: "button", name: "Weather" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
