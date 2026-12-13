import {
  type ExtendedJSONSchema,
  isChoiceArray,
  isEntityArray,
  isObjectGroup,
  isStringArray,
} from "./schema-form-schema.js";

/* An old host meets formTypes it predates and shows a notice for them; dash's parity test keeps this in step with the SDK. */
const SCHEMA_FORM_FORM_TYPES = [
  "icon-picker",
  "image-picker",
  "area-picker",
  "list",
  "variants",
] as const;

function isKnownFormType(prop: ExtendedJSONSchema): boolean {
  return (
    prop.formType === undefined ||
    (SCHEMA_FORM_FORM_TYPES as readonly string[]).includes(prop.formType)
  );
}

/* The dispatch, as data: first match wins, and the same answer decides how the
 * label reaches the control. Order is the contract (a legacy areaId key is a
 * string like any other, so it has to be asked about before `enum`/`type`). */
export type ControlKind =
  | "unknown"
  | "list"
  | "variants"
  | "entities"
  | "icon"
  | "image"
  | "area"
  | "enum"
  | "boolean"
  | "number"
  | "choices"
  | "strings"
  | "group"
  | "text";

const CONTROL_KINDS: ReadonlyArray<readonly [ControlKind, (prop: ExtendedJSONSchema) => boolean]> =
  [
    ["unknown", (prop) => !isKnownFormType(prop)],
    ["list", (prop) => prop.formType === "list"],
    ["variants", (prop) => prop.formType === "variants"],
    ["entities", (prop) => isEntityArray(prop)],
    ["icon", (prop) => prop.formType === "icon-picker"],
    ["image", (prop) => prop.formType === "image-picker"],
    ["area", (prop) => prop.formType === "area-picker"],
    ["enum", (prop) => prop.enum !== undefined],
    ["boolean", (prop) => prop.type === "boolean"],
    ["number", (prop) => prop.type === "number" || prop.type === "integer"],
    ["choices", (prop) => isChoiceArray(prop)],
    ["strings", (prop) => isStringArray(prop)],
    ["group", (prop) => isObjectGroup(prop)],
  ];

export function controlKind(prop: ExtendedJSONSchema): ControlKind {
  return CONTROL_KINDS.find(([, matches]) => matches(prop))?.[0] ?? "text";
}

/* `for` only where the control really renders an element carrying the field id;
 * a picker trigger or a composite group is named by aria-labelledby instead, so
 * no label points at nothing. `none`: nothing focusable to name. */
export const LABEL_TARGET: Record<ControlKind, "for" | "labelledby" | "none"> = {
  text: "for",
  image: "for",
  number: "for",
  entities: "labelledby",
  icon: "labelledby",
  area: "labelledby",
  enum: "labelledby",
  boolean: "for",
  list: "labelledby",
  variants: "labelledby",
  choices: "labelledby",
  strings: "labelledby",
  unknown: "none",
  group: "none",
};
