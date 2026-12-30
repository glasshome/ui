/* Framework-free root: recipes, motion, tokens, copy helpers and timing; solid-js code lives in ./solid. */
export {
  ALERT_ICON_BG_CLASS,
  type AlertTone,
  alertBorder,
  alertFill,
  alertIconBgStyle,
} from "./lib/alert-tones.js";
export {
  AMBIENT_PANE_GLASS,
  AMBIENT_SCENE_IDS,
  type AmbientPlane,
  type AmbientSceneId,
  ambientPaneStyle,
} from "./lib/ambient-scenes.js";
export { buttonVariants, ICON_BUTTON_CLASS, OUTLINE_SURFACE } from "./lib/button-variants.js";
export {
  CARD_BLUR,
  CARD_BLUR_LAYER,
  CARD_SURFACE,
  CARD_SURFACE_BASE,
  CARD_SURFACE_OPAQUE,
  SECTION_ROW_SURFACE,
  TRACK_SURFACE,
} from "./lib/card-classes.js";
export { CATALOG_COLUMNS } from "./lib/catalog-classes.js";
export { copyImage, copyText } from "./lib/clipboard.js";
export {
  type ConditionProblem,
  parseShowCondition,
  type SchemaNode,
  settingShown,
  type ShowCondition,
  showRules,
} from "./lib/show-condition.js";
export {
  CAROUSEL_DOTS,
  CAROUSEL_VIEWPORT,
  type CarouselTransition,
  carouselDot,
  carouselItem,
  carouselTrack,
} from "./lib/carousel-classes.js";
export { glassToneText } from "./lib/glass-tone.js";
export {
  CONTROL_ON,
  FIELD_CHROME,
  FOCUS_RING,
  INPUT_CLASS,
  INPUT_SURFACE,
} from "./lib/input-classes.js";
export { Z, Z_CLASS } from "./lib/layers.js";
export {
  DRILL_MOTION,
  FIELD_MOTION,
  MODAL_MOTION,
  MORPH_MOTION,
  MOTION_EXIT_MS,
  PRESS_DIP,
  RISE_MOTION,
  SETTLE_MOTION,
  STALE_CONTENT,
  VEIL_MOTION,
  WASH_MOTION,
} from "./lib/motion-classes.js";
export { HOLD_GRACE_MS, HOLD_MS } from "./lib/hold-timing.js";
export { MOTION_WINDOW_MS, openAmbientWindow, startMotionWindow } from "./lib/motion-window.js";
export {
  SCROLL_SETTLE_MS,
  holdFromMark,
  holdMotion,
  holdWhileAnimating,
  holdWhileScrolling,
} from "./lib/motion-hold.js";
export {
  OVERLAY_BLUR,
  OVERLAY_SURFACE,
  OVERLAY_SURFACE_BASE,
  OVERLAY_SURFACE_OPAQUE,
  SCRIM_CLASS,
} from "./lib/overlay-classes.js";
export { PAGE_HEAD_VEIL, PAGE_TITLE, SECTION_TITLE } from "./lib/page-classes.js";
export { CHIP, ICON_PILL, ICON_PILL_TINT } from "./lib/pill-classes.js";
export { POSITION_BAR, POSITION_BAR_LIT } from "./lib/position-bar-classes.js";
export { publishScrollbarGutter } from "./lib/scrollbar-gutter.js";
export {
  SECTION_INNER_RADIUS,
  SECTION_OUTER_RADIUS,
  SECTION_PADDING,
} from "./lib/section-tokens.js";
export { THUMB_CLASS } from "./lib/thumb-classes.js";
export { cn } from "./lib/utils.js";
export { stageScale } from "./lib/stage-scale.js";
