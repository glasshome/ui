import { type Accessor, onCleanup, untrack, createEffect } from "solid-js";
import { DOCUMENT_NODE, SHADOW_ROOT_NODE, focusedIn, outermostHost } from "./focused.js";
import { layerStack } from "./layer-stack.js";

export { focusedIn };

const OUT_OF_ORDER = ':not([tabindex="-1"])';
export const CANDIDATES = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  '[contenteditable]:not([contenteditable="false"])',
  "[tabindex]",
]
  .map((selector) => selector + OUT_OF_ORDER)
  .join(", ");

const MARKED_LAYER = "[data-top-layer]";

function within(ancestor: Element | undefined, node: Node): boolean {
  const hosted = typeof ShadowRoot !== "undefined";
  for (
    let n: Node | null = node;
    n;
    n = hosted && n instanceof ShadowRoot ? n.host : n.parentNode
  ) {
    if (n === ancestor) return true;
  }
  return false;
}

export type InitialFocus = "container" | "first" | ((container: HTMLElement) => HTMLElement | null);

export interface FocusScopeOptions {
  container: Accessor<HTMLElement | undefined>;
  active: Accessor<boolean>;
  trapped: Accessor<boolean>;
  initialFocus?: InitialFocus;
}

export interface FocusScope {
  skipRestore(): void;
  untrap(): void;
}

/** Whether focus sits on nothing, or still inside `el`, so a closing panel may hand it back. */
export function focusFell(el: Element): boolean {
  const inner = focusedIn(el);
  if (inner) return el.contains(inner);
  const root = el.getRootNode();
  if (root.nodeType === DOCUMENT_NODE) return true;
  // A panel already taken out of the page answers from the page's own focus.
  if (root.nodeType !== SHADOW_ROOT_NODE) return !focusedIn(el.ownerDocument);
  const host = outermostHost(root as ShadowRoot);
  const page = focusedIn(host);
  return !page || page === host;
}

/** Whether `el` holds focus, from its own focus and blur events, which a sealed widget receives without asking the page. */
export function trackFocus(el: Element): { has: () => boolean; stop: () => void } {
  let has = false;
  const on = () => (has = true);
  const off = () => (has = false);
  el.addEventListener("focus", on);
  el.addEventListener("blur", off);
  return {
    has: () => has,
    stop: () => {
      el.removeEventListener("focus", on);
      el.removeEventListener("blur", off);
    },
  };
}

export function focusWithoutTracking(
  el: HTMLElement | null | undefined,
  options?: { preventScroll?: boolean },
): boolean {
  if (!el) return false;
  untrack(() => el.focus({ preventScroll: options?.preventScroll ?? true }));
  return focusedIn(el) === el;
}

// Scopes in activation order: a later one sits above the earlier ones.
const activeScopes: HTMLElement[] = [];

const usable = (el: Element) =>
  !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true";
const checked = (el: Element) => el.getAttribute("aria-checked") === "true";

// A radio group is one stop, its checked radio (else its first usable one), even before its roving tabindex lands.
function besideItsStop(el: Element): boolean {
  if (el.getAttribute("role") !== "radio") return false;
  const radios = [...(el.closest('[role="radiogroup"]')?.querySelectorAll('[role="radio"]') ?? [])];
  if (!radios.some(checked)) return false;
  const stop = radios.find((r) => checked(r) && usable(r)) ?? radios.find(usable);
  return stop !== undefined && stop !== el;
}

// A sealed widget learns where focus went only after its turn, so its host walks the candidates on the page.
const FOCUS_FIRST = Symbol.for("glasshome.focusFirst");
type FocusFirst = (candidates: HTMLElement[]) => void;

function focusFirstThatTakes(candidates: Iterable<HTMLElement>, container: HTMLElement): void {
  const onPage = (container as unknown as Record<symbol, FocusFirst | undefined>)[FOCUS_FIRST];
  if (onPage) {
    const stops = Array.from(candidates).filter((candidate) => !besideItsStop(candidate));
    untrack(() => onPage.call(container, stops));
    return;
  }
  for (const candidate of candidates) {
    if (besideItsStop(candidate)) continue;
    if (focusWithoutTracking(candidate)) return;
  }
  focusWithoutTracking(container);
}

function initialTarget(container: HTMLElement, initial: InitialFocus): HTMLElement | null {
  if (initial === "container") return container;
  if (initial !== "first") return initial(container);
  return null;
}

// A deactivation restores after a microtask, so a scope that activates in the same tick can inherit the target.
let pendingRestore: { target: Element | null } | undefined;

interface Edges {
  arm(onFocus: (backward: boolean) => void): void;
  disarm(): void;
  has(node: EventTarget | null): boolean;
  place(): void;
  remove(): void;
}

// Tab stops beside the container: the browser's own order reaches them, so focus wraps without leaving the page and without hearing the key.
// They come and go with the container, since adding them as a panel opens or closes lays the page out again.
function edgesOf(container: HTMLElement): Edges {
  let reached: ((backward: boolean) => void) | undefined;
  const before = edge(container, () => reached?.(true));
  const after = edge(container, () => reached?.(false));
  return {
    arm(onFocus) {
      reached = onFocus;
      before.tabIndex = 0;
      after.tabIndex = 0;
    },
    disarm() {
      reached = undefined;
      // A tabindex of -1 would still take the focus a press on bare content hands out.
      before.removeAttribute("tabindex");
      after.removeAttribute("tabindex");
    },
    has: (node) => node === before || node === after,
    place() {
      if (container.previousSibling !== before) container.before(before);
      if (container.nextSibling !== after) container.after(after);
    },
    // Once the panel has left the page its edges went with it, so only edges that outlive it are taken out.
    remove() {
      queueMicrotask(() => {
        for (const stop of [before, after]) if (stop.isConnected) stop.remove();
      });
    },
  };
}

function edge(container: HTMLElement, onFocus: () => void): HTMLSpanElement {
  const span = container.ownerDocument.createElement("span");
  span.setAttribute("aria-hidden", "true");
  Object.assign(span.style, {
    position: "fixed",
    top: "0",
    left: "0",
    width: "1px",
    height: "1px",
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
  });
  span.addEventListener("focus", onFocus);
  return span;
}

export function createFocusScope(options: FocusScopeOptions): FocusScope {
  let skipNext = false;
  let held:
    | { container: HTMLElement; trapped: boolean; release: () => void; untrap: () => void }
    | undefined;
  onCleanup(() => held?.release());

  let edges: Edges | undefined;
  createEffect(
    () => (options.trapped() ? options.container() : undefined),
    (container) => {
      if (!container) return;
      const own = edgesOf(container);
      edges = own;
      own.place();
      return () => {
        own.remove();
        if (edges === own) edges = undefined;
      };
    },
  );

  const activate = (
    container: HTMLElement,
    trapped: boolean,
  ): { release: () => void; untrap: () => void } => {
    skipNext = false;
    const previous = pendingRestore ? pendingRestore.target : focusedIn(container);
    pendingRestore = undefined;
    activeScopes.push(container);

    const initial = options.initialFocus ?? "container";
    const chosen = initialTarget(container, initial);
    if (chosen) focusWithoutTracking(chosen);
    else focusFirstThatTakes(container.querySelectorAll<HTMLElement>(CANDIDATES), container);

    let tab: { shift: boolean } | null = null;
    let trapping = true;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") tab = { shift: event.shiftKey };
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "Tab") tab = null;
    };
    const isAbove = (node: Node) => {
      if (node instanceof Element && node.closest(MARKED_LAYER) !== null) return true;
      const layers = layerStack.layers();
      const mine = layers.findIndex((layer) => layer.element() === container);
      return mine >= 0 && layers.slice(mine + 1).some((above) => within(above.element(), node));
    };
    const toCandidate = (backward: boolean) => {
      const candidates = Array.from(container.querySelectorAll<HTMLElement>(CANDIDATES));
      if (backward) candidates.reverse();
      focusFirstThatTakes(candidates, container);
    };
    const stops = trapped ? edges : undefined;
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget;
      if (stops?.has(next)) return;
      if (next instanceof Node && (container.contains(next) || isAbove(next))) return;
      if (next !== null) {
        toCandidate(tab?.shift ?? false);
        return;
      }
      // Chromium fires focusout while removing the focused node; refocusing then strands keys on a detached node.
      const pressed = tab;
      queueMicrotask(() => {
        const current = focusedIn(container);
        if (trapping && container.isConnected && !(current && container.contains(current))) {
          if (pressed) toCandidate(pressed.shift);
          else focusWithoutTracking(container);
        }
      });
    };
    if (trapped) {
      container.addEventListener("keydown", onKeyDown);
      container.addEventListener("keyup", onKeyUp);
      container.addEventListener("focusout", onFocusOut);
      stops?.place();
      stops?.arm(toCandidate);
    }

    const untrap = () => {
      trapping = false;
      stops?.disarm();
      container.removeEventListener("keydown", onKeyDown);
      container.removeEventListener("keyup", onKeyUp);
      container.removeEventListener("focusout", onFocusOut);
    };

    const release = () => {
      untrap();
      activeScopes.splice(activeScopes.indexOf(container), 1);
      if (skipNext) return;
      const pending = { target: previous };
      pendingRestore = pending;
      queueMicrotask(() => {
        if (pendingRestore !== pending) return;
        pendingRestore = undefined;
        const current = focusedIn(container);
        const tookOver = activeScopes.some((scope) => current && scope.contains(current));
        if (!tookOver && previous instanceof HTMLElement && previous.isConnected) {
          focusWithoutTracking(previous);
        }
      });
    };
    return { release, untrap };
  };

  createEffect(
    () => [options.container(), options.active(), options.trapped()] as const,
    ([container, active, trapped]) => {
      const wanted = container && active ? container : undefined;
      if (held && held.container === wanted && held.trapped === trapped) return;
      held?.release();
      held = wanted ? { container: wanted, trapped, ...activate(wanted, trapped) } : undefined;
    },
  );
  return {
    skipRestore() {
      skipNext = true;
    },
    untrap() {
      held?.untrap();
    },
  };
}
