// One entry, no chrome (stage.html#/screens/settings-shape?theme=dark&home=retrowave); the theme rides in the hash because a class on the parent's documentElement stops at the iframe.
import { bundled } from "virtual:gallery-icons";
import { createEffect, createSignal, onCleanup, Show } from "solid-js";
import { Dynamic, render } from "@solidjs/web";
import { provideIcons, Toaster } from "../src/solid";
import { HomeLook } from "./harness/HomeLook";
import { ScenarioStage } from "./harness/ScenarioStage";
import { scenarioIndex } from "./harness/registry";
import { findEntry } from "./routes";
import "./styles.css";

provideIcons({ bundled });

// The driver reads steps here: Bun cannot load scenarios.tsx, which needs Vite's glob and Solid's JSX.
const INDEX = JSON.stringify(scenarioIndex());

interface StageRoute {
  parts: string[];
  /** Light or dark. */
  mode: string | null;
  theme: string | null;
  material: string | null;
}

function readRoute(): StageRoute {
  const [path = "", query = ""] = window.location.hash.replace(/^#\/?/, "").split("?");
  const params = new URLSearchParams(query);
  return {
    parts: path.split("/").filter(Boolean),
    mode: params.get("theme"),
    theme: params.get("home"),
    material: params.get("material"),
  };
}

function useStageRoute() {
  const [route, setRoute] = createSignal(readRoute());
  const onChange = () => setRoute(readRoute());
  window.addEventListener("hashchange", onChange);
  onCleanup(() => window.removeEventListener("hashchange", onChange));
  return route;
}

function StageEntry() {
  const route = useStageRoute();
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");
  const dark = () => {
    const mode = route().mode;
    return mode === null ? prefersDark.matches : mode === "dark";
  };
  const isScenario = () => route().parts[0] === "components" && route().parts.length === 3;
  const entry = () => findEntry(route().parts[0] ?? "", route().parts[1] ?? "");

  createEffect(dark, (isDark) => {
    document.documentElement.classList.toggle("dark", isDark);
  });

  return (
    <HomeLook theme={route().theme} material={route().material}>
      <div class="bg-background text-foreground min-h-screen">
        <Show
          when={isScenario()}
          fallback={<Show when={entry()}>{(e) => <Dynamic component={e().component} />}</Show>}
        >
          <ScenarioStage component={route().parts[1] ?? ""} id={route().parts[2] ?? ""} />
        </Show>
        <Toaster />
        <script type="application/json" id="scenario-index" textContent={INDEX} />
      </div>
    </HomeLook>
  );
}

render(() => <StageEntry />, document.getElementById("root") as HTMLElement);
