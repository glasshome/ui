import { ImagePicker } from "../../src/solid/image-picker";
import { PickerRow } from "../../src/solid/picker-row";
import { createSignal, For } from "solid-js";
import {
  AreaPicker,
  Button,
  ColorDisc,
  DashboardPreview,
  type DashboardPreviewDock,
  EntitySelector,
  DeviceTile,
  Chip,
  ChipAdd,
  Face,
  FaceToggle,
  FaceToggleGroup,
  IconCell,
  IconTile,
  GlyphTile,
  GlyphTileGroup,
  Icon,
  IconPicker,
  MediaStoreContext,
  MediaTile,
  PickerSearch,
  PickerTrigger,
  PreviewTile,
  PreviewTileAction,
  PreviewTileGroup,
  SlotButton,
  SourceMarks,
  SwatchPicker,
  TemperatureBar,
} from "../../src/solid";
import { Axis, CatalogGroup, Specimen } from "../CatalogKit";
import { DEMO_MEDIA, DemoHost, demoMediaStore } from "../fixtures";

/**
 * Smart-home / rich pickers from @glasshome/ui. ColorDisc is fully
 * self-contained and driven by a local signal below.
 *
 * AreaPicker and EntitySelector read their options through EntityDataContext,
 * NOT from props. DemoHost (dev/fixtures.tsx) gives them a populated,
 * interactive specimen, so the glass trigger, popover, rows and selection
 * chrome are all live.
 */
export function PickersCatalog() {
  // AreaPicker / EntitySelector selection state.
  const [icon, setIcon] = createSignal("mdi:lightbulb");
  const [area, setArea] = createSignal<string>("");
  const [rooms, setRooms] = createSignal<string[]>([]);
  const [lightIds, setLightIds] = createSignal<string[]>([]);
  const [imageId, setImageId] = createSignal("");
  const [tile, setTile] = createSignal<string | null>("soft");
  const [picture, setPicture] = createSignal<string | null>("dusk");
  const [layout, setLayout] = createSignal<string | null>("empty");
  const [room, setRoom] = createSignal<string | null>("Kitchen");
  const [faces, setFaces] = createSignal<string[]>(["leo"]);
  const [chips, setChips] = createSignal<string[]>(["home.example.net", "192.168.1.20:8123"]);
  const [swatch, setSwatch] = createSignal<string | null>("var(--primary)");
  const [presetId, setPresetId] = createSignal("preset:coast");
  const [disc, setDisc] = createSignal({ h: 330, s: 60 });
  const [kelvin, setKelvin] = createSignal(2700);

  return (
    <DemoHost>
      <CatalogGroup id="cat-pickers" title="Pickers (smart-home)">
        <Specimen name="ColorDisc" state={`${disc().h}, ${disc().s}%`}>
          <ColorDisc value={disc()} onChange={setDisc} size={220} />
        </Specimen>

        <Specimen name="TemperatureBar" state={`${kelvin()} K`}>
          <TemperatureBar value={kelvin()} onChange={setKelvin} />
        </Specimen>

        <Specimen name="IconPicker" try="Lightbulb" state={icon()} span={2}>
          <div class="w-full max-w-sm">
            <IconPicker value={icon()} onChange={setIcon} />
          </div>
        </Specimen>

        <Specimen name="SlotButton" span={2}>
          <Axis of="shape">
            <div class="flex items-start gap-4">
              <IconPicker variant="slot" aria-label="Icon" value={icon()} onChange={setIcon} />
              <SlotButton aria-label="Add" dashed>
                <Icon icon="lucide:plus" width={20} height={20} />
              </SlotButton>
              <SlotButton label="Garage">
                <Icon icon="mdi:garage" width={22} height={22} />
              </SlotButton>
            </div>
          </Axis>
        </Specimen>

        <Specimen name="GlyphTile" state={`room: ${room() ?? "none"}`} span={2}>
          <GlyphTileGroup
            aria-label="Rooms"
            value={room()}
            onChange={setRoom}
            class="w-full max-w-md"
          >
            <For each={["Kitchen", "Bedroom", "Garage", "Office", "Garden", "Hallway"]}>
              {(name) => (
                <GlyphTile value={name} icon="mdi:home-outline" label={name} badge="lucide:link" />
              )}
            </For>
          </GlyphTileGroup>
        </Specimen>

        <Specimen name="FaceToggle" state={`on: ${faces().join(", ") || "none"}`} span={2}>
          <FaceToggleGroup
            aria-label="Who sees it"
            value={faces()}
            lockedIds={["maya"]}
            onChange={setFaces}
          >
            <FaceToggle id="maya" name="Maya" kind="person" />
            <FaceToggle id="leo" name="Leo" kind="person" />
            <FaceToggle id="tablet" name="Kitchen tablet" kind="screen" />
          </FaceToggleGroup>
        </Specimen>

        <Specimen name="Face" span={2}>
          <Face name="Maya" color="oklch(0.8 0.1 150)" mark="crown" caption={<span>Owner</span>} />
          <Face
            name="Leo"
            color="oklch(0.8 0.1 40)"
            mark="waiting"
            caption={<span>Waiting</span>}
          />
          <Face name="Ines" onPress={() => {}} caption={<span>Pressable</span>} />
          <Face
            name="Add person"
            dashed
            icon="lucide:plus"
            onPress={() => {}}
            caption={<span>Add</span>}
          />
          <div class="flex">
            <Face name="Maya" size={34} overlap decorative />
            <Face name="Leo" size={34} overlap decorative />
            <Face name="Ines" size={34} overlap decorative />
          </div>
        </Specimen>

        <Specimen name="Chip" span={2}>
          <div class="flex flex-wrap gap-2">
            <For each={chips()}>
              {(chip) => (
                <Chip
                  icon="lucide:link"
                  onRemove={() => setChips(chips().filter((c) => c !== chip))}
                  removeLabel={`Remove ${chip}`}
                >
                  {chip}
                </Chip>
              )}
            </For>
            <Chip icon="lucide:house">Read only</Chip>
            <ChipAdd
              label="Add"
              aria-label="New address"
              type="url"
              onAdd={(next) => {
                setChips([...chips(), next]);
                return true;
              }}
            />
          </div>
        </Specimen>

        <Specimen name="DeviceTile" span={2}>
          <DeviceTile name="Phone" shape="phone" />
          <DeviceTile name="Kitchen" shape="tablet" current caption={<span>This device</span>} />
          <DeviceTile name="Study" shape="desk" />
          <DeviceTile
            name="Guest"
            shape="phone"
            waiting={{
              onAllow: () => {},
              onRefuse: () => {},
              allowLabel: "Let in",
              refuseLabel: "Refuse",
            }}
          />
          <DeviceTile
            name="Add"
            shape="tablet"
            dashed
            pressLabel="Connect a device"
            onPress={() => {}}
          />
        </Specimen>

        <Specimen name="IconCell" span={2}>
          <div class="grid w-full max-w-lg grid-cols-3 gap-2.5">
            <IconCell
              icon="lucide:clock"
              name="Clock"
              picture={
                <div class="from-primary to-accent size-full rounded-lg bg-gradient-to-br" />
              }
            />
            <IconCell
              icon="lucide:cloud-sun"
              name="Weather"
              ring
              pressLabel="Update Weather"
              onPress={() => {}}
            />
            <IconCell icon="lucide:camera" name="Camera" mark="people" />
            <IconCell icon="lucide:leaf" name="Plants" mark="people" paused />
            <IconCell icon="lucide:plus" name="Add" pressLabel="Add" onPress={() => {}} />
          </div>
        </Specimen>

        <Specimen name="IconTile" span={2}>
          <div class="grid w-full max-w-lg grid-cols-3 gap-2.5">
            <IconTile icon="lucide:eye" label="See" on onPress={() => {}} />
            <IconTile icon="lucide:sliders-horizontal" label="Control" onPress={() => {}} />
            <IconTile icon="lucide:book-open" label="Guides" mark="play" onPress={() => {}} />
          </div>
        </Specimen>

        <Specimen name="AreaPicker" try="Choose a room..." span={2}>
          <Axis of="value">
            <div class="w-full max-w-sm">
              <AreaPicker value={area()} onChange={setArea} placeholder="Choose a room..." />
            </div>
          </Axis>
          <Axis of="disabled">
            <div class="w-full max-w-sm">
              <AreaPicker value={area()} onChange={setArea} disabled />
            </div>
          </Axis>
          <Axis of="values">
            <div class="w-full max-w-sm">
              <AreaPicker multiple value={rooms()} onChange={setRooms} placeholder="Whole home" />
            </div>
          </Axis>
        </Specimen>

        <Specimen name="EntitySelector" try="Select light entities..." span={2}>
          <Axis of="domain">
            <div class="w-full max-w-sm">
              <EntitySelector domain="light" value={lightIds()} onChange={setLightIds} />
            </div>
          </Axis>
        </Specimen>

        <Specimen name="ImagePicker" try="Choose image" span={2}>
          <MediaStoreContext value={demoMediaStore}>
            <Axis of="presets">
              <div class="w-full max-w-sm">
                <ImagePicker value={imageId()} onChange={setImageId} />
              </div>
              <div class="w-full max-w-sm">
                <ImagePicker
                  value={presetId()}
                  onChange={setPresetId}
                  presets={{
                    meadow: {
                      label: "Meadow",
                      thumb: demoMediaStore.url(DEMO_MEDIA[0].id, "thumb"),
                    },
                    coast: {
                      label: "Coast",
                      thumb: demoMediaStore.url(DEMO_MEDIA[1].id, "thumb"),
                    },
                  }}
                />
              </div>
            </Axis>
          </MediaStoreContext>
        </Specimen>

        <Specimen name="MediaTile" span={2}>
          <Axis of="selected">
            <div class="grid w-full max-w-sm grid-cols-3 gap-2">
              <MediaTile
                item={DEMO_MEDIA[0]}
                thumbUrl={demoMediaStore.url(DEMO_MEDIA[0].id, "thumb")}
                label="Use demo-1"
                broken={false}
                markUnused
                selected
                onSelect={() => {}}
                onBroken={() => {}}
                onDelete={() => {}}
              />
              <MediaTile
                item={DEMO_MEDIA[1]}
                thumbUrl={demoMediaStore.url(DEMO_MEDIA[1].id, "thumb")}
                label="Use demo-2"
                broken={false}
                onSelect={() => {}}
                onBroken={() => {}}
                onDelete={() => {}}
              />
            </div>
          </Axis>
          <Axis of="broken">
            <div class="grid w-full max-w-sm grid-cols-3 gap-2">
              <MediaTile
                item={DEMO_MEDIA[1]}
                thumbUrl=""
                label="Use demo-2"
                broken
                onSelect={() => {}}
                onBroken={() => {}}
              />
            </div>
          </Axis>
        </Specimen>

        <Specimen name="PickerRow" span={2}>
          <Axis of="multi">
            <div class="w-full max-w-sm">
              <PickerRow
                icon="mdi:lightbulb"
                title="Ceiling light"
                subtitle="Living room"
                selected
                multi={false}
              />
              <PickerRow
                icon="mdi:lightbulb"
                title="Reading lamp"
                subtitle="Living room"
                meta="Off"
                selected
                multi
              />
            </div>
          </Axis>
          <Axis of="dimmed">
            <div class="w-full max-w-sm">
              <PickerRow
                icon="mdi:lightbulb"
                title="Porch light"
                subtitle="Unavailable"
                selected={false}
                multi
                dimmed
              />
            </div>
          </Axis>
        </Specimen>

        <Specimen name="PickerTrigger" span={2}>
          <Axis of="state">
            <div class="flex w-full max-w-sm flex-col gap-3">
              <PickerTrigger slot="demo-trigger" open={false} onToggle={() => {}}>
                <span class="text-muted-foreground flex-1 truncate text-left">
                  Select entity...
                </span>
              </PickerTrigger>
              <PickerTrigger
                slot="demo-trigger"
                open={false}
                onToggle={() => {}}
                onClear={() => {}}
              >
                <span class="flex-1 truncate text-left">Ceiling light</span>
              </PickerTrigger>
              <PickerTrigger slot="demo-trigger" open onToggle={() => {}} onClear={() => {}}>
                <span class="flex-1 truncate text-left">Ceiling light</span>
              </PickerTrigger>
            </div>
          </Axis>
        </Specimen>

        <Specimen name="PreviewTile" state={`value: ${tile() ?? "none"}`} span={2}>
          <PreviewTileGroup
            aria-label="Corners"
            columns={3}
            value={tile()}
            onChange={setTile}
            class="w-full max-w-sm"
          >
            <For
              each={
                [
                  ["sharp", "Sharp", "2px"],
                  ["soft", "Soft", "10px"],
                  ["round", "Round", "20px"],
                ] as const
              }
            >
              {([value, label, radius]) => (
                <PreviewTile
                  value={value}
                  label={label}
                  meta={radius}
                  shape="tile"
                  marks={<SourceMarks official={value !== "round"} builtIn={value === "sharp"} />}
                >
                  <div class="from-primary/40 to-accent/40 absolute inset-0 bg-gradient-to-br" />
                  <div
                    class="border-foreground/20 bg-card/80 absolute inset-x-2 top-1/3 bottom-2 border"
                    style={{ "border-radius": radius }}
                  />
                </PreviewTile>
              )}
            </For>
          </PreviewTileGroup>
        </Specimen>

        <Specimen
          name="PreviewTileGroup"
          state={`pictures, value: ${picture() ?? "none"}`}
          span={2}
        >
          <PreviewTileGroup
            aria-label="Pictures"
            columns={3}
            value={picture()}
            onChange={setPicture}
            class="w-full max-w-xs"
          >
            <For
              each={
                [
                  ["dawn", "Dawn", "from-primary/30 to-accent/60"],
                  ["dusk", "Dusk", "from-primary to-accent"],
                  ["sea", "Sea", "from-accent/40 to-primary/80"],
                  ["moss", "Moss", "from-muted to-primary/60"],
                  ["ash", "Ash", "from-muted to-foreground/40"],
                  ["ember", "Ember", "from-accent to-primary/40"],
                  ["night", "Night", "from-foreground/70 to-primary/50"],
                ] as const
              }
            >
              {([value, label, tint]) => (
                <PreviewTile value={value} label={label} shape="picture">
                  <div class={`absolute inset-0 bg-gradient-to-br ${tint}`} />
                </PreviewTile>
              )}
            </For>
          </PreviewTileGroup>
        </Specimen>

        <Specimen name="PreviewTileAction" state={`layout: ${layout() ?? "none"}`} span={2}>
          <PreviewTileGroup
            scroll
            columns={3}
            aria-label="Layouts"
            value={layout()}
            onChange={setLayout}
            class="w-full max-w-md"
          >
            <PreviewTile value="empty" label="Empty" dashed>
              <Icon icon="lucide:plus" width={20} height={20} />
            </PreviewTile>
            <For each={["Living room", "Kitchen", "Bedroom"]}>
              {(name) => (
                <PreviewTile value={name} label={name}>
                  <div class="from-primary/30 to-accent/30 absolute inset-0 bg-gradient-to-br" />
                </PreviewTile>
              )}
            </For>
            <PreviewTileAction label="More" icon="lucide:layout-template" />
          </PreviewTileGroup>
        </Specimen>

        <Specimen name="DashboardPreview" span={2}>
          <LiveCopy />
          <DashboardPreview
            stage
            columns={12}
            class="max-w-xl"
            tiles={[
              {
                key: "a",
                x: 0,
                y: 0,
                w: 4,
                h: 3,
                icon: "lucide:clock",
                label: "Clock",
                description: "The time, big",
              },
              { key: "b", x: 4, y: 0, w: 4, h: 2, icon: "lucide:music", label: "Media player" },
              { key: "c", x: 8, y: 0, w: 2, h: 2, icon: "lucide:cloud-sun", label: "Weather" },
              { key: "d", x: 10, y: 0, w: 2, h: 1, icon: "lucide:lock", label: "Lock" },
              { key: "e", x: 4, y: 2, w: 8, h: 1, icon: "lucide:lightbulb", label: "Lights" },
            ]}
          />
        </Specimen>

        <Specimen name="SwatchPicker" state={swatch() ?? "none"} span={2}>
          <SwatchPicker
            aria-label="Accent"
            colors={[
              "var(--primary)",
              "var(--accent)",
              "var(--success)",
              "var(--warning)",
              "var(--destructive)",
            ]}
            value={swatch()}
            onChange={setSwatch}
            labelOf={(_, i) => ["Primary", "Accent", "Success", "Warning", "Destructive"][i] ?? ""}
          />
        </Specimen>

        <Specimen name="PickerSearch" span={2}>
          <Axis of="size">
            <div class="flex w-full max-w-sm flex-col gap-3">
              <PickerSearch
                placeholder="Search entities"
                value="kitchen"
                clearLabel="Clear search"
              />
              <PickerSearch placeholder="Search entities" size="touch" />
            </div>
          </Axis>
        </Specimen>
      </CatalogGroup>
    </DemoHost>
  );
}

const COPY_TILES = [
  { key: "clock", x: 0, y: 0, w: 4, h: 2, icon: "lucide:clock", label: "Clock" },
  { key: "weather", x: 4, y: 0, w: 2, h: 2, icon: "lucide:cloud-sun", label: "Weather" },
  { key: "light", x: 6, y: 0, w: 2, h: 2, icon: "lucide:lightbulb", label: "Light" },
  { key: "media", x: 0, y: 2, w: 4, h: 2, icon: "lucide:music", label: "Media" },
  { key: "lock", x: 4, y: 2, w: 2, h: 2, icon: "lucide:lock", label: "Lock" },
  { key: "thermo", x: 6, y: 2, w: 2, h: 2, icon: "lucide:thermometer", label: "Thermostat" },
];
const NEXT_DOCK_STYLE = { floating: "fixed", fixed: "hidden", hidden: "floating" } as const;

function LiveCopy() {
  const [dock, setDock] = createSignal<DashboardPreviewDock>({ edge: "bottom", style: "floating" });
  const [night, setNight] = createSignal(true);
  const [chip, setChip] = createSignal("");
  const [token, setToken] = createSignal(0);
  return (
    <div class="flex w-full max-w-md flex-col gap-2">
      <DashboardPreview
        columns={8}
        tiles={COPY_TILES}
        class="from-primary/40 to-accent/30 rounded-2xl bg-gradient-to-br"
        material={{ v: 1, preset: "frost" }}
        mode={night() ? "night" : "day"}
        dock={dock()}
        dockLabel="Dock"
        onDockStyle={() => {
          setDock({ ...dock(), style: NEXT_DOCK_STYLE[dock().style] });
          setChip(dock().style);
        }}
        onDockEdge={(edge) => {
          setDock({ ...dock(), edge });
          setChip(edge);
        }}
        chip={chip()}
        sun={
          <Button
            size="icon"
            variant="outline"
            aria-label="Night"
            aria-pressed={night() ? "true" : "false"}
            onClick={() => {
              setNight(!night());
              setChip(night() ? "Night" : "Day");
            }}
          >
            <Icon icon={night() ? "lucide:moon" : "lucide:sun"} width="18" height="18" />
          </Button>
        }
        play={{
          appear: { transform: "translateY(24px)", duration: 300, easing: "ease-out" },
          leave: { transform: "scale(0)", duration: 250, easing: "ease-in" },
          marker: "glass",
          token: token(),
        }}
      />
      <Button variant="outline" size="sm" class="self-start" onClick={() => setToken(token() + 1)}>
        Replay
      </Button>
    </div>
  );
}
