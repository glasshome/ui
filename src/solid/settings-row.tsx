import { children, createUniqueId, Show } from "solid-js";
import { type JSX } from "@solidjs/web";
import { FLAT_ROW_INTERACTIVE } from "../lib/card-classes.js";
import { useOnPanel } from "../lib/on-panel.js";
import {
  PANEL_COLUMN,
  PANEL_ROW,
  PANEL_ROW_ICON,
  PANEL_ROW_ICON_PX,
} from "../lib/section-tokens.js";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Field, FieldContent, FieldDescription, FieldLabel } from "./field.js";
import { Icon } from "./icon.js";
import { Input } from "./input.js";
import { useUiText } from "./locale.js";
import { Spinner } from "./spinner.js";
import { Switch } from "./switch.js";

/**
 * Generic settings/list row primitives, shared by dash settings and any list UI.
 * Presentational only — no app data or routing.
 */

export function SectionAddButton(props: { onClick: () => void }) {
  const text = useUiText();
  return (
    <Button variant="outline" size="sm" onClick={props.onClick}>
      <Icon icon="lucide:plus" width={14} height={14} />
      {text("ui.settings-row.add")}
    </Button>
  );
}

export function SectionEmpty(props: { children: JSX.Element }) {
  return (
    <p data-slot="section-empty" class="text-muted-foreground py-4 text-center text-sm">
      {props.children}
    </p>
  );
}

/** `for` names one control by the label; without it the label names the group of controls. */
export function LabeledField(props: { label: string; for?: string; children: JSX.Element }) {
  const id = createUniqueId();
  return (
    <div data-slot="labeled-field" role="group" aria-labelledby={id} class="flex flex-col gap-1">
      <label id={id} for={props.for} data-slot="labeled-field-label" class="text-sm font-medium">
        {props.label}
      </label>
      {props.children}
    </div>
  );
}

export function LabeledInput(props: {
  label: string;
  value: string;
  onInput: (value: string) => void;
  placeholder?: string;
}) {
  const id = createUniqueId();
  return (
    <LabeledField label={props.label} for={id}>
      <Input
        id={id}
        value={props.value}
        onInput={(e) => props.onInput(e.currentTarget.value)}
        placeholder={props.placeholder}
      />
    </LabeledField>
  );
}

function RowIcon(props: { icon: string; class?: string }) {
  const flat = useOnPanel();
  const size = flat ? PANEL_ROW_ICON_PX : 16;
  return (
    <Icon
      icon={props.icon}
      width={size}
      height={size}
      aria-hidden="true"
      class={cn("text-muted-foreground shrink-0", flat && PANEL_ROW_ICON, props.class)}
    />
  );
}

/**
 * The row stops at 30rem, or at its column on a panel, so the switch stays beside its words in a wide card.
 * `badge` is a plate after the label. `reason` greys the row and says why under the label; the switch stays operable.
 * `busy` marks a write in flight and keeps focus on the switch.
 */
export function SwitchRow(props: {
  label: string;
  description?: string;
  /** Iconify id shown before the label (sensitive-device rows, platform toggles). */
  icon?: string;
  badge?: JSX.Element;
  reason?: JSX.Element;
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  onChange: (value: boolean) => void;
}) {
  const flat = useOnPanel();
  const id = createUniqueId();
  const descriptionId = `${id}-description`;
  const reasonId = `${id}-reason`;
  const reason = children(() => props.reason);
  const describedBy = () =>
    [props.description && descriptionId, reason() && reasonId].filter(Boolean).join(" ") ||
    undefined;
  const dimmed =
    "transition-opacity duration-(--duration-expand) group-data-[dimmed]/field:opacity-50";
  const label = (
    <Show
      when={props.badge}
      fallback={
        <FieldLabel for={id} class={cn("cursor-pointer", dimmed)}>
          {props.label}
        </FieldLabel>
      }
    >
      {(badge) => (
        <div class="flex min-w-0 flex-auto items-center gap-2">
          <FieldLabel for={id} class={cn("cursor-pointer", dimmed)}>
            {props.label}
          </FieldLabel>
          {badge()}
        </div>
      )}
    </Show>
  );
  return (
    <Field
      orientation="horizontal"
      class={cn(PANEL_COLUMN, flat ? PANEL_ROW : "py-2")}
      data-disabled={props.disabled ? "true" : undefined}
      data-dimmed={reason() ? "" : undefined}
    >
      <Show when={props.icon}>{(icon) => <RowIcon icon={icon()} class={dimmed} />}</Show>
      <Show when={props.description || reason()} fallback={label}>
        <FieldContent>
          {label}
          <Show when={props.description}>
            {(description) => (
              <FieldDescription id={descriptionId} class={cn("text-xs", dimmed)}>
                {description()}
              </FieldDescription>
            )}
          </Show>
          <Show when={reason()}>
            {(line) => (
              <p id={reasonId} data-slot="switch-row-reason" class="text-muted-foreground text-xs">
                {line()}
              </p>
            )}
          </Show>
        </FieldContent>
      </Show>
      <Switch
        id={id}
        checked={props.checked}
        disabled={props.disabled}
        busy={props.busy}
        onChange={props.onChange}
        aria-label={props.label}
        aria-describedby={describedBy()}
        class={dimmed}
      />
    </Field>
  );
}

/**
 * A SwitchRow-shaped row that does something when pressed: icon, label, optional line, and a chevron when it opens.
 * `reason` greys the row and says why under the label; the press does nothing. `busy` marks work in flight and keeps focus.
 */
export function ActionRow(props: {
  label: string;
  icon?: string;
  description?: string;
  reason?: JSX.Element;
  /** Show a chevron: the press opens something. */
  opens?: boolean;
  /** Written as `data-item-key`, so a page can find the row again. */
  itemKey?: string;
  busy?: boolean;
  class?: string;
  onPress: () => void;
}) {
  const flat = useOnPanel();
  const reason = children(() => props.reason);
  const dimmed = "transition-opacity duration-(--duration-expand)";
  return (
    <button
      type="button"
      data-slot="action-row"
      data-item-key={props.itemKey}
      aria-busy={props.busy ? "true" : undefined}
      aria-disabled={reason() ? "true" : undefined}
      onClick={() => {
        if (!reason() && !props.busy) props.onPress();
      }}
      class={cn(
        "flex w-full items-center gap-3 text-start",
        flat
          ? `${PANEL_COLUMN} ${PANEL_ROW} ${FLAT_ROW_INTERACTIVE}`
          : "focus-visible:ring-ring/50 min-h-11 touch-manipulation rounded-lg py-2 outline-none focus-visible:ring-[3px]",
        props.class,
      )}
    >
      <Show when={props.icon}>
        {(icon) => <RowIcon icon={icon()} class={cn(reason() && "opacity-50", dimmed)} />}
      </Show>
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class={cn("text-sm font-medium", reason() && "opacity-50", dimmed)}>
          {props.label}
        </span>
        <Show when={props.description}>
          {(description) => <span class="text-muted-foreground text-xs">{description()}</span>}
        </Show>
        <Show when={reason()}>
          {(line) => <span class="text-muted-foreground text-xs">{line()}</span>}
        </Show>
      </span>
      <Show when={props.busy}>
        <Spinner />
      </Show>
      <Show when={props.opens && !props.busy}>
        <Icon
          icon="lucide:chevron-right"
          width={16}
          height={16}
          aria-hidden="true"
          class={cn("text-muted-foreground shrink-0 rtl:-scale-x-100", reason() && "opacity-50")}
        />
      </Show>
    </button>
  );
}
