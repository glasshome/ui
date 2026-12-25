import { createSignal } from "solid-js";
import { CatalogItem, CatalogItemSkeleton } from "../../../src/solid";
import { LONG_NAME, Official, Picture, Pro } from "../../catalog-pictures";
import { defineScenarios } from "../../harness/types";

const BROKEN = "data:image/png;base64,AA==";

const Items = () => {
  const [opened, setOpened] = createSignal("nothing");
  return (
    <div class="flex w-180 max-w-full flex-wrap items-start gap-4">
      <div class="w-41">
        <CatalogItem
          name="Weather"
          icon="lucide:cloud-sun"
          hue={212}
          by={<Official />}
          badge={<Pro />}
          picture={<Picture of="weather" />}
          itemKey="glasshome/weather"
          onOpen={() => setOpened("Weather")}
        />
      </div>
      <div class="w-41">
        <CatalogItem
          name={LONG_NAME}
          icon="lucide:clock"
          hue={262}
          by="by mira"
          picture={<Picture of="clock" />}
          onOpen={() => setOpened("the long one")}
        />
      </div>
      <div class="w-41">
        <CatalogItem
          name="Front door"
          icon="lucide:lock"
          hue={188}
          by="by jonas"
          picture={<img src={BROKEN} alt="" width="816" height="480" />}
          onOpen={() => setOpened("Front door")}
        />
      </div>
      <div class="w-41">
        <CatalogItemSkeleton />
      </div>
      <span data-out="">{opened()}</span>
    </div>
  );
};

const Ranked = () => {
  const [opened, setOpened] = createSignal("nothing");
  return (
    <div class="flex w-80 max-w-full flex-col">
      <CatalogItem
        shape="rank"
        rank={1}
        name="Light"
        icon="lucide:lightbulb"
        hue={42}
        by={<Official />}
        badge={<Pro />}
        picture={<Picture of="light" />}
        onOpen={() => setOpened("Light")}
      />
      <CatalogItem
        shape="rank"
        rank={2}
        name="Record player"
        icon="lucide:music"
        hue={338}
        by="by mira"
        onOpen={() => setOpened("Record player")}
      />
      <CatalogItemSkeleton shape="rank" />
      <span data-out="">{opened()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "CatalogItem",
  scenarios: [
    {
      id: "items",
      title:
        "A widget with its picture, one with a long name, one whose picture failed, one on its way",
      render: Items,
      steps: [{ press: { role: "button", name: "Weather" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "rank",
      title: "Ranked rows: a number, a small picture and the name",
      render: Ranked,
      steps: [{ press: { role: "button", name: "Light" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
