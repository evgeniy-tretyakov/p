import type { ISvgIcon } from "@delement/ui/typings";
import { getFilesWithContext } from "@delement/ui/utils/webpack/getFilesWithContext";

/**
 * Custom icon files from all projects.
 * Use the `getFilterFn` function to exclude something.
 * @returns {Promise<ISvgIcon[]>}
 */
export const getIcons = async (): Promise<ISvgIcon[]> => process.env.NODE_ENV === "test" ? [] : await getFilesWithContext<ISvgIcon>(
  import.meta.webpackContext("#public/assets/icons", {
    regExp: /\.svg$/,
    mode: "eager",
    // chunkName: "icons",
    fetchPriority: "low",
  })
);
