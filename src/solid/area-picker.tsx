import { createMemo, createSignal, For, onFlush, Show } from "solid-js";
import { focusWithoutTracking } from "../lib/behavior/focus-scope.js";
import { MENU_ITEM, MENU_ITEM_RADIUS } from "../lib/menu-classes.js";
import { PICKER_LIST } from "../lib/picker-classes.js";
import { cn } from "../lib/utils.js";
import { useEntityData } from "./entity-data.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";
import { PickerRow } from "./picker-row.js";
import { PickerSearch } from "./picker-search.js";
import { PickerTrigger } from "./picker-trigger.js";
import { Popover, PopoverAnchor, PopoverContent } from "./popover.js";
import { SelectionScope } from "./selection.js";

interface AreaPickerBaseProps {
  placeholder?: string;
  class?: string;
  /** false: a re-tap on the picked area keeps it instead of clearing. */
  allowClear?: boolean;
  /** A read-only caller renders the real picker dimmed, never a plain text line. */
  disabled?: boolean;
  /** Id of the element naming the trigger, for forms that label it outside. */
  "aria-labelledby"?: string;
}

interface AreaPickerSingleProps extends AreaPickerBaseProps {
  multiple?: false;
  value: string;
  onChange: (value: string) => void;
}

interface AreaPickerMultiProps extends AreaPickerBaseProps {
  multiple: true;
  value: string[];
  onChange: (value: string[]) => void;
}

type AreaPickerProps = AreaPickerSingleProps | AreaPickerMultiProps;

export function AreaPicker(props: AreaPickerProps) {
  const data = useEntityData();
  const text = useUiText();
  const [open, setOpen] = createSignal(false);
  const [search, setSearch] = createSignal("");
  let searchRef: HTMLInputElement | undefined;

  const areas = data.useAreas();

  const areaList = createMemo(() =>
    areas().map((a) => ({
      id: a.id,
      name: a.name,
      icon: a.icon,
      entityCount: a.entityIds.length,
    })),
  );

  const filtered = createMemo(() => {
    const q = search().trim().toLowerCase();
    if (!q) return areaList();
    return areaList().filter(
      (a) => a.name.toLowerCase().includes(q) || a.id.toLowerCase().includes(q),
    );
  });

  const multi = () => props.multiple === true;
  const picked = () => (props.multiple === true ? props.value : []);
  const single = () => (props.multiple === true ? "" : props.value);
  // Only ids the home still has: a stale grant shows as its own greyed row and
  // leaves the value on the next toggle.
  const selected = createMemo(() => {
    return picked().filter((id) => areaList().some((a) => a.id === id));
  });
  const missing = createMemo(() => {
    const q = search().trim().toLowerCase();
    return picked()
      .filter((id) => !areaList().some((a) => a.id === id))
      .filter((id) => !q || id.toLowerCase().includes(q));
  });
  const isSelected = (areaId: string) =>
    multi() ? selected().includes(areaId) : single() === areaId;

  const triggerArea = createMemo(() => {
    if (!multi()) {
      const v = single();
      return v ? areaList().find((a) => a.id === v) : undefined;
    }
    const only = selected();
    return only.length === 1 ? areaList().find((a) => a.id === only[0]) : undefined;
  });

  // Hover wins; otherwise the highlight rests on a selected row (in multi mode the first still listed).
  const [hovered, setHovered] = createSignal<string | null>(null);
  const restingId = createMemo(() => {
    const list = filtered();
    if (!multi()) return list.some((a) => a.id === single()) ? single() : null;
    const ids = selected();
    return list.find((a) => ids.includes(a.id))?.id ?? null;
  });
  const highlightedId = () => hovered() ?? restingId();

  // A re-tap on the picked area clears it, the way every other picker toggles.
  const selectArea = (areaId: string) => {
    if (props.disabled) return;
    // Its own flush: async work onChange starts would hold a close written beside it.
    onFlush(() => {
      setOpen(false);
      setSearch("");
    });
    if (props.multiple === true) return;
    props.onChange(areaId === props.value && props.allowClear !== false ? "" : areaId);
  };

  const showTriggerClear = () =>
    props.allowClear !== false && (multi() ? selected().length > 0 : Boolean(single()));

  const clearSelection = () => {
    if (props.disabled) return;
    if (props.multiple === true) props.onChange([]);
    else props.onChange("");
  };

  const toggleArea = (areaId: string) => {
    if (props.disabled) return;
    if (props.multiple !== true) return;
    const current = selected();
    props.onChange(
      current.includes(areaId) ? current.filter((id) => id !== areaId) : [...current, areaId],
    );
  };

  return (
    <Popover
      surface="field"
      open={open()}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setOpen(false);
          setSearch("");
        }
      }}
      modal
    >
      <PopoverAnchor as="div" class={props.class}>
        <PickerTrigger
          slot="area-picker-trigger"
          open={open()}
          onToggle={() => setOpen(!open())}
          aria-labelledby={props["aria-labelledby"]}
          disabled={props.disabled}
          onClear={showTriggerClear() ? clearSelection : undefined}
          clearLabel={text(multi() ? "ui.area-picker.clear-many" : "ui.area-picker.clear-one")}
        >
          <Show
            when={triggerArea()}
            fallback={
              <Show
                when={selected().length > 1}
                fallback={
                  <span class="text-muted-foreground flex-1 text-left">
                    {props.placeholder ??
                      text(multi() ? "ui.area-picker.select-many" : "ui.area-picker.select-one")}
                  </span>
                }
              >
                <span class="flex-1 truncate text-left">
                  {text("ui.area-picker.rooms", { count: selected().length })}
                </span>
              </Show>
            }
          >
            {(area) => (
              <>
                <div class="flex size-4 shrink-0 items-center justify-center">
                  <Icon icon={area().icon || "mdi:home-floor-1"} width={16} height={16} />
                </div>
                <span class="flex-1 truncate text-left">{area().name}</span>
              </>
            )}
          </Show>
        </PickerTrigger>
      </PopoverAnchor>
      <PopoverContent
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          // preventScroll: the panel is portalled at (0,0) until the popper places it.
          focusWithoutTracking(searchRef);
        }}
        onInteractOutside={() => setOpen(false)}
      >
        <div class="flex flex-col">
          <PickerSearch
            inputRef={(el) => {
              searchRef = el;
            }}
            value={search()}
            onChange={setSearch}
            placeholder={text("ui.area-picker.search-placeholder")}
            aria-label={text("ui.area-picker.search")}
          />
          <SelectionScope
            marker="highlighted"
            radius={MENU_ITEM_RADIUS}
            class={cn("flex flex-col gap-0.5 p-1", PICKER_LIST)}
            onMouseLeave={() => setHovered(null)}
          >
            <Show when={filtered().length === 0 && missing().length === 0}>
              <div class="text-muted-foreground py-4 text-center text-sm">
                {text("ui.area-picker.none")}
              </div>
            </Show>
            <For each={missing()}>
              {(areaId) => (
                <div
                  data-slot="area-picker-missing"
                  class={cn(MENU_ITEM, "text-muted-foreground/60")}
                >
                  <span class="truncate">{areaId}</span>
                  <span class="shrink-0 text-xs">{text("ui.area-picker.missing")}</span>
                </div>
              )}
            </For>
            <For each={filtered()}>
              {(area) => (
                <PickerRow
                  as="button"
                  type="button"
                  data-slot="area-picker-row"
                  highlighted={highlightedId() === area.id}
                  aria-pressed={multi() ? (isSelected(area.id) ? "true" : "false") : undefined}
                  icon={area.icon || "mdi:home-floor-1"}
                  title={area.name}
                  subtitle={`${area.entityCount} ${area.entityCount === 1 ? "entity" : "entities"}`}
                  selected={isSelected(area.id)}
                  multi={multi()}
                  onMouseEnter={() => setHovered(area.id)}
                  onClick={() => (multi() ? toggleArea(area.id) : selectArea(area.id))}
                />
              )}
            </For>
          </SelectionScope>
        </div>
      </PopoverContent>
    </Popover>
  );
}
