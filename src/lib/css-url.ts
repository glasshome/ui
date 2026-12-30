/** A `url("...")` value for a CSS property, with the characters that end or break a quoted string escaped. */
export function cssUrl(path: string): string {
  const escaped = path.replace(/[\\"\n\r\f]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `);
  return `url("${escaped}")`;
}
