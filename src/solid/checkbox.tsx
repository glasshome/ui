import {
  children,
  createSignal,
  createUniqueId,
  type ParentComponent,
  Show,
  omit,
  createEffect,
  onFlush,
  untrack,
} from "solid-js";
import { type ComponentProps, type JSX } from "@solidjs/web";
import { createControllableSignal } from "../lib/behavior/controllable.js";
import { CONTROL_OFF } from "../lib/input-classes.js";
import { cn } from "../lib/utils.js";
import { VISUALLY_HIDDEN } from "../lib/visually-hidden.js";
import { Icon } from "./icon.js";
import { forwardRef } from "../lib/behavior/solid.js";

/* Two box sizes and the glyph that fits each: `sm` is the row-embedded control
 * (picker rows, dense lists), `md` the touch target of a standalone one. */
const CHECKBOX_SIZE = {
  sm: { box: "size-5", glyph: "size-3.5", px: 14 },
  md: { box: "size-7", glyph: "size-5", px: 20 },
} as const;

type CheckboxSize = keyof typeof CHECKBOX_SIZE;

const CheckboxText: ParentComponent = (props) => {
  const label = children(() => props.children);
  return (
    <Show when={label()}>
      <span data-slot="checkbox-text" class="text-sm leading-none">
        {label()}
      </span>
    </Show>
  );
};

type CheckboxProps = Omit<ComponentProps<"div">, "onChange" | "children"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  indeterminate?: boolean;
  value?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  size?: CheckboxSize;
  children?: JSX.Element;
};

const Checkbox = (props: CheckboxProps) => {
  const others = omit(
    props,
    "class",
    "children",
    "size",
    "checked",
    "defaultChecked",
    "onChange",
    "indeterminate",
    "value",
    "name",
    "required",
    "disabled",
    "readOnly",
    "id",
    "ref",
    "aria-label",
    "aria-labelledby",
    "aria-describedby",
  );
  const fallbackId = `checkbox-${createUniqueId()}`;
  const id = () => props.id || fallbackId;
  const size = () => CHECKBOX_SIZE[props.size ?? "md"];
  const [checked, setChecked] = createControllableSignal({
    value: () => props.checked,
    defaultValue: () => props.defaultChecked ?? false,
    onChange: (next) => props.onChange?.(next),
  });
  const [input, setInput] = createSignal<HTMLInputElement>();
  const [root, setRoot] = createSignal<HTMLDivElement>();
  const [focused, setFocused] = createSignal(false);

  createEffect(
    () => [input(), props.indeterminate ?? false, checked()] as const,
    ([el, indeterminate]) => {
      if (el) el.indeterminate = indeterminate;
    },
  );
  // The browser's own reset restores defaultChecked; value stays out of the input's attribute group, which writes it on every checked change.
  createEffect(
    () => [input(), props.defaultChecked ?? false, props.value ?? "on"] as const,
    ([el, defaultChecked, value]) => {
      if (!el) return;
      el.defaultChecked = defaultChecked;
      el.value = value;
    },
  );
  createEffect(
    () => root()?.closest("form"),
    (form) => {
      if (!form) return;
      const reset = () => setChecked(props.defaultChecked ?? false);
      form.addEventListener("reset", reset);
      return () => form.removeEventListener("reset", reset);
    },
  );

  const state = {
    get "data-required"() {
      return props.required ? "" : undefined;
    },
    get "data-disabled"() {
      return props.disabled ? "" : undefined;
    },
    get "data-readonly"() {
      return props.readOnly ? "" : undefined;
    },
    get "data-checked"() {
      return checked() ? "" : undefined;
    },
    get "data-indeterminate"() {
      return props.indeterminate ? "" : undefined;
    },
  };
  const labelledBy = () =>
    [
      `${id()}-label`,
      props["aria-labelledby"],
      props["aria-labelledby"] || props["aria-label"] ? `${id()}-input` : undefined,
    ]
      .filter(Boolean)
      .join(" ");

  const change = (event: Event) => {
    const target = event.currentTarget as HTMLInputElement;
    if (!props.readOnly) setChecked(target.checked);
    onFlush(() => {
      target.checked = untrack(checked);
    });
  };

  return (
    <div
      ref={(el) => {
        setRoot(el);
        forwardRef(() => props.ref, el);
      }}
      role="group"
      id={id()}
      onPointerDown={(event) => {
        if (focused()) event.preventDefault();
      }}
      data-claim={focused() ? "prevent:pointerdown" : undefined}
      {...state}
      data-slot="checkbox"
      {...others}
    >
      <label
        for={`${id()}-input`}
        id={`${id()}-label`}
        {...state}
        data-slot="checkbox-label"
        class="group relative isolate inline-flex cursor-pointer items-center gap-2.5 select-none after:absolute after:-inset-1 after:-z-10 data-[disabled]:cursor-not-allowed"
      >
        <input
          ref={setInput}
          type="checkbox"
          id={`${id()}-input`}
          name={props.name ?? id()}
          checked={checked()}
          required={props.required}
          disabled={props.disabled}
          readonly={props.readOnly}
          style={VISUALLY_HIDDEN}
          aria-label={props["aria-label"]}
          aria-labelledby={labelledBy()}
          aria-describedby={props["aria-describedby"]}
          aria-required={props.required ? "true" : undefined}
          aria-disabled={props.disabled ? "true" : undefined}
          aria-readonly={props.readOnly ? "true" : undefined}
          {...state}
          class="peer"
          onChange={change}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <span
          aria-hidden="true"
          data-slot="checkbox-box"
          data-size={props.size ?? "md"}
          class={cn(
            "transition-glass box-border inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xs duration-(--duration-expand) ease-out group-active:scale-90",
            size().box,
            "peer-focus-visible:ring-ring peer-focus-visible:ring-[3px] peer-focus-visible:[--glass-edge:var(--ring)]",
            checked()
              ? "glass glass-tint text-foreground [--glass-tone:var(--material-accent)]"
              : CONTROL_OFF,
            props.disabled && "cursor-not-allowed opacity-40",
            props.class,
          )}
        >
          {/* Always mounted so the box keeps constant height. */}
          <Icon
            icon="lucide:check"
            width={size().px}
            height={size().px}
            class={cn(
              size().glyph,
              "transition-glass duration-(--duration-expand) ease-out",
              checked() ? "scale-100 opacity-100" : "scale-0 opacity-0",
            )}
          />
        </span>
        <CheckboxText>{props.children}</CheckboxText>
      </label>
    </div>
  );
};

export { Checkbox };
