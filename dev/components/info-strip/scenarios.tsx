import { InfoStrip } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Facts = () => (
  <div class="w-full p-4 [--shelf-bleed:1rem]">
    <InfoStrip
      aria-label="Facts"
      items={[
        { label: "Loved by", value: "944 homes" },
        { label: "Installed", value: "4.5k times" },
        { label: "Rating", value: "" },
        { label: "Sizes", value: "2×2 to 4×4" },
        { label: "Download", value: "77 KB" },
      ]}
    />
  </div>
);

const Long = () => (
  <div class="w-[360px] max-w-full px-4 py-4 [--shelf-bleed:1rem]">
    <InfoStrip
      aria-label="Fakten"
      items={[
        { label: "Geliebt von", value: "944 Haushalten" },
        { label: "Installiert", value: "4.500 Mal" },
        { label: "Größen", value: "2×2 bis 4×4" },
        { label: "Download", value: "77 KB" },
        { label: "Aktualisiert", value: "vor 3 Tagen" },
      ]}
    />
  </div>
);

export default defineScenarios({
  component: "InfoStrip",
  scenarios: [
    { id: "facts", title: "Four facts of a widget, and one it lacks", render: Facts },
    {
      id: "long",
      title: "German facts that go on past the page",
      render: Long,
    },
  ],
});
