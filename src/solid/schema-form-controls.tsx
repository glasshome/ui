import { createSignal, For, Match, Show, Switch as SwitchFlow } from "solid-js";
import { Badge } from "./badge.js";
import { Checkbox } from "./checkbox.js";
import { FieldDescription } from "./field.js";
import { Icon } from "./icon.js";
import { Input } from "./input.js";
import { useUiText } from "./locale.js";
import { OptionCard, OptionCardGroup } from "./option-card.js";
import {
  type ExtendedJSONSchema,
  itemsOf,
  optionLabel,
  segmentable,
  textOf,
} from "./schema-form-schema.js";
import { Select } from "./select.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

export function FieldHint(props: { id?: string; text?: string }) {
  return (
    <Show when={props.text}>
      {(text) => <FieldDescription id={props.id}>{text()}</FieldDescription>}
    </Show>
  );
}

export function ChoicesControl(props: {
  prop: ExtendedJSONSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  labelledBy?: string;
}) {
  const picked = () => ((props.value ?? props.prop.default) as string[] | undefined) ?? [];
  const enumValues = () => (itemsOf(props.prop).enum ?? []).map(String);
  const toggle = (value: string, on: boolean) =>
    props.onChange(enumValues().filter((v) => (v === value ? on : picked().includes(v))));
  return (
    <div
      role="group"
      aria-labelledby={props.labelledBy}
      class="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-x-4 gap-y-3"
    >
      <For each={enumValues()}>
        {(v) => (
          <Checkbox checked={picked().includes(v)} onChange={(on) => toggle(v, on)}>
            {optionLabel(props.prop, v)}
          </Checkbox>
        )}
      </For>
    </div>
  );
}

export function StringListField(props: {
  value: string[];
  onChange: (value: string[]) => void;
  labelledBy?: string;
}) {
  const text = useUiText();
  const [input, setInput] = createSignal("");

  const addItem = (item: string) => {
    const trimmed = item.trim();
    if (!trimmed || props.value.includes(trimmed)) return;
    props.onChange([...props.value, trimmed]);
    setInput("");
  };

  return (
    <fieldset
      aria-labelledby={props.labelledBy}
      class="flex min-w-0 flex-col gap-2"
      data-slot="schema-form-string-list"
    >
      <Show when={props.value.length > 0}>
        <div class="flex flex-wrap gap-1.5">
          <For each={props.value}>
            {(item) => (
              <Badge>
                {item}
                <button
                  type="button"
                  aria-label={text("ui.schema-form.remove", { name: item })}
                  onClick={() => props.onChange(props.value.filter((v) => v !== item))}
                  class="hover:text-destructive relative cursor-pointer rounded-sm after:absolute after:-inset-2"
                >
                  <Icon icon="lucide:x" width={12} height={12} aria-hidden="true" />
                </button>
              </Badge>
            )}
          </For>
        </div>
      </Show>
      <Input
        type="text"
        placeholder={text("ui.schema-form.string-list-placeholder")}
        value={input()}
        onInput={(e) => setInput(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addItem(input());
          }
        }}
      />
    </fieldset>
  );
}

/** A single choice: pictured cards, a row of buttons, or a select past a phone's width. */
export function EnumControl(props: {
  prop: ExtendedJSONSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  labelledBy?: string;
}) {
  const text = () => textOf(props.value ?? props.prop.default);
  const enumLabel = (value: string) => optionLabel(props.prop, value);
  const values = () => (props.prop.enum ?? []).map(String);
  return (
    <SwitchFlow
      fallback={
        <Select
          value={text()}
          onChange={props.onChange}
          options={values().map((item) => ({ value: item, label: enumLabel(item) }))}
          class="w-full"
          aria-labelledby={props.labelledBy}
        />
      }
    >
      <Match when={props.prop.icons}>
        {(icons) => (
          <OptionCardGroup
            aria-labelledby={props.labelledBy}
            value={text()}
            onChange={(val) => props.onChange(val)}
            class="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))]"
          >
            <For each={values()}>
              {(value) => (
                <OptionCard
                  layout="cell"
                  value={value}
                  title={enumLabel(value)}
                  icon={icons()[value]}
                />
              )}
            </For>
          </OptionCardGroup>
        )}
      </Match>
      <Match when={segmentable(props.prop)}>
        <ToggleGroup
          aria-labelledby={props.labelledBy}
          class="w-full"
          value={text()}
          onChange={(val: string | null) => {
            if (val != null) props.onChange(val);
          }}
        >
          <For each={values()}>
            {(value) => <ToggleGroupItem value={value}>{enumLabel(value)}</ToggleGroupItem>}
          </For>
        </ToggleGroup>
      </Match>
    </SwitchFlow>
  );
}
