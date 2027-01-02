export { createHold } from "../lib/hold.js";
export type { Hold, HoldOptions, HoldPress } from "../lib/hold.js";
export { COVERING_ATTR, coverPage } from "../lib/page-cover.js";
// Wave 2: Simple Kobalte Components
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion.js";
// Wave 1: Pure HTML+CSS Components
export { Alert, AlertDescription, AlertTitle } from "./alert.js";
export { AmbientScene } from "./ambient-scene.js";
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHead,
} from "./alert-dialog.js";
export { AreaPicker } from "./area-picker.js";
export { Avatar, AvatarFallback, AvatarImage } from "./avatar.js";
export { Badge, TierBadge } from "./badge.js";
export { SCROLL_TRACK_FADE, trackScroll } from "../lib/scroll-track.js";
export { TIER_PRESETS, type TierName } from "../lib/tier-badge.js";
export { Button, ButtonWell } from "./button.js";
export { ButtonGroup } from "./button-group.js";
export { Card } from "./card.js";
// Wave 5: React-Library Alternatives - Complex
export { Carousel, CarouselContent, CarouselDots, CarouselItem } from "./carousel.js";
export {
  AreaChart,
  BarList,
  formatBytes,
  formatCompact,
  RangeToggle,
  StackedBar,
} from "./charts.js";
export { CatalogItem, type CatalogItemProps, CatalogItemSkeleton } from "./catalog-item.js";
export { CreatorRow, type CreatorRowProps } from "./creator-row.js";
export { Checkbox } from "./checkbox.js";
export { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js";
export { ColorDisc, TemperatureBar } from "./color-disc.js";
export {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "./context-menu.js";
export { CopyButton } from "./copy-button.js";
export { type CopyState, useCopyText } from "./use-copy-text.js";
export { CountPill } from "./count-pill.js";
export {
  DashboardPreview,
  type DashboardPreviewDock,
  type DashboardPreviewPlay,
  type DashboardPreviewTile,
  dashboardPreviewRatio,
  type PreviewMotion,
} from "./dashboard-preview.js";
export {
  DataTableHead,
  DataTableRow,
  type SortDirection,
  TABLE_BLEED,
  TABLE_HEAD_CLASS,
  TABLE_HEAD_LABEL_CLASS,
  TABLE_NUM_CELL_CLASS,
  TABLE_ROW_CLASS,
  TABLE_SCROLL_CLASS,
  TableBulkBar,
  TableEmpty,
  TableError,
  TableFilterSelect,
  TableLoadMore,
  TableSearchInput,
  TableSkeleton,
  TableSortHeader,
  createTableWindow,
} from "./data-table.js";
export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHead,
} from "./dialog.js";
export { useRequired } from "../lib/context.js";
export { Layer, type LayerProps } from "../lib/behavior/layer.js";
export {
  createPresence,
  type Presence,
  type PresenceOptions,
  type PresencePhase,
} from "../lib/behavior/presence.js";
export { ConfirmDialog, type ConfirmDialogProps } from "./confirm-dialog.js";
export type { ModalHeadProps, ModalMedia, ModalSize } from "./dialog-parts.js";
export type { DockIconButtonProps } from "./dock-item.js";
export type { DockItem, DockOpenItem, DockPlacement, DockProps } from "./dock.js";
export { Dock } from "./dock.js";
export {
  DockedPanel,
  DockedPanelBody,
  DockedPanelFooter,
  DockedPanelHeader,
} from "./docked-panel.js";
export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
export {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty.js";
// Host-provided data source for the smart-home pickers (AreaPicker,
// EntitySelector): ui owns only these structural types; the host app wires a
// live adapter (dash: sync-layer) into EntityDataContext.
export {
  type AreaViewLike,
  type EntityDataAdapter,
  EntityDataContext,
  type EntityViewLike,
  provideEntityData,
  useEntityData,
} from "./entity-data.js";
export { soleEntity } from "./entity-rows.js";
export { EntitySelector } from "./entity-selector.js";
export {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldSubGroup,
  FieldTitle,
} from "./field.js";
export { HeroItem, type HeroItemProps } from "./hero-item.js";
export { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.js";
// One door for icons: an inline <svg> fed by the host's icon source.
export { Icon, type IconData, type IconProps, type IconSource, provideIcons } from "./icon.js";
export { IconPicker, type IconPickerProps } from "./icon-picker.js";
export { Chip, ChipAdd } from "./chip.js";
export { ChipButton } from "./chip-button.js";
export { InfoStrip, type InfoStripProps } from "./info-strip.js";
export { InlineText } from "./inline-text.js";
export { Input } from "./input.js";
export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./input-group.js";
export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "./input-otp.js";
export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "./item.js";
export { Kbd } from "./kbd.js";
export { Label } from "./label.js";
export {
  LocaleProvider,
  loadUiCatalog,
  type UiCatalogLoader,
  type UiFormat,
  type UiKey,
  type UiText,
  type UiTextArgs,
  useUiFormat,
  useUiText,
} from "./locale.js";
export { Logo } from "./logo.js";
export { mediaIndexErrorCopy, mediaStoreErrorCopy, toMediaStoreError } from "./media-copy.js";
export {
  type BrokenMedia,
  createBrokenMedia,
  type ImagePreset,
  imagePreset,
  imageUrl,
  isMediaImage,
  MEDIA_PAGE_SIZE,
  type MediaIndex,
  type MediaQuotaUsage,
  type MediaStore,
  MediaStoreContext,
  MediaStoreError,
  type MediaStoreErrorKind,
  type MediaUrls,
  MediaUrlsContext,
  type MediaVariant,
  presetValue,
  provideMediaStore,
  provideMediaUrls,
  type StoredMedia,
  sortMediaForClearing,
  useMediaStore,
} from "./media-store.js";
export { MediaTile, type MediaTileProps } from "./media-tile.js";
export { NumberField } from "./number-field.js";
export { OptionCard, OptionCardGroup, OptionChoice } from "./option-card.js";
export { Overlay } from "./overlay.js";
export { PageHeader } from "./page-header.js";
export {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "./pagination.js";
export { PasswordInput } from "./password-input.js";
export { PickerSearch, type PickerSearchProps } from "./picker-search.js";
export { PickerTrigger, type PickerTriggerProps } from "./picker-trigger.js";
export { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
export { PortalMountContext } from "./portal-mount.js";
export { PreviewStage, type PreviewStageProps } from "./preview-stage.js";
export { PreviewTile, PreviewTileAction, PreviewTileGroup } from "./preview-tile.js";
export { Progress } from "./progress.js";
export { RadioGroup, RadioGroupItem } from "./radio-group.js";
// Wave 6: Compound Components
export {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogHead,
} from "./responsive-dialog.js";
export { type ExtendedJSONSchema, SchemaForm } from "./schema-form.js";
export { ScrollArea } from "./scroll-area.js";
export {
  FactRow,
  ListRow,
  SectionCard,
  SectionGroup,
  SectionIcon,
  SectionMeta,
  SectionRow,
  SectionRowSkeletons,
  SectionTitle,
} from "./section-card.js";
// Wave 3: Complex Kobalte Components
export { Select, type SelectOption, type SelectProps } from "./select.js";
export { Separator } from "./separator.js";
export {
  ActionRow,
  LabeledField,
  LabeledInput,
  SectionAddButton,
  SectionEmpty,
  SwitchRow,
} from "./settings-row.js";
export { Shelf, type ShelfProps } from "./shelf.js";
export { Skeleton } from "./skeleton.js";
export { SlotButton, type SlotButtonProps } from "./slot-button.js";
export { Slider } from "./slider.js";
// Wave 4: React-Library Alternatives - Simpler
export {
  Toaster,
  toast,
  type ToastId,
  type ToastOffset,
  type ToastOptions,
  type ToasterProps,
  type ToastPosition,
} from "./sonner.js";
export { Face } from "./face.js";
export { FaceToggle, FaceToggleGroup } from "./face-toggle.js";
export { ConnectionLine } from "./connection-line.js";
export { ListTriad } from "./list-triad.js";
export { GlyphTile, GlyphTileGroup } from "./glyph-tile.js";
export { GroupCard } from "./group-card.js";
export { LimitMeter } from "./limit-meter.js";
export { IconCell } from "./icon-cell.js";
export { IconTile } from "./icon-tile.js";
export { AddItem } from "./add-item.js";
export {
  AskRows,
  Panel,
  PanelAnchor,
  PanelBand,
  PanelBody,
  PanelHead,
  PanelPage,
  PanelSection,
  RowList,
} from "./panel.js";
export { Spinner } from "./spinner.js";
export { Spotlight } from "./spotlight.js";
export { StaleVeil } from "./stale-veil.js";
export { StepIndicator } from "./step-indicator.js";
export { SwatchPicker } from "./swatch-picker.js";
export { Switch } from "./switch.js";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs.js";
export { Term, type TermDefinition } from "./term.js";
export { Textarea } from "./textarea.js";
export { Toggle } from "./toggle.js";
export { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";
export { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js";
export { FollowTooltip, type FollowPoint, type FollowTooltipProps } from "./follow-tooltip.js";
export { trusted } from "./icon-nodes.js";
export {
  type StageMode,
  type StageSize,
  WidgetStage,
  type WidgetStageProps,
} from "./widget-stage.js";
export { WidgetIdentity, WidgetMeta, type WidgetSummary } from "./widget-identity.js";
export { SourceMarks } from "./source-marks.js";
export { WidgetTrustBadge } from "./widget-trust-badge.js";
