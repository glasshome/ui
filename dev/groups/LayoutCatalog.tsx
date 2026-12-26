import { createMemo, For, Loading, onCleanup } from "solid-js";
import { startMotionWindow } from "../../src/index.js";
import {
  AskRows,
  Badge,
  Button,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CatalogItem,
  CatalogItemSkeleton,
  CreatorRow,
  FactRow,
  GroupCard,
  HeroItem,
  Icon,
  InfoStrip,
  ListRow,
  ListTriad,
  Overlay,
  DashboardPreview,
  Panel,
  PanelAnchor,
  PanelBand,
  PanelBody,
  PanelHead,
  PanelPage,
  PanelSection,
  PreviewStage,
  RowList,
  ScrollArea,
  SectionCard,
  SectionIcon,
  SectionMeta,
  SectionRow,
  SectionRowSkeletons,
  SectionTitle,
  Shelf,
  Spinner,
  WidgetStage,
  WidgetTrustBadge,
} from "../../src/solid";
import { Official, Picture, Pro, SAMPLES, WALLPAPER } from "../catalog-pictures";
import { STAGE_SIZES } from "../stage-pictures";
import { Axis, CatalogGroup, Specimen } from "../CatalogKit";
import { SnowyWall } from "../components/ambient-scene/scenarios";

const BOARD = [
  { key: "clock", x: 0, y: 0, w: 6, h: 3, icon: "lucide:clock", label: "Clock" },
  { key: "weather", x: 6, y: 0, w: 6, h: 3, icon: "lucide:cloud-sun", label: "Weather" },
  { key: "media", x: 0, y: 3, w: 8, h: 5, icon: "lucide:music", label: "Media" },
  { key: "light", x: 8, y: 3, w: 4, h: 5, icon: "lucide:lightbulb", label: "Light" },
];

function LetItSnow() {
  let stop: (() => void) | undefined;
  onCleanup(() => stop?.());
  return (
    <Button
      variant="outline"
      class="m-3 self-start"
      onClick={() => {
        stop?.();
        stop = startMotionWindow();
      }}
    >
      Let it snow
    </Button>
  );
}

export function LayoutCatalog() {
  const never = createMemo(() => new Promise<string>(() => {}));
  return (
    <CatalogGroup id="cat-layout" title="Layout, cards & media">
      <Specimen name="GroupCard" span={2}>
        <div class="grid w-full max-w-md grid-cols-2 gap-3">
          <GroupCard
            href="#cat-layout"
            label="Look"
            picture={<div class="bg-primary/25" />}
            meta={<span>Dark</span>}
          />
          <GroupCard
            href="#cat-layout"
            label="Home"
            current
            picture={<div class="bg-primary/25" />}
          />
          <GroupCard
            href="#cat-layout"
            label="Widgets"
            size="wide"
            class="col-span-2"
            picture={<div class="bg-primary/25" />}
            meta={<span>12</span>}
          />
        </div>
      </Specimen>

      <Specimen name="CatalogItem" span={2}>
        <div class="grid w-full max-w-md grid-cols-2 gap-3">
          <CatalogItem
            name="Weather"
            icon="lucide:cloud-sun"
            hue={212}
            by={<Official />}
            badge={<Pro />}
            picture={<Picture of="weather" />}
            onOpen={() => {}}
          />
          <CatalogItemSkeleton />
        </div>
      </Specimen>

      <Specimen name="Shelf" span={3}>
        <Shelf title="For your lights" action={{ label: "See all", onPress: () => {} }}>
          <For each={SAMPLES}>
            {(sample) => (
              <CatalogItem
                name={sample.name}
                icon={sample.icon}
                hue={sample.hue}
                by={<Official />}
                picture={<Picture of={sample.picture} />}
                onOpen={() => {}}
              />
            )}
          </For>
        </Shelf>
      </Specimen>

      <Specimen name="HeroItem" span={2}>
        <div class="w-full max-w-md">
          <HeroItem
            name="Weather"
            icon="lucide:cloud-sun"
            hue={212}
            line="The sky outside, hour by hour"
            badge={<Pro />}
            picture={<Picture of="weather" />}
            wallpaper={<img src={WALLPAPER} alt="" />}
            onOpen={() => {}}
          />
        </div>
      </Specimen>

      <Specimen name="WidgetStage" span={3}>
        <WidgetStage
          class="w-full rounded-lg"
          aria-label="Sizes"
          sizes={STAGE_SIZES}
          wallpaper={<img src={WALLPAPER} alt="" />}
          mode="night"
          onModeChange={() => {}}
          modeLabel="See it by day"
          dotsLabel={(index, count) => `Size ${index} of ${count}`}
        />
      </Specimen>

      <Specimen name="PreviewStage" span={3}>
        <PreviewStage
          class="w-full rounded-lg"
          aria-label="Evening at home"
          wallpaper={<img src={WALLPAPER} alt="" />}
          mode="night"
          onModeChange={() => {}}
          modeLabel="See it by day"
        >
          <div class="w-[min(100cqw,150cqh)]">
            <DashboardPreview columns={12} rows={8} tiles={BOARD} mode="night" still />
          </div>
        </PreviewStage>
      </Specimen>

      <Specimen name="CreatorRow" span={2}>
        <CreatorRow
          name="GlassHome"
          mark={<WidgetTrustBadge isOfficial />}
          facts="21 widgets, in 35.3k homes"
          actions={
            <Button variant="outline" size="touch">
              <Icon icon="lucide:message-circle" />
              Ask for help
            </Button>
          }
        />
      </Specimen>

      <Specimen name="InfoStrip" span={2}>
        <InfoStrip
          aria-label="Facts"
          items={[
            { label: "Installed", value: "4.5k times" },
            { label: "Sizes", value: "2×2 to 4×4" },
            { label: "Download", value: "77 KB" },
          ]}
        />
      </Specimen>

      <Specimen name="Panel" span={3}>
        <Panel class="h-80 w-full" aria-label="Home">
          <PanelPage>
            <PanelHead>
              <h3 class="text-2xl font-bold">Home</h3>
            </PanelHead>
            <PanelBody>
              <PanelBand>
                <PanelSection narrow>
                  <PanelAnchor media={<SectionIcon icon="lucide:house" />} title="Maple Street" />
                </PanelSection>
                <PanelSection title="Devices" state={<SectionMeta>All here</SectionMeta>} narrow>
                  <RowList>
                    <AskRows>
                      <SectionRow asks>Kitchen tablet waits to be let in</SectionRow>
                    </AskRows>
                    <ListRow
                      leading={<SectionIcon icon="lucide:tablet" size="sm" />}
                      title="Hallway"
                    />
                    <ListRow
                      leading={<SectionIcon icon="lucide:tablet" size="sm" />}
                      title="Kitchen"
                    />
                  </RowList>
                </PanelSection>
              </PanelBand>
            </PanelBody>
          </PanelPage>
        </Panel>
      </Specimen>

      <Specimen name="SectionRow" span={3}>
        <SectionCard
          icon="lucide:activity"
          title="This week"
          subtitle="Across the household"
          class="w-full"
        >
          <div class="grid gap-2 sm:grid-cols-3">
            <For
              each={[
                ["Widgets installed", "12"],
                ["Automations run", "1,204"],
                ["Devices offline", "0"],
              ]}
            >
              {([label, value]) => (
                <SectionRow class="flex flex-col gap-1">
                  <SectionMeta>{label}</SectionMeta>
                  <span class="text-foreground text-2xl font-semibold tabular-nums">{value}</span>
                </SectionRow>
              )}
            </For>
          </div>
        </SectionCard>
      </Specimen>

      <Specimen name="FactRow" span={2}>
        <Axis of="parts">
          <div class="w-full">
            <FactRow label="Owner">Maya Chen</FactRow>
            <FactRow label="Version id">
              <span class="font-mono text-xs">wv_clock_1_2_0</span>
            </FactRow>
            <FactRow label="Status">
              <Badge tone="var(--success)">Done</Badge>
            </FactRow>
          </div>
        </Axis>
      </Specimen>

      <Specimen name="ListRow" span={3}>
        <Axis of="alone">
          <div class="flex w-full flex-col gap-3 rounded-xl bg-gradient-to-br from-amber-200 to-indigo-900 p-4">
            <SectionCard steady title="Rooms">
              <div class="grid gap-2 sm:grid-cols-2">
                <SectionRow>Kitchen</SectionRow>
                <SectionRow>Hallway</SectionRow>
              </div>
            </SectionCard>
            <ListRow alone title="Language" meta="English" onOpen={() => {}} />
          </div>
        </Axis>
        <Axis of="onOpen">
          <div class="w-full">
            <ListRow
              leading={<SectionIcon icon="lucide:users" size="sm" />}
              title="Household"
              badges={<Badge>Admin</Badge>}
              subtitle="4 people, 2 guests"
              meta="Updated today"
              onOpen={() => {}}
              openLabel="Open household"
            />
          </div>
        </Axis>
        <Axis of="actions">
          <div class="w-full">
            <ListRow
              leading={<SectionIcon icon="lucide:key-round" size="sm" />}
              title="Front door code"
              subtitle="Shared with 3 people"
            />
          </div>
        </Axis>
        <Axis of="meta">
          <div class="flex w-full flex-col gap-2">
            <ListRow title="Unread" meta={0} />
            <ListRow
              title="Hub account"
              meta={<Loading fallback={<Spinner class="size-3" />}>{never()}</Loading>}
            />
          </div>
        </Axis>
        <Axis of="wrap">
          <div class="w-full">
            <ListRow
              wrap
              leading={<SectionIcon icon="lucide:user" size="sm" />}
              title="See your name, username, PRO status, beta tester status and account role"
            />
          </div>
        </Axis>
      </Specimen>

      <Specimen name="SectionMeta">
        <div class="flex flex-col gap-1">
          <SectionTitle>SectionTitle</SectionTitle>
          <SectionMeta>SectionMeta</SectionMeta>
        </div>
      </Specimen>

      <Specimen name="SectionRowSkeletons" span={2}>
        <Axis of="count">
          <div class="w-full">
            <SectionRowSkeletons count={3} />
          </div>
        </Axis>
        <Axis of="heights">
          <div class="w-full">
            <SectionRowSkeletons count={3} heights={[56, 88, 40]} />
          </div>
        </Axis>
      </Specimen>

      <Specimen name="ListTriad" span={2}>
        <Axis of="state">
          <div class="grid w-full gap-4 sm:grid-cols-3">
            <For each={["loading", "empty", "loaded"] as const}>
              {(state) => (
                <ListTriad
                  state={state}
                  skeleton={<SectionRowSkeletons count={2} />}
                  empty={<SectionMeta>Nothing here yet</SectionMeta>}
                >
                  <ListRow title="Lamp" />
                </ListTriad>
              )}
            </For>
          </div>
        </Axis>
      </Specimen>

      <Specimen name="ScrollArea">
        <ScrollArea class="border-border/50 bg-muted/20 h-32 w-full rounded-md border">
          <div class="space-y-1 p-3">
            <For each={Array.from({ length: 16 }, (_, i) => i + 1)}>
              {(n) => (
                <div class="bg-card/60 text-foreground rounded px-2 py-1 text-xs">Row {n}</div>
              )}
            </For>
          </div>
        </ScrollArea>
      </Specimen>

      <Specimen name="Carousel" span={3}>
        <Axis of="transition">
          <div class="grid w-full gap-4 lg:grid-cols-3">
            <div class="px-12">
              <Carousel loop class="w-full">
                <CarouselContent>
                  <For each={["slide 1", "slide 2", "slide 3"]}>
                    {(slide) => (
                      <CarouselItem>
                        <div class="border-border/50 bg-muted/30 text-foreground flex h-24 items-center justify-center rounded-md border text-xl font-semibold">
                          {slide}
                        </div>
                      </CarouselItem>
                    )}
                  </For>
                </CarouselContent>
                <CarouselDots class="mt-3" />
              </Carousel>
            </div>
            <div class="px-12">
              <Carousel transition="wipe" autoplay={2500} loop class="w-full">
                <CarouselContent>
                  <For each={["wipe 1", "wipe 2", "wipe 3"]}>
                    {(slide, i) => (
                      <CarouselItem>
                        <div
                          class="border-border/50 text-foreground flex h-24 items-center justify-center rounded-md border text-xl font-semibold"
                          style={{ background: `var(--chart-${i() + 1})` }}
                        >
                          {slide}
                        </div>
                      </CarouselItem>
                    )}
                  </For>
                </CarouselContent>
                <CarouselDots class="mt-3" />
              </Carousel>
            </div>
            <div class="px-12">
              <Carousel transition="fade" autoplay={2000} loop class="w-full">
                <CarouselContent>
                  <For each={["fade 1", "fade 2", "fade 3"]}>
                    {(slide, i) => (
                      <CarouselItem>
                        <div
                          class="border-border/50 text-foreground flex h-24 items-center justify-center rounded-md border text-xl font-semibold"
                          style={{ background: `var(--chart-${i() + 1})` }}
                        >
                          {slide}
                        </div>
                      </CarouselItem>
                    )}
                  </For>
                </CarouselContent>
                <CarouselDots class="mt-3" />
              </Carousel>
            </div>
          </div>
        </Axis>
      </Specimen>

      <Specimen name="AmbientScene" try="Let it snow" span={3}>
        <Axis of="intensity">
          <SnowyWall intensity={0.3} />
          <SnowyWall />
          <SnowyWall intensity={1} />
        </Axis>
        <LetItSnow />
      </Specimen>

      <Specimen name="Overlay">
        <div class="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-md">
          <div class="from-primary/60 via-accent/40 to-muted absolute inset-0 bg-gradient-to-br" />
          <div class="absolute inset-0 grid grid-cols-4 gap-2 p-3 opacity-70">
            <For each={Array.from({ length: 8 })}>
              {() => <div class="bg-foreground/30 rounded-full" />}
            </For>
          </div>
          <Overlay class="relative rounded-xl px-5 py-3">
            <span class="text-foreground text-sm font-medium">Floating panel</span>
          </Overlay>
        </div>
      </Specimen>
    </CatalogGroup>
  );
}
