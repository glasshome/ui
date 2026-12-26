import { type ChildrenReturn } from "solid-js";

/** Whether resolved children draw anything: a closed `Show` inside a fragment still counts as a child. */
export const drawsSomething = (resolved: ChildrenReturn): boolean =>
  resolved.toArray().some((child) => child != null && child !== false);
