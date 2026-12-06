// Original components

export { type Color, parseColor } from "../lib/color/index.js";
// Floating glass panel + its shared surface token.
export { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
export { copyImage, copyText } from "../lib/clipboard.js";
export { createHold, HOLD_GRACE_MS, HOLD_MS, spendLongPress } from "../lib/hold.js";
export type { Hold, HoldOptions, HoldPress } from "../lib/hold.js";
export { RISE_MOTION, SETTLE_MOTION, STALE_CONTENT, TRAVEL_MOTION } from "../lib/motion-classes.js";
export { COVERING_ATTR, coverPage } from "../lib/page-cover.js";
export { OVERLAY_SURFACE } from "../lib/overlay-classes.js";
// Section tokens re-exported from the Solid entry for convenience.
export {
  SECTION_INNER_RADIUS,
  SECTION_OUTER_RADIUS,
  SECTION_PADDING,
  SECTION_ROW_CLASS,
} from "../lib/section-tokens.js";
// Wave 2: Simple Kobalte Components
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion.js";
// Wave 1: Pure HTML+CSS Components
export { Alert, AlertDescription, AlertTitle, type AlertTone } from "./alert.js";
export { AmbientScene } from "./ambient-scene.js";
export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogBody,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHead,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog.js";
export { AreaPicker } from "./area-picker.js";
export { AspectRatio } from "./aspect-ratio.js";
export { Avatar, AvatarFallback, AvatarImage } from "./avatar.js";
export { Badge, TierBadge } from "./badge.js";
export {
  BottomSheet,
  BottomSheetBody,
  BottomSheetClose,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetFooter,
  BottomSheetHandle,
  BottomSheetHeader,
  BottomSheetOverlay,
  BottomSheetPortal,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "./bottom-sheet/index.js";
export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "./breadcrumb.js";
export { Button, ButtonWell, buttonVariants } from "./button.js";
export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "./button-group.js";
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card.js";
export type { CarouselApi, CarouselTransition } from "./carousel.js";
// Wave 5: React-Library Alternatives - Complex
export {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./carousel.js";
export {
  AreaChart,
  BarList,
  formatBytes,
  formatCompact,
  RangeToggle,
  StackedBar,
} from "./charts.js";
export { Checkbox } from "./checkbox.js";
export { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js";
export { ColorDisc, kelvinToCss, TemperatureBar } from "./color-disc.js";
export { ColorSlider } from "./color-slider.js";
export { ColorWheel } from "./color-wheel.js";
export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "./context-menu.js";
export { CopyButton } from "./copy-button.js";
export { type CopyState, useCopyText } from "./use-copy-text.js";
export { CountPill } from "./count-pill.js";
export { DashboardPreview, type DashboardPreviewTile } from "./dashboard-preview.js";
export {
  DataTableHead,
  DataTableRow,
  type SortDirection,
  TABLE_BLEED,
  TABLE_CELL_X,
  TABLE_HEAD_CELL_CLASS,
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
  DialogDescription,
  DialogFooter,
  DialogHead,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog.js";
export { useDialogDormant } from "../lib/behavior/modal-root.js";
export { ConfirmDialog, type ConfirmDialogProps } from "./confirm-dialog.js";
export type { ModalHeadProps, ModalMedia, ModalSize } from "./dialog-parts.js";
export type { DockIconButtonProps, DockItem, DockPlacement, DockProps } from "./dock.js";
export { Dock } from "./dock.js";
export {
  DockedPanel,
  DockedPanelBody,
  DockedPanelFooter,
  DockedPanelHeader,
} from "./docked-panel.js";
export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
export { EntitySelector } from "./entity-selector.js";
export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldSubGroup,
  FieldTitle,
} from "./field.js";
export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "./form.js";
export { HeroAction } from "./hero-action.js";
export { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card.js";
// One door for icons: an inline <svg> fed by the host's icon source.
export { Icon, type IconData, type IconProps, type IconSource, provideIcons } from "./icon.js";
export { IconPicker, type IconPickerProps } from "./icon-picker.js";
export { ImagePicker, type ImagePickerProps } from "./image-picker.js";
export { Input } from "./input.js";
export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./input-group.js";
export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "./input-otp.js";
export {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./item.js";
export { Kbd, KbdGroup } from "./kbd.js";
export { Label } from "./label.js";
export {
  createListReorder,
  dragTargetIndex,
  type ListReorder,
  type ListReorderOptions,
} from "./list-reorder.js";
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
  mediaUrl,
  presetValue,
  provideMediaStore,
  provideMediaUrls,
  type StoredMedia,
  sortMediaForClearing,
  useMediaStore,
} from "./media-store.js";
export { MediaTile, type MediaTileProps } from "./media-tile.js";
export { NumberField } from "./number-field.js";
export { HeroOption, OptionCard, OptionCardGroup, OptionChoice } from "./option-card.js";
export { Overlay } from "./overlay.js";
export { PageHeader } from "./page-header.js";
export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "./pagination.js";
export { PasswordInput } from "./password-input.js";
export { PICKER_ROW_HEIGHT, PickerRow } from "./picker-row.js";
export { PickerSearch, type PickerSearchProps } from "./picker-search.js";
export { PickerTrigger, type PickerTriggerProps } from "./picker-trigger.js";
export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "./popover.js";
export { PortalMountContext, usePortalMount } from "./portal-mount.js";
export { PreviewTile, PreviewTileAction, PreviewTileGroup } from "./preview-tile.js";
export { Progress } from "./progress.js";
export { RadioGroup, RadioGroupItem } from "./radio-group.js";
export { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "./resizable.js";
// Wave 6: Compound Components
export {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogClose,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHead,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "./responsive-dialog.js";
export { type ExtendedJSONSchema, SCHEMA_FORM_FORM_TYPES, SchemaForm } from "./schema-form.js";
export { ScopeIndicator } from "./scope-indicator.js";
export { ScrollArea, ScrollBar } from "./scroll-area.js";
export {
  FactRow,
  type GlassSurface,
  ListRow,
  NOOP_GLASS,
  SectionCard,
  SectionGroup,
  SectionIcon,
  SectionLabel,
  SectionMeta,
  SectionRow,
  SectionRowSkeleton,
  SectionRowSkeletons,
  SectionSubtitle,
  SectionTitle,
} from "./section-card.js";
// Wave 3: Complex Kobalte Components
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select.js";
export { Separator } from "./separator.js";
export {
  LabeledField,
  LabeledIconPicker,
  LabeledInput,
  RowActions,
  SectionAddButton,
  SectionEmpty,
  SwitchRow,
} from "./settings-row.js";
export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./sheet.js";
export { Skeleton } from "./skeleton.js";
export { SlotButton, type SlotButtonProps } from "./slot-button.js";
export { Slider } from "./slider.js";
export { SelectionHighlight, type SelectionMarker, SelectionScope } from "./selection.js";
export { SlidingIndicator } from "./sliding-indicator.js";
// Wave 4: React-Library Alternatives - Simpler
export { GlassToast, Toaster, toast } from "./sonner.js";
export { FaceToggle, FaceToggleGroup } from "./face-toggle.js";
export { GlyphTile, GlyphTileGroup } from "./glyph-tile.js";
export { Spinner } from "./spinner.js";
export { Spotlight } from "./spotlight.js";
export { StaleVeil } from "./stale-veil.js";
export { StepIndicator } from "./step-indicator.js";
export { SwatchPicker } from "./swatch-picker.js";
export { Switch } from "./switch.js";
export {
  TABLE_CELL_INSET,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.js";
export { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs.js";
export { Term, type TermDefinition } from "./term.js";
export { Textarea } from "./textarea.js";
export { Toggle, toggleVariants } from "./toggle.js";
export { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";
export { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip.js";
export { WidgetCard } from "./widget-card.js";
export {
  formatWidgetCount,
  WidgetIdentity,
  WidgetMeta,
  type WidgetSummary,
  widgetHref,
} from "./widget-identity.js";
export { SourceMarks } from "./source-marks.js";
export { WidgetTrustBadge } from "./widget-trust-badge.js";
