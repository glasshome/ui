import { computeAccessibleName } from "dom-accessibility-api";

/** The smallest target a press must reach, in CSS px; the tiers above it are in SPEC.md. */
const TARGET_FLOOR = 28;
const TEXT_FLOOR = 12;
const REACH = TARGET_FLOOR / 2 - 0.5;

export interface SizeFault {
  rule: "target-floor" | "text-floor" | "text-cut";
  node: string;
}

const ROLES = [
  ...["button", "link", "checkbox", "switch", "radio", "tab", "option", "combobox"],
  ...["menuitem", "menuitemcheckbox", "menuitemradio", "slider", "spinbutton"],
];
const TARGETS = [
  ...["button", "a[href]", "summary", "select", "textarea", 'input:not([type="hidden"])'],
  ...ROLES.map((role) => `[role="${role}"]`),
].join();
const UNPRESSED = ':disabled, [aria-disabled="true"], [data-slot="term"]';
const UNSEEN = '[aria-hidden="true"], [inert]';

function describe(el: Element): string {
  const slot = el.getAttribute("data-slot") ?? el.getAttribute("role");
  const words = computeAccessibleName(el) || (el.textContent ?? "").trim();
  return `<${el.localName}${slot ? ` ${slot}` : ""}> ${words.slice(0, 40)}`.trim();
}

const isDrawn = (el: Element) =>
  el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
/** Kept for a screen reader in a box nobody sees. */
const isClipped = ({ width, height }: DOMRect) => width <= 1 || height <= 1;

const isInline = (el: Element) => getComputedStyle(el).display === "inline";

function isInSentence(link: Element): boolean {
  if (link.localName !== "a" || !isInline(link)) return false;
  let block = link.parentElement;
  while (block && isInline(block)) block = block.parentElement;
  const words = (el: Element | null) => (el?.textContent ?? "").replace(/\W/g, "").length;
  return words(block) > words(link);
}

/** What a press on `target` may land on and still count. */
function pressedFor(target: Element): Element[] {
  return target instanceof HTMLInputElement ? [target, ...(target.labels ?? [])] : [target];
}

function isUnderLayer(target: Element, hit: Element | null): boolean {
  let layer = hit;
  while (layer && getComputedStyle(layer).position !== "fixed") layer = layer.parentElement;
  return layer !== null && !layer.contains(target);
}

/** Width and height of a box with what its pseudo elements add around it. */
function drawnReach(el: Element): [number, number] {
  let { width, height } = el.getBoundingClientRect();
  for (const pseudo of ["::before", "::after"]) {
    const style = getComputedStyle(el, pseudo);
    if (style.position !== "absolute") continue;
    const past = (side: string) => Math.max(0, -Number.parseFloat(side) || 0);
    width += past(style.left) + past(style.right);
    height += past(style.top) + past(style.bottom);
  }
  return [width, height];
}

function reachesFloor(target: Element): boolean {
  const own = target.getBoundingClientRect();
  const parts = pressedFor(target);
  const drawn = isClipped(own) ? parts[1] : target;
  if (!drawn) return true;
  const box = drawn.getBoundingClientRect();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  const root = target.getRootNode() as Document | ShadowRoot;
  const hits = [
    [0, 0],
    [-REACH, 0],
    [REACH, 0],
    [0, -REACH],
    [0, REACH],
  ].map(([dx = 0, dy = 0]) => root.elementFromPoint(x + dx, y + dy));
  const isOwn = (hit: Element | null) => parts.some((part) => part.contains(hit));
  // Below the fold or under an open layer a press finds nothing, so the box itself answers.
  if (!isOwn(hits[0] ?? null) || hits.some((hit) => isUnderLayer(target, hit)))
    return Math.min(...drawnReach(drawn)) >= TARGET_FLOOR;
  return hits.every(isOwn);
}

function* textsIn(root: ParentNode): Generator<[Element, Text]> {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (el && node.textContent?.trim() && !el.closest("script, style")) yield [el, node as Text];
  }
}

function saysItIsCut(style: CSSStyleDeclaration): boolean {
  return style.textOverflow !== "clip" || style.webkitLineClamp !== "none";
}

/** Whether a box between the text and the page hides part of it and gives no sign. */
function isCut(el: Element, box: DOMRect): boolean {
  for (let around: Element | null = el; around; around = around.parentElement) {
    const style = getComputedStyle(around);
    if (style.overflowX === "auto" || style.overflowX === "scroll" || saysItIsCut(style))
      return false;
    if (style.overflowX === "visible") continue;
    const edge = around.getBoundingClientRect();
    if (isClipped(edge)) return false;
    if (box.left < edge.left - 1 || box.right > edge.right + 1) return true;
  }
  return false;
}

function isUnderTargetFloor(target: Element): boolean {
  if (target.closest(`${UNSEEN}, ${UNPRESSED}`) || !isDrawn(target)) return false;
  return !isInSentence(target) && !reachesFloor(target);
}

const isUnderTextFloor = (el: Element) =>
  !(el instanceof SVGElement) && Number.parseFloat(getComputedStyle(el).fontSize) < TEXT_FLOOR;

function textFaults([el, text]: [Element, Text]): SizeFault[] {
  if (el.closest(UNSEEN) || !isDrawn(el) || isClipped(el.getBoundingClientRect())) return [];
  const range = document.createRange();
  range.selectNodeContents(text);
  const faults: SizeFault[] = [];
  if (isUnderTextFloor(el)) faults.push({ rule: "text-floor", node: describe(el) });
  if (isCut(el, range.getBoundingClientRect()))
    faults.push({ rule: "text-cut", node: describe(el) });
  return faults;
}

/** Targets under the floor, words under 12px and words cut without a sign, in everything drawn. */
export function findSizeFaults(roots: ParentNode[]): SizeFault[] {
  return roots.flatMap((root) => [
    ...[...root.querySelectorAll(TARGETS)]
      .filter(isUnderTargetFloor)
      .map((target): SizeFault => ({ rule: "target-floor", node: describe(target) })),
    ...[...textsIn(root)].flatMap(textFaults),
  ]);
}
