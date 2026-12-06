import { buttonVariants } from "../../src";
import { createSignal, For, Show } from "solid-js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHead,
  Avatar,
  AvatarFallback,
  Button,
  Collapsible,
  ConfirmDialog,
  CollapsibleContent,
  CollapsibleTrigger,
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHead,
  DockedPanel,
  DockedPanelBody,
  DockedPanelFooter,
  DockedPanelHeader,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogHead,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Spotlight,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../src/solid";
import {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHandle,
  BottomSheetOverlay,
  BottomSheetPortal,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "../../src/solid/bottom-sheet/index.js";
import { Icon } from "../../src/solid/icon.js";
import { CatalogGroup, Specimen } from "../CatalogKit";

/* Dev-only: keeps a specimen open across HMR full-reloads (any edit to a
 * shared lib constant like OVERLAY_SURFACE reloads the whole gallery, which
 * would otherwise close every open overlay and lose scroll position). */
function usePersistentOpen(key: string) {
  const storageKey = `impeccable-open:${key}`;
  const [open, setOpenSignal] = createSignal(sessionStorage.getItem(storageKey) === "1");
  const setOpen = (value: boolean) => {
    setOpenSignal(value);
    sessionStorage.setItem(storageKey, value ? "1" : "0");
  };
  return [open, setOpen] as const;
}

/* 30 rows: the specimen only proves the scroll contract (bar inside the panel
 * edge, header and footer pinned) if the body actually overflows. */
function DemoRows(props: { count?: number }) {
  return (
    <For each={Array.from({ length: props.count ?? 30 }, (_, i) => i + 1)}>
      {(i) => (
        <div class="border-border/50 flex items-center justify-between rounded-md border px-3 py-2">
          <span class="text-foreground text-sm">Living room lamp {i}</span>
          <span class="text-muted-foreground text-xs">on</span>
        </div>
      )}
    </For>
  );
}

function HeaderAction() {
  return (
    <Button variant="ghost" size="sm">
      <Icon icon="lucide:rotate-ccw" width={16} height={16} /> Reset
    </Button>
  );
}

export function OverlaysCatalog() {
  const [dialogOpen, setDialogOpen] = usePersistentOpen("dialog");
  const [sheetOpen, setSheetOpen] = usePersistentOpen("sheet");
  const [docked, setDocked] = createSignal(false);
  const [dockedCollapsed, setDockedCollapsed] = createSignal(false);
  const [tabsOpen, setTabsOpen] = usePersistentOpen("dialog-header-tabs");
  const [alertOpen, setAlertOpen] = createSignal(false);
  const [responsiveOpen, setResponsiveOpen] = createSignal(false);
  const [tab, setTab] = createSignal("controls");
  const [confirmOpen, setConfirmOpen] = createSignal(false);
  const [anchorOpen, setAnchorOpen] = createSignal(false);
  const [spotlightOpen, setSpotlightOpen] = createSignal(false);
  const [spotlightScrim, setSpotlightScrim] = createSignal(true);
  const [spotlightTarget, setSpotlightTarget] = createSignal<HTMLButtonElement>();
  return (
    <CatalogGroup id="cat-overlays" title="Overlays">
      <Specimen name="Dialog" try="Open dialog">
        <Dialog open={dialogOpen()} onOpenChange={setDialogOpen}>
          <Button variant="outline" onClick={() => setDialogOpen(true)}>
            Open dialog
          </Button>
          <DialogContent>
            <DialogHead
              avatar={
                <Avatar class="size-11">
                  <AvatarFallback>AL</AvatarFallback>
                </Avatar>
              }
              title="Package dialog"
              line="Confirm actions, edit records, link devices."
              action={<HeaderAction />}
            />
            <DialogBody>
              <DemoRows />
            </DialogBody>
            <DialogFooter>
              <DialogClose>Cancel</DialogClose>
              <Button>Confirm</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Specimen>

      <Specimen name="AlertDialog" try="Delete widget">
        <AlertDialog open={alertOpen()} onOpenChange={setAlertOpen}>
          <Button variant="destructive" onClick={() => setAlertOpen(true)}>
            Delete widget
          </Button>
          <AlertDialogContent>
            <AlertDialogHead
              icon="lucide:trash-2"
              tone="var(--destructive)"
              title="Delete this widget?"
              line="It leaves every dashboard."
            />
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Specimen>

      <Specimen name="DockedPanel" try="Open docked panel">
        <Button variant="outline" onClick={() => setDocked(!docked())}>
          {docked() ? "Close docked panel" : "Open docked panel"}
        </Button>
        <DockedPanel
          open={docked()}
          aria-label="Theme studio"
          collapsed={dockedCollapsed()}
          onCollapsedChange={setDockedCollapsed}
        >
          <DockedPanelHeader>
            <span class="font-semibold">Live editor</span>
          </DockedPanelHeader>
          <DockedPanelBody>
            <DemoRows />
          </DockedPanelBody>
          <DockedPanelFooter>
            <Button variant="ghost" onClick={() => setDocked(false)}>
              Cancel
            </Button>
            <Button class="flex-1">Save</Button>
          </DockedPanelFooter>
        </DockedPanel>
      </Specimen>

      <Specimen name="Sheet" try="Open sheet">
        <Sheet open={sheetOpen()} onOpenChange={setSheetOpen}>
          <SheetTrigger as={Button} variant="outline">
            Open sheet
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader action={<HeaderAction />}>
              <SheetTitle>Widget settings</SheetTitle>
              <SheetDescription>Edit-in-place panel that slides from the edge.</SheetDescription>
            </SheetHeader>
            <SheetBody>
              <DemoRows />
            </SheetBody>
            <SheetFooter>
              <SheetClose>Cancel</SheetClose>
              <Button>Save</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </Specimen>

      {/* The raw surface: handle plus one scrolling Body, the shape the mobile
			    pickers wear. A titled, footed sheet is a ResponsiveDialog. */}
      <Specimen name="BottomSheet" try="Open bottom sheet">
        <BottomSheet>
          <BottomSheetTrigger class={buttonVariants({ variant: "outline" })}>
            Open bottom sheet
          </BottomSheetTrigger>
          <BottomSheetPortal>
            <BottomSheetOverlay />
            <BottomSheetContent>
              <BottomSheetHandle />
              <BottomSheetBody>
                <BottomSheetTitle>Bottom sheet</BottomSheetTitle>
                <BottomSheetDescription>
                  Drag-to-dismiss panel with snap points, the mobile-native surface.
                </BottomSheetDescription>
                <DemoRows />
                <BottomSheetClose class={buttonVariants({ variant: "outline" })}>
                  Close
                </BottomSheetClose>
              </BottomSheetBody>
            </BottomSheetContent>
          </BottomSheetPortal>
        </BottomSheet>
      </Specimen>

      <Specimen name="Popover" try="Open popover">
        <Popover>
          <PopoverTrigger as={Button} variant="outline">
            Open popover
          </PopoverTrigger>
          <PopoverContent class="w-56">
            <p class="text-foreground text-sm font-medium">Quick note</p>
            <p class="text-muted-foreground mt-1 text-sm">
              Lightweight anchored surface for extra context.
            </p>
          </PopoverContent>
        </Popover>
      </Specimen>

      <Specimen name="DropdownMenu" try="Actions">
        <DropdownMenu>
          <DropdownMenuTrigger as={Button} variant="outline">
            Actions
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Widget</DropdownMenuLabel>
              <DropdownMenuItem>
                <Icon icon="lucide:pencil" width={16} height={16} /> Edit
                <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Icon icon="lucide:copy" width={16} height={16} /> Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem class="text-destructive">
                <Icon icon="lucide:trash-2" width={16} height={16} /> Delete
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </Specimen>

      <Specimen name="ContextMenu" try="Right-click me">
        <ContextMenu>
          <ContextMenuTrigger class="border-border/60 bg-muted/20 text-muted-foreground flex h-16 w-full items-center justify-center rounded-md border border-dashed text-xs">
            Right-click me
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuGroup>
              <ContextMenuLabel>Widget</ContextMenuLabel>
              <ContextMenuItem>
                <Icon icon="lucide:pencil" width={16} height={16} /> Edit
                <ContextMenuShortcut>⌘E</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem>
                <Icon icon="lucide:copy" width={16} height={16} /> Duplicate
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem tone="var(--destructive)">
                <Icon icon="lucide:trash-2" width={16} height={16} /> Delete
              </ContextMenuItem>
            </ContextMenuGroup>
          </ContextMenuContent>
        </ContextMenu>
      </Specimen>

      <Specimen name="ContextMenuSub" try="Right-click for view options">
        <ContextMenu>
          <ContextMenuTrigger class="border-border/60 bg-muted/20 text-muted-foreground flex h-16 w-full items-center justify-center rounded-md border border-dashed text-xs">
            Right-click for view options
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuCheckboxItem defaultChecked>Show hidden widgets</ContextMenuCheckboxItem>
            <ContextMenuSeparator />
            <ContextMenuRadioGroup defaultValue="grid">
              <ContextMenuRadioItem value="grid">Grid</ContextMenuRadioItem>
              <ContextMenuRadioItem value="list">List</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
            <ContextMenuSeparator />
            <ContextMenuSub>
              <ContextMenuSubTrigger>Sort by</ContextMenuSubTrigger>
              <ContextMenuSubContent>
                <ContextMenuItem>Name</ContextMenuItem>
                <ContextMenuItem>Last changed</ContextMenuItem>
              </ContextMenuSubContent>
            </ContextMenuSub>
          </ContextMenuContent>
        </ContextMenu>
      </Specimen>

      <Specimen name="DropdownMenuRadioGroup" try="Sort by">
        <DropdownMenu>
          <DropdownMenuTrigger as={Button} variant="outline">
            Sort by
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Sort widgets</DropdownMenuLabel>
              <DropdownMenuRadioGroup defaultValue="name">
                <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="changed">Last changed</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="size">Size</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </Specimen>

      <Specimen name="PopoverAnchor" try="Choose a scene">
        <Popover surface="field" open={anchorOpen()} onOpenChange={setAnchorOpen}>
          <PopoverAnchor as="div" class="w-full max-w-xs">
            <Button
              variant="outline"
              class="w-full justify-between"
              onClick={() => setAnchorOpen(!anchorOpen())}
            >
              Choose a scene
              <Icon icon="lucide:chevron-down" width={16} height={16} />
            </Button>
          </PopoverAnchor>
          <PopoverContent>
            <p class="text-muted-foreground p-3 text-sm">Evening, Movie night, Away</p>
          </PopoverContent>
        </Popover>
      </Specimen>

      <Specimen name="Spotlight" try="Point at me">
        <div class="flex items-center gap-3">
          <Button
            ref={setSpotlightTarget}
            variant="outline"
            onClick={() => setSpotlightOpen(!spotlightOpen())}
          >
            Point at me
          </Button>
          <Switch
            checked={spotlightScrim()}
            onChange={setSpotlightScrim}
            aria-label="Dim the rest of the screen"
          />
        </div>
        <Show when={spotlightOpen()}>
          <Spotlight
            target={spotlightTarget()}
            scrim={spotlightScrim()}
            onSkip={() => setSpotlightOpen(false)}
          >
            <p class="text-foreground text-sm">This is the button. Press it to move on.</p>
          </Spotlight>
        </Show>
      </Specimen>

      <Specimen name="Collapsible" try="Advanced filters" span={2}>
        <Collapsible class="w-full">
          <CollapsibleTrigger class="text-foreground flex w-full items-center justify-between gap-2 text-sm">
            <span class="inline-flex items-center gap-2">
              <Icon icon="lucide:search" width={16} height={16} class="size-4" /> Advanced filters
            </span>
            <Icon
              icon="lucide:chevron-down"
              width={16}
              height={16}
              class="text-muted-foreground size-4"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div class="border-border/50 bg-muted/20 text-muted-foreground rounded-md border p-3 text-sm">
              Extra options revealed on demand, animated open and closed.
            </div>
          </CollapsibleContent>
        </Collapsible>
      </Specimen>

      <Specimen name="DialogHead" try="Open tabbed dialog">
        <Dialog open={tabsOpen()} onOpenChange={setTabsOpen}>
          <Button variant="outline" onClick={() => setTabsOpen(true)}>
            Open tabbed dialog
          </Button>
          <DialogContent size="xl">
            <Tabs value={tab()} onChange={setTab} layout="split">
              <DialogHead
                icon="lucide:lamp"
                wrap
                title="Living room lamp"
                line="The tab row rides the header action slot."
                action={
                  <TabsList class="w-auto">
                    <TabsTrigger value="controls">
                      <Icon icon="lucide:sliders-horizontal" width={14} height={14} />
                      Controls
                    </TabsTrigger>
                    <TabsTrigger value="edit">
                      <Icon icon="lucide:pencil" width={14} height={14} />
                      Edit
                    </TabsTrigger>
                    <TabsTrigger value="debug">
                      <Icon icon="lucide:bug" width={14} height={14} />
                      Debug
                    </TabsTrigger>
                  </TabsList>
                }
              />
              <DialogBody>
                <TabsContent value="controls">
                  <DemoRows count={12} />
                </TabsContent>
                <TabsContent value="edit">
                  <DemoRows count={4} />
                </TabsContent>
                <TabsContent value="debug">
                  <p class="text-muted-foreground text-sm">No debug payload.</p>
                </TabsContent>
              </DialogBody>
              <DialogFooter>
                <DialogClose>Cancel</DialogClose>
                <Button>Save</Button>
              </DialogFooter>
            </Tabs>
          </DialogContent>
        </Dialog>
      </Specimen>

      <Specimen name="ConfirmDialog" try="Remove Anna">
        <Button variant="outline" onClick={() => setConfirmOpen(true)}>
          Remove Anna
        </Button>
        <ConfirmDialog
          open={confirmOpen()}
          onOpenChange={setConfirmOpen}
          icon="lucide:user-minus"
          title="Remove Anna?"
          line="She loses access to this home right away."
          actionLabel="Remove"
          onConfirm={() => setConfirmOpen(false)}
        />
      </Specimen>

      <Specimen name="ResponsiveDialog" try="Open responsive">
        <ResponsiveDialog open={responsiveOpen()} onOpenChange={setResponsiveOpen}>
          <Button variant="outline" onClick={() => setResponsiveOpen(true)}>
            Open responsive
          </Button>
          <ResponsiveDialogContent>
            <ResponsiveDialogHead
              icon="lucide:smartphone"
              tone="var(--material-accent)"
              title="Adaptive dialog"
              line="A dialog on desktop, a bottom sheet on a phone."
              action={<HeaderAction />}
            />
            <ResponsiveDialogBody>
              <DemoRows />
            </ResponsiveDialogBody>
            <ResponsiveDialogFooter>
              <ResponsiveDialogClose>Close</ResponsiveDialogClose>
              <Button>Save</Button>
            </ResponsiveDialogFooter>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </Specimen>
    </CatalogGroup>
  );
}
