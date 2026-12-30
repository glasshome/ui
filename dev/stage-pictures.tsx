import { type StageSize } from "../src/solid";

const plate = (w: number, h: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}" font-family="system-ui,sans-serif" fill="#fff"><linearGradient id="g" x2="1" y2="1"><stop stop-color="#22354f"/><stop offset="1" stop-color="#101a2b"/></linearGradient><rect width="${w}" height="${h}" rx="26" fill="url(#g)"/>${body}</svg>`,
  )}`;

const dial = plate(
  196,
  156,
  '<circle cx="98" cy="70" r="42" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="10"/><path d="M98 28a42 42 0 1 1-36 64" fill="none" stroke="#ffd47a" stroke-width="10" stroke-linecap="round"/><text x="98" y="78" font-size="22" font-weight="600" text-anchor="middle">64%</text><text x="98" y="140" font-size="14" text-anchor="middle">Desk</text>',
);
const slim = plate(
  302,
  70,
  '<circle cx="38" cy="35" r="17" fill="#ffd47a"/><text x="70" y="32" font-size="16" font-weight="600">Desk</text><text x="70" y="50" font-size="13" opacity=".75">On, 64%</text><rect x="188" y="27" width="90" height="16" rx="8" fill-opacity=".2"/><rect x="188" y="27" width="58" height="16" rx="8" fill="#ffd47a"/>',
);
const room = plate(
  408,
  242,
  '<text x="26" y="44" font-size="22" font-weight="600">Study</text><text x="26" y="66" font-size="14" opacity=".75">3 lights on</text><g fill-opacity=".14"><rect x="26" y="88" width="170" height="60" rx="16"/><rect x="212" y="88" width="170" height="60" rx="16"/><rect x="26" y="160" width="170" height="60" rx="16"/><rect x="212" y="160" width="170" height="60" rx="16"/></g><g font-size="15" font-weight="600"><text x="44" y="123">Desk</text><text x="230" y="123">Shelf</text><text x="44" y="195">Window</text><text x="230" y="195">Floor lamp</text></g>',
);

/** One light widget in three sizes, drawn at each size's own shape. */
export const STAGE_SIZES: StageSize[] = [
  { label: "Colour", w: 2, h: 2, picture: <img src={dial} alt="" /> },
  { label: "Slim", w: 3, h: 1, picture: <img src={slim} alt="" /> },
  { label: "Whole room", w: 4, h: 3, picture: <img src={room} alt="" /> },
];
