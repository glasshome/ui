/** When a setting shows: a test of other settings' values, named by dotted key path from the form root. */
export type ShowCondition =
  | { key: string; eq: string | number | boolean }
  | { key: string; oneOf: readonly (string | number | boolean)[] }
  | { key: string; range: { min?: number; max?: number } }
  | { not: ShowCondition }
  | { all: readonly ShowCondition[] }
  | { any: readonly ShowCondition[] };

/** The part of a settings schema node the rules read. */
export interface SchemaNode {
  properties?: { [key: string]: SchemaNode | boolean };
  items?: SchemaNode | (SchemaNode | boolean)[] | boolean;
  default?: unknown;
  when?: unknown;
}

type Scalar = string | number | boolean;

const MAX_DEPTH = 16;
const MAX_NODES = 256;
const MAX_CHAIN = 64;

/** Why a `when` is no condition this host reads. */
export type ConditionProblem =
  | "not-a-condition"
  | "operator"
  | "key"
  | "value"
  | "too-deep"
  | "too-large";

export type ParsedCondition =
  | { ok: true; condition: ShowCondition }
  | { ok: false; problem: ConditionProblem };

const isScalar = (v: unknown): v is Scalar =>
  typeof v === "string" || typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v));

// A leading ".", "[" and "/" are kept free for a later relative form.
const isKey = (k: unknown): k is string =>
  typeof k === "string" && !/[[/]/.test(k) && k.split(".").every((segment) => segment !== "");

const isFinite = (v: unknown) => v === undefined || (typeof v === "number" && Number.isFinite(v));

type Problem = ShowCondition | ConditionProblem;

function parseRange(key: string, value: unknown): Problem {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return "value";
  const { min, max, ...rest } = value as Record<string, unknown>;
  if (Object.keys(rest).length > 0 || (min === undefined && max === undefined)) return "value";
  if (!isFinite(min) || !isFinite(max)) return "value";
  return { key, range: { min: min as number | undefined, max: max as number | undefined } };
}

const LEAVES: Record<string, (key: string, value: unknown) => Problem> = {
  eq: (key, value) => (isScalar(value) ? { key, eq: value } : "value"),
  oneOf: (key, value) =>
    Array.isArray(value) && value.length > 0 && value.every(isScalar)
      ? { key, oneOf: value }
      : "value",
  range: parseRange,
};

function parseLeaf(op: string, raw: Record<string, unknown>): Problem {
  if (!isKey(raw.key)) return "key";
  if (!Object.hasOwn(LEAVES, op)) return "operator";
  return LEAVES[op]?.(raw.key, raw[op]) ?? "operator";
}

function limitProblem(depth: number, count: { nodes: number }): ConditionProblem | undefined {
  if (depth > MAX_DEPTH) return "too-deep";
  if (++count.nodes > MAX_NODES) return "too-large";
  return undefined;
}

function parseNot(node: Record<string, unknown>, depth: number, count: { nodes: number }): Problem {
  const inner = parseNode(node.not, depth + 1, count);
  return typeof inner === "string" ? inner : { not: inner };
}

function parseGroup(
  op: "all" | "any",
  node: Record<string, unknown>,
  depth: number,
  count: { nodes: number },
): Problem {
  const list = node[op];
  if (!Array.isArray(list) || list.length === 0) return "value";
  const parts: ShowCondition[] = [];
  for (const part of list) {
    const parsed = parseNode(part, depth + 1, count);
    if (typeof parsed === "string") return parsed;
    parts.push(parsed);
  }
  return op === "all" ? { all: parts } : { any: parts };
}

function parseNode(raw: unknown, depth: number, count: { nodes: number }): Problem {
  const limit = limitProblem(depth, count);
  if (limit) return limit;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return "not-a-condition";
  const node = raw as Record<string, unknown>;
  const ops = Object.keys(node).filter((k) => k !== "key");
  const op = ops[0];
  if (ops.length !== 1 || op === undefined) return "operator";
  if (op !== "not" && op !== "all" && op !== "any") return parseLeaf(op, node);
  if ("key" in node) return "operator";
  return op === "not" ? parseNot(node, depth, count) : parseGroup(op, node, depth, count);
}

/** Reads a `when` from the wire: exactly one of eq, oneOf, range, not, all, any per node, within the size caps. */
export function parseShowCondition(raw: unknown): ParsedCondition {
  const parsed = parseNode(raw, 1, { nodes: 0 });
  return typeof parsed === "string"
    ? { ok: false, problem: parsed }
    : { ok: true, condition: parsed };
}

function keysOf(condition: ShowCondition): string[] {
  if ("not" in condition) return keysOf(condition.not);
  if ("all" in condition) return condition.all.flatMap(keysOf);
  if ("any" in condition) return condition.any.flatMap(keysOf);
  return [condition.key];
}

type Step = { node: SchemaNode; value: unknown };

function child(at: Step, segment: string | number): Step | undefined {
  const holder = typeof segment === "number" ? undefined : at.node.properties;
  const raw =
    typeof segment === "number"
      ? at.node.items
      : holder && Object.hasOwn(holder, segment)
        ? holder[segment]
        : undefined;
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined;
  const container = at.value;
  const value =
    typeof container === "object" && container !== null && Object.hasOwn(container, segment)
      ? (container as Record<string | number, unknown>)[segment]
      : undefined;
  return { node: raw, value: value === undefined ? raw.default : value };
}

function stepAt(root: SchemaNode, data: unknown, path: readonly (string | number)[]) {
  let at: Step | undefined = { node: root, value: data };
  for (const segment of path) {
    at = child(at, segment);
    if (!at) return undefined;
  }
  return at;
}

const parsedCache = new WeakMap<object, ParsedCondition>();

function parsedOf(raw: unknown): ParsedCondition {
  if (typeof raw !== "object" || raw === null) return parseShowCondition(raw);
  let parsed = parsedCache.get(raw);
  if (!parsed) {
    parsed = parseShowCondition(raw);
    parsedCache.set(raw, parsed);
  }
  return parsed;
}

function test(condition: Extract<ShowCondition, { key: string }>, value: unknown): boolean {
  if ("eq" in condition) return value === condition.eq;
  if ("oneOf" in condition) return condition.oneOf.some((option) => option === value);
  const { min, max } = condition.range;
  return (
    typeof value === "number" &&
    (min === undefined || value >= min) &&
    (max === undefined || value <= max)
  );
}

const negate = (value: boolean | undefined) => (value === undefined ? undefined : !value);

function groupTruth(
  parts: readonly ShowCondition[],
  decisive: boolean,
  truth: (condition: ShowCondition) => boolean | undefined,
): boolean | undefined {
  let unknown = false;
  for (const part of parts) {
    const value = truth(part);
    if (value === decisive) return decisive;
    if (value === undefined) unknown = true;
  }
  return unknown ? undefined : !decisive;
}

/** What shows for one draft: a test on a hidden setting is unknown and unknown hides; a `when` this host cannot read shows. */
export function showRules(root: SchemaNode, data: unknown) {
  const decided = new Map<string, boolean>();
  const visiting = new Set<string>();

  const truth = (condition: ShowCondition): boolean | undefined => {
    if ("not" in condition) return negate(truth(condition.not));
    if ("all" in condition) return groupTruth(condition.all, false, truth);
    if ("any" in condition) return groupTruth(condition.any, true, truth);
    const path = condition.key.split(".");
    if (!shown(path)) return undefined;
    return test(condition, stepAt(root, data, path)?.value);
  };

  const holds = (raw: unknown): boolean => {
    const parsed = parsedOf(raw);
    if (!parsed.ok) return true;
    const resolves = (key: string) => stepAt(root, data, key.split(".")) !== undefined;
    if (!keysOf(parsed.condition).every(resolves)) return true;
    return truth(parsed.condition) === true;
  };

  function shown(path: readonly (string | number)[]): boolean {
    if (path.length === 0) return true;
    const id = path.join("\u0000");
    const known = decided.get(id);
    if (known !== undefined) return known;
    if (visiting.has(id)) return false;
    if (visiting.size >= MAX_CHAIN) return true;
    visiting.add(id);
    const when = stepAt(root, data, path)?.node.when;
    const result = shown(path.slice(0, -1)) && (when === undefined || holds(when));
    visiting.delete(id);
    decided.set(id, result);
    return result;
  }

  return { shown, holds };
}

/** Whether the setting at `path` shows: it and every setting above it pass their conditions. */
export function settingShown(
  root: SchemaNode,
  data: unknown,
  path: readonly (string | number)[],
): boolean {
  return showRules(root, data).shown(path);
}
