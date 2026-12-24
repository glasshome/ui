/* The name of a page that sits straight on the wallpaper: the largest words on the screen, a
 * clear step over SectionTitle. PAGE_HEAD_VEIL under it holds its contrast. It steps down in a
 * narrow head, a `@container/title` around it, since a title never breaks inside a word. */
export const PAGE_TITLE =
  "text-foreground text-[1.5rem] leading-[1.15] font-bold tracking-[-0.03em] text-balance [overflow-wrap:normal] @min-[11.4rem]/title:text-[1.75rem] sm:@min-[13.2rem]/title:text-[2rem]";

/* The words a section is found by, whoever draws them: SectionTitle, or a name that can be edited. */
export const SECTION_TITLE = "text-foreground text-lg font-bold tracking-tight sm:text-xl";

/* The page's own ground laid over the top of the wallpaper, behind the heads: 62% down to the
 * title's last line, enough for 4.5:1 over white or black, then eased away. First child of the
 * page's positioned box; it starts above it so a notch or a banner leaves no line. */
export const PAGE_HEAD_VEIL =
  "pointer-events-none fixed inset-x-0 -mt-20 h-72 bg-[linear-gradient(to_bottom,color-mix(in_srgb,var(--background)_62%,transparent)_52%,color-mix(in_srgb,var(--background)_53%,transparent)_61%,color-mix(in_srgb,var(--background)_36%,transparent)_71%,color-mix(in_srgb,var(--background)_19%,transparent)_81%,color-mix(in_srgb,var(--background)_7%,transparent)_91%,transparent)]";
