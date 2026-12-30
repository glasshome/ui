import { createContext, useContext } from "solid-js";

/** How a row and a row's icon are drawn straight on a `Panel`, where they are flat. */
export interface PanelLook {
  row: string;
  pressRow: string;
  icon: string;
}

/** The look a `Panel` gives the parts drawn on it, null anywhere else. A layer opened from the panel is off it. The classes travel with the `Panel`, so a bundle without one carries none of them. */
export const OnPanel = createContext<PanelLook | null>(null);

export const useOnPanel = () => useContext(OnPanel);
