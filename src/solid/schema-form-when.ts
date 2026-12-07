import type { ExtendedJSONSchema, ShowCondition } from "./schema-form-schema.js";

type Scalar = string | number | boolean;

type Step = { node: ExtendedJSONSchema; value: unknown };

function child(at: Step, segment: string | number): Step | undefined {
  const value =
    typeof at.value === "object" && at.value !== null
      ? (at.value as Record<string | number, unknown>)[segment]
      : undefined;
  const raw = typeof segment === "number" ? at.node.items : at.node.properties?.[segment];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined;
  return { node: raw, value: value === undefined ? raw.default : value };
}

/** The settings along `path`, as far as the schema names them. */
function walk(root: ExtendedJSONSchema, data: unknown, path: readonly (string | number)[]): Step[] {
  const steps: Step[] = [];
  let at: Step = { node: root, value: data };
  for (const segment of path) {
    const next = child(at, segment);
    if (!next) break;
    steps.push(next);
    at = next;
  }
  return steps;
}

function keysOf(condition: ShowCondition): string[] {
  if ("not" in condition) return keysOf(condition.not);
  if ("all" in condition) return condition.all.flatMap(keysOf);
  if ("any" in condition) return condition.any.flatMap(keysOf);
  return [condition.key];
}

function passes(condition: ShowCondition, values: ReadonlyMap<string, unknown>): boolean {
  if ("not" in condition) return !passes(condition.not, values);
  if ("all" in condition) return condition.all.every((c) => passes(c, values));
  if ("any" in condition) return condition.any.some((c) => passes(c, values));
  const value = values.get(condition.key);
  if ("eq" in condition) return value === condition.eq;
  if ("oneOf" in condition) return condition.oneOf.includes(value as Scalar);
  const { min, max } = condition.range;
  return (
    typeof value === "number" &&
    (min === undefined || value >= min) &&
    (max === undefined || value <= max)
  );
}

function holds(
  root: ExtendedJSONSchema,
  data: unknown,
  condition: ShowCondition,
  reading: ReadonlySet<string>,
): boolean {
  const values = new Map<string, unknown>();
  for (const key of keysOf(condition)) {
    if (reading.has(key)) return false;
    const path = key.split(".");
    const steps = walk(root, data, path);
    if (steps.length !== path.length) return false;
    if (!shownAlong(root, data, steps, new Set(reading).add(key))) return false;
    values.set(key, steps.at(-1)?.value);
  }
  return passes(condition, values);
}

function shownAlong(
  root: ExtendedJSONSchema,
  data: unknown,
  steps: readonly Step[],
  reading: ReadonlySet<string>,
): boolean {
  return steps.every(
    ({ node }) => node.when === undefined || holds(root, data, node.when, reading),
  );
}

/** A condition holds when every setting it reads is shown and its test passes; a loop of conditions holds nowhere. */
export function conditionHolds(
  root: ExtendedJSONSchema,
  data: unknown,
  condition: ShowCondition,
): boolean {
  return holds(root, data, condition, new Set());
}

/** Whether the setting at `path` shows: it and every setting above it pass their conditions. */
export function settingShown(
  root: ExtendedJSONSchema,
  data: unknown,
  path: readonly (string | number)[],
): boolean {
  return shownAlong(root, data, walk(root, data, path), new Set());
}
