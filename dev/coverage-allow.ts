/** Exports with no specimen, each with the reason. Reasons are a backlog. */
export const ALLOW: Array<[name: string, reason: string]> = [
  ["LocaleProvider", "Draws nothing of its own: it renders its children in the member's language."],
  [
    "AlertDialogBody",
    "Rendered by ConfirmDialog when it has children; its specimen is the picture.",
  ],
  [
    "Logo",
    "Its mark loads /assets/glasshome_logo.png, which dev/ does not serve, so a specimen 404s and gallery:shots fails on the console error (GALLERY-PLAN.md gap 4).",
  ],
  [
    "SectionRowSkeleton",
    "The one row SectionRowSkeletons repeats. Nothing renders it alone, and the SectionRowSkeletons specimen is exactly these pixels.",
  ],
];
