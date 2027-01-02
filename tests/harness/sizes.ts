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

/** Whether a list that scrolls up and down shows only part of `box`. */
function isAtListEdge(el: Element, box: DOMRect): boolean {
  for (let around = el.parentElement; around; around = around.parentElement) {
    if (!/auto|scroll/.test(getComputedStyle(around).overflowY)) continue;
    const edge = around.getBoundingClientRect();
    if (box.top < edge.top || box.bottom > edge.bottom) return true;
  }
  return false;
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
  // Below the fold, at a list's edge or under an open layer a press finds nothing, so the box itself answers.
  if (
    !isOwn(hits[0] ?? null) ||
    isAtListEdge(drawn, box) ||
    hits.some((hit) => isUnderLayer(target, hit))
  )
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

/** What an eye crosses between a label and its control, in CSS px. */
const LABEL_REACH = 200;
const FIELD = 'textarea, input:not([type="checkbox"], [type="radio"], [type="range"])';

export interface LayoutFault {
  rule: "label-far" | "controls-overlap" | "control-covered";
  node: string;
}

interface Control {
  el: Element;
  /** The part of it that is on show. */
  box: DOMRect;
  /** The bar or the window it travels with; a list passes under its own bar. */
  layer: Element | null;
}

function crossing(a: DOMRect, b: DOMRect): DOMRect {
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  return new DOMRect(
    left,
    top,
    Math.max(0, Math.min(a.right, b.right) - left),
    Math.max(0, Math.min(a.bottom, b.bottom) - top),
  );
}

function controlOnShow(el: Element): Control[] {
  if (el.closest(UNSEEN) || !isDrawn(el)) return [];
  let box = el.getBoundingClientRect();
  let layer: Element | null = null;
  for (let around = el.parentElement; around; around = around.parentElement) {
    const { overflowX, position } = getComputedStyle(around);
    if (overflowX !== "visible") box = crossing(box, around.getBoundingClientRect());
    if (position === "sticky" || position === "fixed") layer ??= around;
  }
  return isClipped(box) ? [] : [{ el, box, layer }];
}

function labelsOf(el: Element): Element[] {
  const ids = el.getAttribute("aria-labelledby")?.split(/\s+/) ?? [];
  const named = ids.flatMap((id) => el.ownerDocument.getElementById(id) ?? []);
  return named.length > 0 ? named : [...((el as HTMLInputElement).labels ?? [])];
}

function wordsBox(el: Element): DOMRect | undefined {
  const [first] = textsIn(el);
  if (!first) return;
  const range = document.createRange();
  range.selectNodeContents(first[1]);
  return range.getBoundingClientRect();
}

function explainersOf(el: Element): Element[] {
  const ids = el.getAttribute("aria-describedby")?.split(/\s+/) ?? [];
  return ids.flatMap((id) => el.ownerDocument.getElementById(id) ?? []);
}

/** The eye starts from the label, or from the line under it where that one ends nearer. */
function farFromLabel({ el, box }: Control): boolean {
  const gaps = (words: Element[]) =>
    words.flatMap((of) => {
      const at = of.contains(el) || isDrawn(of) ? wordsBox(of) : undefined;
      if (!at || isClipped(at)) return [];
      const across = Math.max(0, box.left - at.right, at.left - box.right);
      const down = Math.max(0, box.top - at.bottom, at.top - box.bottom);
      return Math.hypot(across, down);
    });
  const labels = gaps(labelsOf(el));
  return labels.length > 0 && Math.min(...labels, ...gaps(explainersOf(el))) > LABEL_REACH;
}

/** A picker keeps a gap for its clear button, which cannot nest in the button that opens it. */
const clears = (button: Element, field: Element) =>
  button.matches('[data-slot="picker-trigger-clear"]') && button.previousElementSibling === field;

/** An empty press that fills its row from behind, so the row's own buttons lie on top of it. */
function fillsRowOf(press: Control, { el }: Control): boolean {
  const row = press.el.parentElement;
  if (press.el.childNodes.length > 0 || !row?.contains(el)) return false;
  const { width, height } = row.getBoundingClientRect();
  const own = press.el.getBoundingClientRect();
  return Math.abs(own.width - width) < 3 && Math.abs(own.height - height) < 3;
}

function overlap(a: Control, b: Control): boolean {
  if (a.layer !== b.layer || a.el.contains(b.el) || b.el.contains(a.el)) return false;
  if (a.el.matches(FIELD) || b.el.matches(FIELD)) return false;
  if (clears(a.el, b.el) || clears(b.el, a.el)) return false;
  if (fillsRowOf(a, b) || fillsRowOf(b, a)) return false;
  return !isClipped(crossing(a.box, b.box));
}

function liesOver(cover: Element, box: DOMRect): boolean {
  const shared = crossing(box, cover.getBoundingClientRect());
  if (isClipped(shared)) return false;
  const { x, y, width, height } = shared;
  const root = cover.getRootNode() as Document | ShadowRoot;
  return cover.contains(root.elementFromPoint(x + width / 2, y + height / 2));
}

/** Labels far from their control, controls over each other, and controls under one of `covers`, as the page stands. */
export function findLayoutFaults(root: ParentNode, covers: Element[]): LayoutFault[] {
  const controls = [...root.querySelectorAll(TARGETS)].flatMap(controlOnShow);
  const fault = (rule: LayoutFault["rule"], { el }: Control) => ({ rule, node: describe(el) });
  return [
    ...controls.filter(farFromLabel).map((control) => fault("label-far", control)),
    ...controls
      .filter((control, at) => controls.slice(0, at).some((other) => overlap(control, other)))
      .map((control) => fault("controls-overlap", control)),
    ...controls
      .filter(({ box }) => covers.some((cover) => isDrawn(cover) && liesOver(cover, box)))
      .map((control) => fault("control-covered", control)),
  ];
}
