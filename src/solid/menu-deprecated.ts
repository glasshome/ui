/** @deprecated Ignored options; removed in 2.0.0. */
export interface DeprecatedMenuRootProps {
  /** @deprecated Ignored; removed in 2.0.0. */
  modal?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  preventScroll?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  id?: string;
  /** @deprecated Ignored; removed in 2.0.0. */
  forceMount?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  orientation?: "horizontal" | "vertical";
  /** @deprecated Ignored; removed in 2.0.0. */
  value?: string;
  /** @deprecated Ignored; removed in 2.0.0. */
  shift?: number;
  /** @deprecated Ignored; removed in 2.0.0. */
  flip?: boolean | string;
  /** @deprecated Ignored; removed in 2.0.0. */
  slide?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  overlap?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  sameWidth?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  fitViewport?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  hideWhenDetached?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  detachedPadding?: number;
  /** @deprecated Ignored; removed in 2.0.0. */
  arrowPadding?: number;
  /** @deprecated Ignored; removed in 2.0.0. */
  overflowPadding?: number;
}

/** @deprecated Ignored callbacks; removed in 2.0.0. */
export interface DeprecatedMenuContentProps {
  /** @deprecated Ignored; removed in 2.0.0. */
  forceMount?: boolean;
  /** @deprecated Ignored; removed in 2.0.0. */
  onOpenAutoFocus?: (event: Event) => void;
  /** @deprecated Ignored; removed in 2.0.0. */
  onCloseAutoFocus?: (event: Event) => void;
  /** @deprecated Ignored; removed in 2.0.0. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** @deprecated Ignored; removed in 2.0.0. */
  onPointerDownOutside?: (event: Event) => void;
  /** @deprecated Ignored; removed in 2.0.0. */
  onFocusOutside?: (event: Event) => void;
  /** @deprecated Ignored; removed in 2.0.0. */
  onInteractOutside?: (event: Event) => void;
}

export const DEPRECATED_CONTENT_PROPS = [
  "forceMount",
  "onOpenAutoFocus",
  "onCloseAutoFocus",
  "onEscapeKeyDown",
  "onPointerDownOutside",
  "onFocusOutside",
  "onInteractOutside",
] as const;
