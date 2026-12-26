import { InfoStrip } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Facts = () => (
  <div class="w-full p-4 [--shelf-bleed:1rem]">
    <InfoStrip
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

export default defineScenarios({
  component: "InfoStrip",
  scenarios: [{ id: "facts", title: "Four facts of a widget, and one it lacks", render: Facts }],
});
