import { Show } from "solid-js";
import { BusyPage } from "../blocks/busy-page";
import { HomeLook } from "./HomeLook";
import { findComponent, findScenario } from "./registry";
import { Within } from "./Within";

export function ScenarioStage(props: {
  component: string;
  id: string;
  theme: string | null;
  material: string | null;
}) {
  const scenario = () => findScenario(props.component, props.id);
  const name = () => findComponent(props.component)?.component ?? props.component;
  const isBlock = () => findComponent(props.component)?.kind === "block";
  return (
    <Show
      when={scenario()}
      keyed
      fallback={<p data-scenario-missing>{`no scenario ${props.component}/${props.id}`}</p>}
    >
      {(s) => (
        <HomeLook theme={props.theme} material={props.material}>
          <div data-scenario={`${name()}/${s.id}`} class="p-6">
            <Within mode={s.within ?? "page"}>
              <Show when={isBlock()} fallback={s.render()}>
                <BusyPage>{s.render()}</BusyPage>
              </Show>
            </Within>
          </div>
        </HomeLook>
      )}
    </Show>
  );
}
