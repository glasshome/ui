import { type Accessor, onCleanup, createEffect } from "solid-js";
import type { LayerHandle } from "./layer-stack.js";

const KEPT = '[aria-live], [role="status"], [role="alert"], [data-top-layer]';
const ELEMENT = 1;
const DOCUMENT = 9;
const FRAGMENT = 11;

export interface HideOutsideOptions {
  layer: LayerHandle;
  active: Accessor<boolean>;
}

const holds = new Map<Element, { count: number; prior: string | null }>();

function hide(element: Element) {
  const held = holds.get(element);
  if (held) {
    held.count++;
    return;
  }
  const prior = element.getAttribute("aria-hidden");
  holds.set(element, { count: 1, prior });
  if (prior !== "true") element.setAttribute("aria-hidden", "true");
}

function release(element: Element) {
  const held = holds.get(element);
  if (!held || --held.count > 0) return;
  holds.delete(element);
  if (held.prior === null) element.removeAttribute("aria-hidden");
  else if (held.prior !== "true") element.setAttribute("aria-hidden", held.prior);
}

function branchOf(element: Element): Element {
  let branch = element;
  for (let parent = branch.parentNode; parent; parent = branch.parentNode) {
    if (parent.nodeType === DOCUMENT || parent.nodeType === FRAGMENT) break;
    if (parent === branch.ownerDocument?.body) break;
    if (parent.nodeType !== ELEMENT) break;
    branch = parent as Element;
  }
  return branch;
}

function hiddenAround(
  parent: ParentNode,
  layers: readonly Element[],
  live: readonly Element[],
): Element[] {
  const hidden: Element[] = [];
  for (const child of Array.from(parent.children)) {
    if (layers.some((layer) => child.contains(layer)) || live.includes(child)) continue;
    if (live.some((region) => child.contains(region)))
      hidden.push(...hiddenAround(child, layers, live));
    else hidden.push(child);
  }
  return hidden;
}

export function createHideOutside(options: HideOutsideOptions): void {
  let hidden: Element[] = [];
  const releaseAll = () => {
    for (const child of hidden) release(child);
    hidden = [];
  };
  createEffect(
    () => {
      const element = options.layer.layer()?.element();
      if (!options.active() || !element) return null;
      const above = options.layer.above().map((layer) => layer.element());
      return {
        element,
        layers: [element, ...above.filter((layer): layer is HTMLElement => !!layer)],
      };
    },
    (open) => {
      if (!open) return releaseAll();
      const { element, layers } = open;
      const parent = branchOf(element).parentNode;
      if (!parent) return releaseAll();
      const next = hiddenAround(parent, layers, Array.from(parent.querySelectorAll(KEPT)));
      for (const child of next) hide(child);
      for (const child of hidden) release(child);
      hidden = next;
    },
  );
  onCleanup(releaseAll);
}
