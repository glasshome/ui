import { createSignal, For } from "solid-js";
import { CatalogItem, CatalogItemSkeleton, Shelf } from "../../../src/solid";
import { Official, Picture, Pro, SAMPLES, type Sample } from "../../catalog-pictures";
import { defineScenarios } from "../../harness/types";

const SPOTS = [1, 2, 3, 4, 5, 6];

const Item = (props: { of: Sample; rank?: number; onOpen: () => void }) => (
  <CatalogItem
    shape={props.rank ? "rank" : "item"}
    rank={props.rank}
    name={props.of.name}
    icon={props.of.icon}
    hue={props.of.hue}
    by={props.of.by ? `by ${props.of.by}` : <Official />}
    badge={props.of.pro ? <Pro /> : undefined}
    picture={<Picture of={props.of.picture} />}
    itemKey={props.of.key}
    onOpen={props.onOpen}
  />
);

const Shelves = (props: { ranked?: boolean }) => {
  const [out, setOut] = createSignal("nothing");
  return (
    <div class="w-full p-4 [--shelf-bleed:1rem]">
      <Shelf
        title={props.ranked ? "Popular" : "For your lights"}
        lines={props.ranked ? 3 : 1}
        action={{ label: "See all", onPress: () => setOut("all") }}
      >
        <For each={SAMPLES}>
          {(sample, index) => (
            <Item
              of={sample}
              rank={props.ranked ? index() + 1 : undefined}
              onOpen={() => setOut(sample.name)}
            />
          )}
        </For>
      </Shelf>
      <span data-out="">{out()}</span>
    </div>
  );
};

const Loading = () => (
  <div class="flex w-full flex-col gap-7 p-4 [--shelf-bleed:1rem]">
    <Shelf
      title="For your lights"
      loading
      skeleton={<For each={SPOTS}>{() => <CatalogItemSkeleton />}</For>}
    >
      {null}
    </Shelf>
    <Shelf
      title="Popular"
      lines={3}
      loading
      skeleton={<For each={SPOTS}>{() => <CatalogItemSkeleton shape="rank" />}</For>}
    >
      {null}
    </Shelf>
  </div>
);

export default defineScenarios({
  component: "Shelf",
  scenarios: [
    {
      id: "items",
      title: "A row of widgets that scrolls sideways, the next one peeking in",
      render: () => <Shelves />,
      steps: [{ press: { role: "button", name: "See all" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "ranked",
      title: "Three ranked rows to a column",
      render: () => <Shelves ranked />,
      steps: [{ press: { role: "button", name: "Weather" } }],
      keyboard: [{ key: "Tab" }, { key: "Tab" }, { key: "Enter" }],
    },
    { id: "loading", title: "Both kinds before their widgets arrive", render: Loading },
  ],
});
