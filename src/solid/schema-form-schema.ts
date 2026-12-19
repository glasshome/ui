import type { JSONSchema7 } from "json-schema";
import type { ShowCondition } from "../lib/show-condition.js";
import type { ImagePreset } from "./media-store.js";

export interface ExtendedJSONSchema extends JSONSchema7 {
  /* Nested schemas carry the same extensions, so a whole tree types as one. */
  properties?: { [key: string]: ExtendedJSONSchema | boolean };
  items?: ExtendedJSONSchema | (ExtendedJSONSchema | boolean)[] | boolean;
  /** Explicit control choice from the SDK's field.* helpers. */
  formType?: string;
  domain?: string;
  singleSelect?: boolean;
  deviceClass?: string;
  /** formType "variants": the property that selects the active branch. */
  discriminator?: string;
  /** Enum value → display name (field.choice, field.choices, the variants selector). */
  labels?: Record<string, string>;
  /** field.choice: enum value → icon name; set, the choice renders as icon cards. */
  icons?: Record<string, string>;
  /** formType "image-picker": built-in pictures offered beside the uploads. */
  presets?: Record<string, ImagePreset>;
  /** formType "list": add-button caption. */
  addLabel?: string;
  /** formType "list": item field whose value captions the collapsed row. */
  labelField?: string;
  /** The setting shows only while this holds; hidden, it keeps its value. */
  when?: ShowCondition;
  /** Text and number fields: shown in the empty box. */
  placeholder?: string;
  /** Folded under "More settings" beside fields that are not. */
  advanced?: boolean;
}

export type FieldEntry = [key: string, prop: ExtendedJSONSchema];

function schemaOf(definition: unknown): ExtendedJSONSchema {
  return typeof definition === "object" && definition !== null
    ? (definition as ExtendedJSONSchema)
    : {};
}

export function itemsOf(prop: ExtendedJSONSchema): ExtendedJSONSchema {
  return Array.isArray(prop.items) ? {} : schemaOf(prop.items);
}

export function propertiesOf(prop: ExtendedJSONSchema): FieldEntry[] {
  return Object.entries(prop.properties ?? {}).map(([key, sub]) => [key, schemaOf(sub)]);
}

export function isEntityArray(prop: ExtendedJSONSchema): boolean {
  return prop.type === "array" && itemsOf(prop).type === "string" && prop.domain !== undefined;
}

export function isStringArray(prop: ExtendedJSONSchema): boolean {
  return prop.type === "array" && itemsOf(prop).type === "string";
}

export function isChoiceArray(prop: ExtendedJSONSchema): boolean {
  return prop.type === "array" && itemsOf(prop).enum !== undefined;
}

export function isObjectGroup(prop: ExtendedJSONSchema): boolean {
  return prop.type === "object" && prop.properties !== undefined && prop.formType === undefined;
}

/** An option with no label of its own reads as words: "fill_frame" shows "Fill frame". */
export function optionLabel(prop: ExtendedJSONSchema, value: string): string {
  return (
    prop.labels?.[value] ?? value.charAt(0).toUpperCase() + value.slice(1).replace(/[-_]+/g, " ")
  );
}

export function recordOf(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
}

export function textOf(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : "";
}

/** Property defaults declared on the wire (`default`), plus `const` seeds
 * (a variant branch's discriminator literal serializes as `const`). */
function propertyDefaults(branch: ExtendedJSONSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, sub] of propertiesOf(branch)) {
    if (sub.const !== undefined) out[key] = structuredClone(sub.const);
    else if (sub.default !== undefined) out[key] = structuredClone(sub.default);
  }
  return out;
}

/**
 * New-item defaults from the wire schema: the serialized `default` when the
 * SDK provided one (field.variants always does), else property defaults; for
 * a variants item without a default, the first branch seeded by its
 * discriminator const.
 */
export function extractItemDefaults(schema: ExtendedJSONSchema): Record<string, unknown> {
  if (schema.default !== undefined) return recordOf(structuredClone(schema.default));
  const branches = variantBranches(schema);
  const first = branches[0];
  if (first) return propertyDefaults(first);
  return propertyDefaults(schema);
}

export function variantBranches(schema: ExtendedJSONSchema): ExtendedJSONSchema[] {
  const raw = schema.oneOf ?? schema.anyOf ?? [];
  return raw.map(schemaOf).filter((b) => b.properties !== undefined);
}

export function branchKind(branch: ExtendedJSONSchema, discriminator: string): string {
  const disc = schemaOf(branch.properties?.[discriminator]);
  return typeof disc.const === "string" ? disc.const : "";
}

/**
 * Switching kind keeps current values for keys the new branch also declares
 * (matched by name) and drops the rest; missing keys take the branch defaults.
 */
export function switchVariantValue(
  branch: ExtendedJSONSchema,
  discriminator: string,
  kind: string,
  current: Record<string, unknown>,
): Record<string, unknown> {
  const next = propertyDefaults(branch);
  for (const [key] of propertiesOf(branch)) {
    if (key === discriminator) continue;
    if (key in current && current[key] !== undefined) next[key] = current[key];
  }
  next[discriminator] = kind;
  return next;
}

/** A field holds a value of its own when it differs from what empty or its default shows. */
export function holdsValue(prop: ExtendedJSONSchema, value: unknown): boolean {
  if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0))
    return false;
  return JSON.stringify(value) !== JSON.stringify(prop.default);
}

/* Longest label per option count that still lays out evenly on a phone, inside More settings too. */
const SEGMENT_LONGEST: Record<number, number> = { 2: 18, 3: 8, 4: 8 };

/** A short single choice shows every option at once; past a phone's width it stays a select. */
export function segmentable(prop: ExtendedJSONSchema): boolean {
  const labels = (prop.enum ?? []).map(String).map((value) => optionLabel(prop, value));
  const room = SEGMENT_LONGEST[labels.length];
  return room !== undefined && labels.every((label) => label.length <= room);
}
