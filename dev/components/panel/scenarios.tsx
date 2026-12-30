import { createSignal, Show } from "solid-js";
import {
  AddItem,
  Dialog,
  DialogBody,
  DialogContent,
  DialogHead,
  IconCell,
  IconTile,
  ListRow,
  Panel,
  PanelAnchor,
  PanelBand,
  PanelBody,
  PanelHead,
  PanelPage,
  PanelSection,
  RowList,
  SectionIcon,
} from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Page = () => {
  const [open, setOpen] = createSignal(false);
  const [empty] = createSignal(false);
  return (
    <div class="h-[480px] w-[800px] max-w-full">
      <Panel class="h-full" aria-label="Home" clear={80}>
        <PanelPage>
          <PanelHead>
            <h2 class="text-2xl font-bold">Home</h2>
          </PanelHead>
          <PanelBody>
            <PanelBand>
              <PanelSection title="Devices" state={<span data-state="">All here</span>} narrow>
                <RowList>
                  <Show when={empty()}>
                    <p>Nothing</p>
                  </Show>
                  <ListRow
                    leading={<SectionIcon icon="lucide:tablet" size="sm" />}
                    title="Hallway"
                    openLabel="Open Hallway"
                    onOpen={() => setOpen(true)}
                  />
                  <div data-nothing="">
                    <Show when={empty()}>
                      <p>Nothing</p>
                    </Show>
                  </div>
                  <ListRow
                    leading={<SectionIcon icon="lucide:tablet" size="sm" />}
                    title="Kitchen"
                  />
                  <AddItem shape="row" label="Connect a device" onPress={() => {}} />
                </RowList>
              </PanelSection>
              <PanelSection>
                <PanelAnchor
                  media={<SectionIcon icon="lucide:gem" />}
                  title="Pro"
                  line="Yours for good"
                />
                <RowList>
                  <IconTile icon="lucide:users" label="Community" />
                  <IconTile icon="lucide:globe" label="Remote" />
                </RowList>
              </PanelSection>
            </PanelBand>
            <PanelBand>
              <PanelSection title="Widgets">
                <div class="grid grid-cols-4 gap-4">
                  <IconCell icon="lucide:clock" name="Clock" />
                  <AddItem shape="cell" label="Add" name="Add widget" onPress={() => {}} />
                </div>
              </PanelSection>
            </PanelBand>
          </PanelBody>
        </PanelPage>
        <Dialog open={open()} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHead icon="lucide:tablet" title="Hallway" />
            <DialogBody>
              <ListRow title="Room" />
            </DialogBody>
          </DialogContent>
        </Dialog>
      </Panel>
    </div>
  );
};

export default defineScenarios({
  component: "Panel",
  scenarios: [
    {
      id: "page",
      title: "A head that stays, flat sections in bands, thin lines, and a dialog off the panel",
      render: Page,
      steps: [{ press: { role: "button", name: "Open Hallway" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
