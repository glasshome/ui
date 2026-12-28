import { page } from "vitest/browser";

/** Reads the drawn pixel at a point of the viewport inside `el`. */
export async function pixels(
  el: HTMLElement,
): Promise<(x: number, y: number) => [number, number, number]> {
  const shot = new Image();
  shot.src = `data:image/png;base64,${await page.screenshot({ element: el, save: false })}`;
  await shot.decode();
  const canvas = document.createElement("canvas");
  canvas.width = shot.width;
  canvas.height = shot.height;
  const pen = canvas.getContext("2d");
  if (!pen) throw new Error("no 2d canvas");
  pen.drawImage(shot, 0, 0);
  const frame = el.getBoundingClientRect();
  const scale = shot.width / frame.width;
  const { data, width } = pen.getImageData(0, 0, shot.width, shot.height);
  return (x, y) => {
    const column = Math.round((x - frame.left) * scale);
    if (column < 0 || column >= width) return [0, 0, 0];
    const at = (Math.round((y - frame.top) * scale) * width + column) * 4;
    return [data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0];
  };
}
