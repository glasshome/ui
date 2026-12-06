import { For, onCleanup } from "solid-js";
import { startMotionWindow } from "../../src/index.js";
import {
  AspectRatio,
  Badge,
  Button,
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  FactRow,
  ListRow,
  Overlay,
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  RowActions,
  ScrollArea,
  ScrollBar,
  SectionCard,
  SectionIcon,
  SectionLabel,
  SectionMeta,
  SectionRow,
  SectionRowSkeletons,
  SectionTitle,
} from "../../src/solid";
import { Axis, CatalogGroup, Specimen } from "../CatalogKit";
import { SnowyWall } from "../components/ambient-scene/scenarios";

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
  return (
    <CatalogGroup id="cat-layout" title="Layout, cards & media">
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
              actions={<RowActions onEdit={() => {}} onDelete={() => {}} />}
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

      <Specimen name="SectionLabel">
        <div class="flex flex-col gap-1">
          <SectionTitle>SectionTitle</SectionTitle>
          <SectionLabel>SectionLabel</SectionLabel>
          <SectionMeta>SectionMeta</SectionMeta>
        </div>
      </Specimen>

      <Specimen name="SectionRowSkeletons" span={2}>
        <Axis of="count">
          <div class="w-full">
            <SectionRowSkeletons count={3} />
          </div>
        </Axis>
      </Specimen>

      <Specimen name="AspectRatio" state="16 / 9">
        <div class="w-full max-w-[240px]">
          <AspectRatio
            ratio={16 / 9}
            class="border-border/50 bg-muted overflow-hidden rounded-md border"
          >
            <div class="from-muted to-muted/40 text-muted-foreground flex size-full items-center justify-center bg-gradient-to-br font-mono text-xs">
              16 / 9
            </div>
          </AspectRatio>
        </div>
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
          <ScrollBar orientation="vertical" />
        </ScrollArea>
      </Specimen>

      <Specimen name="Carousel" span={3}>
        <Axis of="transition">
          <div class="grid w-full gap-4 lg:grid-cols-3">
            <div class="px-12">
              <Carousel opts={{ loop: true }} class="w-full">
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
                <CarouselPrevious />
                <CarouselNext />
              </Carousel>
            </div>
            <div class="px-12">
              <Carousel transition="wipe" autoplay={2500} opts={{ loop: true }} class="w-full">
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
              <Carousel transition="fade" autoplay={2000} opts={{ loop: true }} class="w-full">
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

      <Specimen name="ResizablePanelGroup" span={2}>
        <Axis of="direction">
          <div class="border-border/50 h-40 w-full overflow-hidden rounded-md border">
            <ResizablePanelGroup direction="horizontal">
              <ResizablePanel defaultSize={40} minSize={20}>
                <div class="bg-muted/30 text-muted-foreground flex h-full items-center justify-center p-4 font-mono text-xs">
                  Sidebar
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize={60} minSize={20}>
                <div class="bg-card/40 text-muted-foreground flex h-full items-center justify-center p-4 font-mono text-xs">
                  Content
                </div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </Axis>
      </Specimen>
    </CatalogGroup>
  );
}
