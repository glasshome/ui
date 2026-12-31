import {
  createDeferred,
  createMemo,
  createSignal,
  For,
  Match,
  onFlush,
  refresh,
  Repeat,
  Show,
  Switch,
  untrack,
} from "solid-js";
import { focusedIn, focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { FIELD_CHROME } from "../lib/input-classes.js";
import { PICKER_LIST } from "../lib/picker-classes.js";
import { SECTION_INNER_RADIUS } from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { Alert } from "./alert.js";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHead,
} from "./alert-dialog.js";
import { Badge } from "./badge.js";
import { Button } from "./button.js";
import { formatBytes } from "./charts.js";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty.js";
import { Icon } from "./icon.js";
import { useUiFormat, useUiText } from "./locale.js";
import { mediaIndexErrorCopy, mediaStoreErrorCopy, toMediaStoreError } from "./media-copy.js";
import {
  createBrokenMedia,
  type ImagePreset,
  imagePreset,
  MEDIA_PAGE_SIZE,
  type MediaStore,
  type MediaStoreError,
  type MediaUrls,
  presetValue,
  type MediaIndex,
  type StoredMedia,
  sortMediaForClearing,
  useMediaStore,
  useMediaUrls,
} from "./media-store.js";
import { MediaTile } from "./media-tile.js";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "./pagination.js";
import { PickerTrigger } from "./picker-trigger.js";
import { Popover, PopoverAnchor, PopoverContent } from "./popover.js";
import { SectionMeta } from "./section-card.js";
import { Skeleton } from "./skeleton.js";

export interface ImagePickerProps {
  /** Sits on the trigger so a LabeledField's <Label for> points at a real control. */
  id?: string;
  value: string;
  onChange: (id: string) => void;
  /** Built-in pictures offered before the uploads; picking one stores `presetValue(key)`. */
  presets?: Record<string, ImagePreset>;
  class?: string;
}

export function ImagePicker(props: ImagePickerProps) {
  const store = useMediaStore();
  const urls = useMediaUrls();
  const text = useUiText();
  return (
    <Show
      when={store || props.presets}
      fallback={
        <div data-slot="image-picker" class={cn(props.class)}>
          <Alert tone="info">{text("ui.image-picker.unavailable")}</Alert>
        </div>
      }
    >
      <ImageGallery {...props} store={store} urls={urls} />
    </Show>
  );
}

type GalleryTile =
  | { kind: "preset"; key: string; preset: ImagePreset }
  | { kind: "media"; image: StoredMedia };

const tileKey = (tile: GalleryTile) =>
  tile.kind === "preset" ? `preset:${tile.key}` : `media:${tile.image.id}`;
const presetOf = (tile: GalleryTile) => (tile.kind === "preset" ? tile : undefined);
const mediaOf = (tile: GalleryTile) => (tile.kind === "media" ? tile.image : undefined);

function PresetTile(props: { preset: ImagePreset; selected: boolean; onSelect: () => void }) {
  const text = useUiText();
  return (
    <div data-slot="image-picker-preset" class="relative min-w-0">
      <button
        type="button"
        aria-label={text("ui.image-picker.use", { name: props.preset.label })}
        aria-pressed={props.selected ? "true" : "false"}
        onClick={() => props.onSelect()}
        class={cn(
          FIELD_CHROME,
          SECTION_INNER_RADIUS,
          "relative block aspect-square w-full overflow-hidden",
          props.selected && "ring-foreground ring-2",
        )}
      >
        <img
          src={props.preset.thumb}
          alt={props.preset.label}
          loading="lazy"
          decoding="async"
          class="absolute inset-0 h-full w-full object-cover"
        />
      </button>
      <Badge tone="var(--muted-foreground)" class="pointer-events-none absolute bottom-1 left-1">
        {text("ui.image-picker.built-in")}
      </Badge>
    </div>
  );
}

function ImageGallery(
  props: ImagePickerProps & { store: MediaStore | undefined; urls: MediaUrls | undefined },
) {
  const store = untrack(() => props.store);
  const text = useUiText();
  const format = useUiFormat();
  const uploadedUrl = () => props.urls?.url(props.value);

  const [open, setOpen] = createSignal(false);
  const [everOpened, setEverOpened] = createSignal(false);
  const [error, setError] = createSignal<MediaStoreError>();
  const [pendingDelete, setPendingDelete] = createSignal<StoredMedia>();
  const [thumbBroken, setThumbBroken] = createSignal(false);
  const [uploading, setUploading] = createSignal(false);
  const [page, setPage] = createSignal(0);
  const thumbUrl = (id: string) => store?.url(id, "thumb") ?? "";
  const brokenTiles = createBrokenMedia(thumbUrl);
  let fileInput: HTMLInputElement | undefined;
  let uploadButton: HTMLButtonElement | undefined;
  let panel: HTMLElement | undefined;

  // Deferred: a reload keeps the gallery up, and an older answer never lands over a newer one.
  const index = createDeferred<{ value?: MediaIndex; error?: unknown }>(() => {
    if (!everOpened() || !store) return {};
    return store.index().then(
      (value) => ({ value }),
      (error: unknown) => ({ error }),
    );
  });
  const indexError = createMemo(() => {
    const error = index().error;
    return error === undefined ? undefined : toMediaStoreError(error);
  });
  const loaded = () => index().value;
  const sorted = createMemo(() => sortMediaForClearing(loaded()?.media ?? []));
  const presetTiles = createMemo(() =>
    Object.entries(props.presets ?? {}).map(([key, preset]): GalleryTile => ({
      kind: "preset",
      key,
      preset,
    })),
  );
  // Built-in pictures lead the grid; the household's uploads follow them.
  const tiles = createMemo<GalleryTile[]>(() => [
    ...presetTiles(),
    ...sorted().map((image): GalleryTile => ({ kind: "media", image })),
  ]);
  const pageCount = createMemo(() => Math.max(1, Math.ceil(tiles().length / MEDIA_PAGE_SIZE)));
  const current = createMemo(() => Math.min(page(), pageCount() - 1));
  const pageTiles = createMemo(() =>
    tiles().slice(current() * MEDIA_PAGE_SIZE, current() * MEDIA_PAGE_SIZE + MEDIA_PAGE_SIZE),
  );
  const deleteDescription = createMemo(() => {
    const used = pendingDelete()?.usedBy ?? 0;
    return text("ui.image-picker.delete-line", { used });
  });

  const chosenPreset = () => {
    const key = imagePreset(props.value);
    return key === undefined ? undefined : props.presets?.[key];
  };

  const pick = (value: string) => {
    // Its own flush: async work onChange starts would hold a close written beside it.
    onFlush(() => setOpen(false));
    props.onChange(props.value === value ? "" : value);
    setThumbBroken(false);
  };

  const clearImage = () => {
    props.onChange("");
    setThumbBroken(false);
  };

  // A gallery reopened after a failed upload starts clean; a stale banner reads as a fresh failure.
  const openGallery = (next: boolean) => {
    if (next && !open()) {
      setEverOpened(true);
      setError(undefined);
      setPage(0);
    }
    setOpen(next);
  };

  const step = (delta: number) =>
    setPage(Math.min(Math.max(current() + delta, 0), pageCount() - 1));

  // A store rejection is picker state, never an unhandled rejection escaping the tree.
  const fail = (cause: unknown) => {
    const error = toMediaStoreError(cause);
    setError(error.kind === "announced" ? undefined : error);
  };

  // A control that disables or leaves drops focus to the page, which a sealed dialog's trap moves outside, closing the gallery.
  const holdFocus = () => focusWithoutTracking(panel);
  const focused = () => (panel ? focusedIn(panel) : null);
  const focusLost = () => {
    const at = focused();
    return !at || at === document.body;
  };
  let deleteFrom: Element | null | undefined;
  let deleteConfirmed = false;
  let confirmation: HTMLElement | undefined;
  const focusLeaving = () => {
    const at = focused();
    return focusLost() || at === deleteFrom || (!!at && !!confirmation?.contains(at));
  };

  const handleUpload = async (file: File) => {
    setError(undefined);
    setUploading(true);
    try {
      if (!store) return;
      const uploaded = await store.upload(file);
      await refresh(index);
      props.onChange(uploaded.id);
    } catch (cause) {
      fail(cause);
    } finally {
      setUploading(false);
    }
  };

  const confirmDelete = async () => {
    const target = pendingDelete();
    if (!target) return;
    deleteConfirmed = true;
    setError(undefined);
    try {
      await store?.remove(target.id);
      if (focusLeaving()) holdFocus();
      await refresh(index);
    } catch (cause) {
      fail(cause);
    } finally {
      setPendingDelete(undefined);
    }
  };

  return (
    <div data-slot="image-picker" class={cn(props.class)}>
      <Popover surface="field" open={open()} onOpenChange={openGallery} modal>
        <PopoverAnchor as="div">
          <PickerTrigger
            id={props.id}
            slot="image-picker-trigger"
            open={open()}
            onToggle={() => openGallery(!open())}
            onClear={props.value ? clearImage : undefined}
            clearLabel={text("ui.image-picker.clear")}
          >
            <Show
              when={!thumbBroken() && props.value && (chosenPreset() ?? uploadedUrl())}
              fallback={
                <>
                  <Icon
                    icon={thumbBroken() ? "lucide:image-off" : "lucide:image"}
                    width={18}
                    height={18}
                    class="text-muted-foreground shrink-0"
                  />
                  <span class="text-muted-foreground flex-1 truncate text-left">
                    {text(thumbBroken() ? "ui.image-picker.broken" : "ui.image-picker.choose")}
                  </span>
                </>
              }
            >
              <img
                src={chosenPreset()?.thumb ?? uploadedUrl()}
                alt=""
                width={24}
                height={24}
                decoding="async"
                class="size-6 shrink-0 rounded-sm object-cover"
                onError={() => setThumbBroken(true)}
              />
              <span class="flex-1 truncate text-left">
                {chosenPreset()?.label ?? text("ui.image-picker.selected")}
              </span>
            </Show>
          </PickerTrigger>
        </PopoverAnchor>
        <PopoverContent
          ref={(el: HTMLElement) => (panel = el)}
          tabindex={-1}
          class="min-w-72"
          // A key pressed as the gallery opens lands on the panel, never on a tile it would pick.
          onOpenAutoFocus={(event: Event) => {
            event.preventDefault();
            focusWithoutTracking(panel);
          }}
          onInteractOutside={(event) => {
            // The delete confirmation takes focus; the gallery stays open to show the result.
            if (pendingDelete()) event.preventDefault();
            else setOpen(false);
          }}
        >
          {/* The panel owns no padding: the gallery body owns its own inset. */}
          <div data-slot="image-picker-body" class="flex flex-col gap-3 p-3">
            <Show when={error()}>
              {(err) => (
                <Alert tone="destructive" role="alert">
                  {mediaStoreErrorCopy(err(), text, format)}
                </Alert>
              )}
            </Show>
            <Show when={indexError()}>
              {(failure) => (
                // role="status": the gallery is explaining itself, not raising an alarm.
                <Empty role="status">
                  <EmptyHeader>
                    <EmptyMedia media="icon">
                      <Icon icon="lucide:image-off" width={24} height={24} />
                    </EmptyMedia>
                    <EmptyTitle>{text("ui.image-picker.index-failed")}</EmptyTitle>
                    <EmptyDescription>{mediaIndexErrorCopy(failure(), text)}</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      data-slot="image-picker-retry"
                      onClick={async () => {
                        holdFocus();
                        await refresh(index);
                        const again = panel?.querySelector<HTMLElement>(
                          '[data-slot="image-picker-retry"]',
                        );
                        if (focused() === panel) focusWithoutTracking(again);
                      }}
                    >
                      {text("ui.image-picker.retry")}
                    </Button>
                  </EmptyContent>
                </Empty>
              )}
            </Show>
            <Show
              when={tiles().length > 0}
              fallback={
                <Switch>
                  <Match when={store && !loaded() && !indexError()}>
                    <div data-slot="image-picker-loading" class="grid grid-cols-3 gap-2">
                      <Repeat count={6}>{() => <Skeleton class="aspect-square" />}</Repeat>
                    </div>
                  </Match>
                  <Match when={loaded()}>
                    <Empty>
                      <EmptyHeader>
                        <EmptyMedia media="icon">
                          <Icon icon="lucide:image" width={24} height={24} />
                        </EmptyMedia>
                        <EmptyTitle>{text("ui.image-picker.empty")}</EmptyTitle>
                        <EmptyDescription>{text("ui.image-picker.empty-hint")}</EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  </Match>
                </Switch>
              }
            >
              <div
                data-slot="image-picker-gallery"
                class={cn("grid grid-cols-3 gap-2", PICKER_LIST, "overflow-x-hidden")}
              >
                <For each={pageTiles()} keyed={tileKey}>
                  {(tile) => (
                    <Switch>
                      <Match when={presetOf(tile())}>
                        {(preset) => (
                          <PresetTile
                            preset={preset().preset}
                            selected={props.value === presetValue(preset().key)}
                            onSelect={() => pick(presetValue(preset().key))}
                          />
                        )}
                      </Match>
                      <Match when={mediaOf(tile())}>
                        {(image) => (
                          <MediaTile
                            item={image()}
                            thumbUrl={thumbUrl(image().id)}
                            label={text("ui.image-picker.use", { name: image().id })}
                            broken={brokenTiles.isBroken(image())}
                            markUnused
                            selected={props.value === image().id}
                            onSelect={() => pick(image().id)}
                            onBroken={() => brokenTiles.markBroken(image())}
                            onDelete={
                              store?.canRemove === false
                                ? undefined
                                : () => {
                                    deleteFrom = focused();
                                    deleteConfirmed = false;
                                    setPendingDelete(image());
                                  }
                            }
                          />
                        )}
                      </Match>
                    </Switch>
                  )}
                </For>
              </div>
              <Show when={pageCount() > 1}>
                <Pagination>
                  <PaginationContent class="w-full justify-between">
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        aria-disabled={current() === 0 ? "true" : "false"}
                        class={current() === 0 ? "pointer-events-none opacity-50" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          step(-1);
                        }}
                      />
                    </PaginationItem>
                    <PaginationItem data-testid="image-picker-page-label">
                      <SectionMeta>
                        {text("ui.image-picker.page", { page: current() + 1, count: pageCount() })}
                      </SectionMeta>
                    </PaginationItem>
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        aria-disabled={current() === pageCount() - 1 ? "true" : "false"}
                        class={
                          current() === pageCount() - 1
                            ? "pointer-events-none opacity-50"
                            : undefined
                        }
                        onClick={(event) => {
                          event.preventDefault();
                          step(1);
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </Show>
            </Show>
            <Show when={loaded()?.usage}>
              {(u) => (
                <SectionMeta>
                  {text("ui.image-picker.usage", {
                    used: formatBytes(u().bytes, format),
                    limit: formatBytes(u().limitBytes, format),
                    files: u().files,
                    limitFiles: u().limitFiles,
                  })}
                </SectionMeta>
              )}
            </Show>
            <Show
              when={store}
              fallback={<SectionMeta>{text("ui.image-picker.unavailable")}</SectionMeta>}
            >
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                data-testid="image-upload-input"
                class="hidden"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  e.currentTarget.value = "";
                  if (file) void handleUpload(file);
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                ref={uploadButton}
                data-slot="image-picker-upload"
                busy={uploading()}
                onClick={() => fileInput?.click()}
              >
                <Icon icon="lucide:upload" width={14} height={14} />
                {text(uploading() ? "ui.image-picker.uploading" : "ui.image-picker.upload")}
              </Button>
            </Show>
          </div>
        </PopoverContent>
      </Popover>
      <AlertDialog
        open={pendingDelete() !== undefined}
        onOpenChange={(next) => {
          if (!next) setPendingDelete(undefined);
        }}
      >
        <AlertDialogContent
          ref={(el: HTMLElement) => (confirmation = el)}
          onCloseAutoFocus={(event: Event) => {
            // The confirmation has no trigger to return to; the page would get focus and the gallery would close.
            event.preventDefault();
            if (!deleteConfirmed && deleteFrom instanceof HTMLElement && deleteFrom.isConnected) {
              focusWithoutTracking(deleteFrom);
            } else holdFocus();
          }}
        >
          <AlertDialogHead
            icon="lucide:image-off"
            tone="var(--destructive)"
            title={text("ui.image-picker.delete-title")}
            line={deleteDescription()}
          />
          <AlertDialogFooter>
            <AlertDialogCancel aria-label={text("ui.dialog.cancel")}>
              {text("ui.dialog.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              aria-label={text("ui.image-picker.delete")}
              onClick={() => void confirmDelete()}
            >
              {text("ui.image-picker.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
