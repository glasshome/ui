import { createContext, useContext } from "solid-js";

/** Whether a part is drawn straight on a `Panel`, where rows, cells and tiles are flat. A layer opened from the panel is off it. */
export const OnPanel = createContext(false);

export const useOnPanel = () => useContext(OnPanel);
