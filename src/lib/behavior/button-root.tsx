import { createSignal, createEffect, isHydrating, isStatic, merge, omit, untrack } from "solid-js";
import { type ComponentProps, isServer, type JSX, type ValidComponent } from "@solidjs/web";
import { selfKeys } from "./claims.js";
import { Polymorphic } from "./polymorphic.js";
import { callEventHandler, forwardRef } from "./solid.js";

export type ButtonRootProps<T extends ValidComponent = "button"> = Omit<
  ComponentProps<T>,
  "as" | "disabled"
> & {
  as?: T;
  disabled?: boolean;
  /** Presses do nothing; unlike `disabled` it keeps focus, so the popover or dialog around it stays. */
  busy?: boolean;
  /** The choice already in effect: presses do nothing and focus stays, like `busy`, but no work runs. */
  current?: boolean;
};

type Passed = {
  onClick?: JSX.EventHandlerUnion<HTMLElement, MouseEvent>;
  ref?: unknown;
  href?: unknown;
  "data-claim"?: string;
  "aria-busy"?: Aria["aria-busy"];
  "aria-current"?: Aria["aria-current"];
  "aria-disabled"?: Aria["aria-disabled"];
};

type Aria = JSX.HTMLAttributes<HTMLElement>;
type Own = ButtonRootProps<ValidComponent> & Passed;
type Press = MouseEvent & { currentTarget: HTMLElement; target: Element };

const NATIVE = new Set(["button", "input"]);
const MADE_CLAIM = selfKeys(["Enter", " "]);
const DISABLED_CLAIM = "prevent:click stop:click";
const HELD_CLAIM = "prevent:click";
const FORWARDED_PAST = ["as", "disabled", "busy", "current", "onClick", "ref"] as const;

/** A press target: a native button, a link, or any other element made one (role, Tab stop, Enter and Space). */
export function ButtonRoot<T extends ValidComponent = "button">(props: ButtonRootProps<T>) {
  const own = props as Own;
  // Same mount test as Polymorphic, so the server and a hydrating client take the general path alike.
  const fixed =
    !isServer &&
    !isHydrating() &&
    untrack(
      () =>
        isStatic(own, "as") && (own.as === undefined || own.as === "button" || own.as === "input"),
    );
  return fixed ? nativeRoot(own, untrack(() => own.as) === "input") : anyRoot(own);
}

const held = (own: Own) => own.busy || own.current;

function heldProps(
  own: Own,
  claim: () => string | undefined,
  disabled: () => Aria["aria-disabled"],
) {
  return {
    get "aria-busy"(): Aria["aria-busy"] {
      return own.busy ? "true" : own["aria-busy"];
    },
    get "aria-current"(): Aria["aria-current"] {
      return own.current ? "true" : own["aria-current"];
    },
    get "aria-disabled"(): Aria["aria-disabled"] {
      return held(own) ? "true" : (own["aria-disabled"] ?? disabled());
    },
    get "data-claim"() {
      const passed = held(own) ? HELD_CLAIM : own["data-claim"];
      return [claim(), passed].filter(Boolean).join(" ") || undefined;
    },
  };
}

function nativeRoot(own: Own, input: boolean) {
  const click = (event: MouseEvent) => {
    if (held(own)) event.preventDefault();
    else callEventHandler(event as Press, own.onClick);
  };
  const none = () => undefined;
  const passed = merge(
    {
      type: "button",
      get disabled() {
        return own.disabled;
      },
      get "data-disabled"() {
        return own.disabled ? "" : undefined;
      },
    },
    omit(own, ...FORWARDED_PAST),
    heldProps(own, none, none),
    {
      ref: (node: HTMLElement) => {
        node.addEventListener("click", click);
        forwardRef(() => own.ref, node);
      },
    },
  );
  return input ? <input {...passed} /> : <button {...passed} />;
}

function anyRoot(own: Own) {
  const [el, setEl] = createSignal<HTMLElement>();
  const tag = () =>
    typeof own.as === "string" ? own.as : own.as === undefined ? "button" : el()?.localName;
  const native = () => NATIVE.has(tag() ?? "");
  const made = () => !native() && !(tag() === "a" && own.href !== undefined);
  const claim = () => {
    if (native()) return undefined;
    if (own.disabled) return DISABLED_CLAIM;
    return made() ? MADE_CLAIM : undefined;
  };

  // Bound on the element, since Solid's delegated handlers never reach inside a closed shadow root.
  createEffect(el, (node) => {
    if (!node) return;
    const click = (event: MouseEvent) => {
      if (own.disabled && !native()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (held(own)) event.preventDefault();
      else callEventHandler(event as Press, own.onClick);
    };
    const keydown = (event: KeyboardEvent) => {
      if (!made() || own.disabled || event.target !== node) return;
      if (event.key === "Enter") {
        event.preventDefault();
        node.click();
      } else if (event.key === " ") event.preventDefault();
    };
    const keyup = (event: KeyboardEvent) => {
      if (!made() || own.disabled || event.target !== node || event.key !== " ") return;
      event.preventDefault();
      node.click();
    };
    node.addEventListener("click", click);
    node.addEventListener("keydown", keydown);
    node.addEventListener("keyup", keyup);
    return () => {
      node.removeEventListener("click", click);
      node.removeEventListener("keydown", keydown);
      node.removeEventListener("keyup", keyup);
    };
  });

  return (
    <Polymorphic
      {...merge(
        {
          get type() {
            return native() ? "button" : undefined;
          },
          get role() {
            return made() ? "button" : undefined;
          },
          get tabIndex() {
            return made() && !own.disabled ? 0 : undefined;
          },
          get disabled() {
            return native() ? own.disabled : undefined;
          },
          get "data-disabled"() {
            return own.disabled ? "" : undefined;
          },
        },
        omit(own, ...FORWARDED_PAST),
        heldProps(own, claim, () => (!native() && own.disabled ? "true" : undefined)),
        {
          get as() {
            return own.as;
          },
          defaultAs: "button" as ValidComponent,
          ref: (node: HTMLElement) => {
            setEl(node);
            forwardRef(() => own.ref, node);
          },
        },
      )}
    />
  );
}
