import { type JSX } from "@solidjs/web";
import { TierBadge, WidgetTrustBadge } from "../src/solid";

const panel = (hue: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 102 60" width="816" height="480" font-family="system-ui,sans-serif" fill="#fff"><linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 45% 34%)"/><stop offset="1" stop-color="hsl(${hue + 18} 48% 17%)"/></linearGradient><rect x="1" y="1" width="100" height="58" rx="9" fill="url(#g)" stroke="hsl(${hue} 40% 62%)" stroke-opacity=".4"/>${body}</svg>`,
  )}`;

const bars = [14, 22, 17, 30, 26, 34, 20, 12]
  .map((h, i) => `<rect x="${12 + i * 10}" y="${50 - h}" width="6" height="${h}" rx="2"/>`)
  .join("");

export const PICTURES = {
  weather: panel(
    212,
    '<circle cx="76" cy="21" r="9" fill="#ffd25e"/><path d="M62 36a7 7 0 0 1 1-14 10 10 0 0 1 19 3 6 6 0 0 1 0 11z"/><text x="11" y="31" font-size="20" font-weight="600">21°</text><text x="11" y="47" font-size="7" opacity=".7">Sunny</text>',
  ),
  clock: panel(
    262,
    '<text x="51" y="38" font-size="25" font-weight="600" text-anchor="middle">10:24</text><text x="51" y="50" font-size="7" opacity=".7" text-anchor="middle">Friday</text>',
  ),
  light: panel(
    42,
    '<rect x="10" y="33" width="82" height="16" rx="6" fill-opacity=".18"/><rect x="10" y="33" width="54" height="16" rx="6" fill="#ffd47a"/><text x="11" y="22" font-size="10" font-weight="600">Floor lamp</text>',
  ),
  music: panel(
    338,
    '<rect x="10" y="11" width="38" height="38" rx="6" fill="#ff9db8"/><circle cx="29" cy="30" r="9" fill="#7a1f47"/><rect x="55" y="17" width="34" height="5" rx="2"/><rect x="55" y="26" width="22" height="4" rx="2" fill-opacity=".5"/><path d="M57 38l8 5-8 5zM74 38h3v10h-3zM80 38h3v10h-3z"/>',
  ),
  energy: panel(152, bars),
  heating: panel(
    16,
    '<path d="M29 45a23 23 0 1 1 44 0" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round"/><path d="M29 45a23 23 0 0 1 32-29" fill="none" stroke="#ffab6b" stroke-width="5" stroke-linecap="round"/><text x="51" y="43" font-size="15" font-weight="600" text-anchor="middle">20°</text>',
  ),
  lock: panel(
    188,
    '<path d="M42 28v-6a9 9 0 0 1 18 0v6" fill="none" stroke="#fff" stroke-width="4"/><rect x="37" y="28" width="28" height="20" rx="5"/>',
  ),
} as const;

export const WALLPAPER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice"><linearGradient id="s" x2="0" y2="1"><stop stop-color="#7fb0d8"/><stop offset="1" stop-color="#f0c9a8"/></linearGradient><rect width="160" height="100" fill="url(#s)"/><path d="M0 62l34-26 26 20 30-32 38 34 32-18v60H0z" fill="#5f7f9c"/><path d="M0 78l44-18 40 16 36-14 40 14v24H0z" fill="#3d5a63"/></svg>',
)}`;

export function Picture(props: { of: keyof typeof PICTURES }) {
  return (
    <img src={PICTURES[props.of]} alt="" width="816" height="480" loading="lazy" decoding="async" />
  );
}

export const Official = (): JSX.Element => (
  <>
    by GlassHome <WidgetTrustBadge isOfficial />
  </>
);

export const Pro = () => <TierBadge tier="pro">PRO</TierBadge>;

export interface Sample {
  key: string;
  name: string;
  icon: string;
  hue: number;
  picture: keyof typeof PICTURES;
  by?: string;
  pro?: boolean;
}

export const SAMPLES: Sample[] = [
  { key: "weather", name: "Weather", icon: "lucide:cloud-sun", hue: 212, picture: "weather" },
  { key: "clock", name: "Clock", icon: "lucide:clock", hue: 262, picture: "clock" },
  { key: "light", name: "Light", icon: "lucide:lightbulb", hue: 42, picture: "light", pro: true },
  {
    key: "music",
    name: "Record player",
    icon: "lucide:music",
    hue: 338,
    picture: "music",
    by: "mira",
  },
  {
    key: "energy",
    name: "Electricity Price",
    icon: "lucide:zap",
    hue: 152,
    picture: "energy",
    pro: true,
  },
  { key: "heating", name: "Thermostat", icon: "lucide:thermometer", hue: 16, picture: "heating" },
  { key: "lock", name: "Front door", icon: "lucide:lock", hue: 188, picture: "lock", by: "jonas" },
];

export const LONG_NAME = "Weather, rain and wind for the whole week in all of my rooms";
