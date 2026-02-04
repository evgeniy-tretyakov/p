import type { getClassString } from "@delement/ui/utils";
import { createContext } from "react";

export type THeaderCtx = {
  getCN: typeof getClassString;
};

export const HeaderContext = createContext<THeaderCtx>({
  getCN: () => "",
});
