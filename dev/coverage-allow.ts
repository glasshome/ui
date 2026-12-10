/** Exports with no specimen, each with the reason. Reasons are a backlog. */
export const ALLOW: Array<[name: string, reason: string]> = [
  ["LocaleProvider", "Draws nothing of its own: it renders its children in the member's language."],
  ["Layer", "Primitive behind every overlay; its specimens are the overlays that mount it."],
  ["DropdownMenuItem", "A part of DropdownMenu; its specimen is the menu."],
  ["DropdownMenuRadioItem", "A part of DropdownMenu; its specimen is the menu."],
  ["DropdownMenuTrigger", "A part of DropdownMenu; its specimen is the menu."],
  ["HoverCardTrigger", "A part of HoverCard; its specimen is the card."],
  ["PopoverTrigger", "A part of Popover; its specimen is the popover."],
  ["TooltipTrigger", "A part of Tooltip; its specimen is the tooltip."],
  ["FollowTooltip", "Pointer-following tooltip; the Tooltip specimen is its neighbour."],
  ["BottomSheet", "Specimen draws the sheet from its module; the 2.0 entry no longer exports it."],
  ["ImagePicker", "Specimen draws the picker from its module; the 2.0 entry no longer exports it."],
  ["PickerRow", "Specimen draws the row from its module; the 2.0 entry no longer exports it."],
  [
    "SelectionScope",
    "Specimen draws the scope from its module; the 2.0 entry no longer exports it.",
  ],
  ["Table", "Specimen draws the table from its module; the 2.0 entry exports DataTable."],
];
