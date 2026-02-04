import deLibStyles from "@delement/ui/styles";
import type { IStyle } from "@delement/ui/typings";
import { getFilesWithContext } from "@delement/ui/utils/webpack/getFilesWithContext";

/**
 * Vendor styles from external packages.
 * Keep it's on top of this file if u want proper order.
 */
const vendorStyles: IStyle[] = process.env.NODE_ENV === "test" ? [] : [
  {
    ...deLibStyles,
    options: {
      id: "@delement/ui/styles",
    },
  },
];

/**
 * Style files from all projects.
 * Use the `getFilterFn` function to exclude something.
 * If u want to use CSS modules, just add `.module.pcss` postfix to file and import it in JS file.
 * @returns {Promise<IStyle[]>}
 */
const getLocalStyles = async (): Promise<IStyle[]> => process.env.NODE_ENV === "test" ? [] : await getFilesWithContext<IStyle>(
  import.meta.webpackContext("../../", {
    regExp: /\.pcss/,
    mode: process.env.NODE_ENV === "production" ? "eager" : "lazy-once",
    exclude: /\.lazy.pcss/,
    chunkName: "styles",
    fetchPriority: "high",
  }), ({ module, path }) => {
    module.options = { id: path };
    return module as IStyle;
  }
);

/**
 * Gets all styles from project
 * @returns {Promise.<*[]>}
 */
export const getStyles = async (): Promise<IStyle[]> => [
  ...vendorStyles,
  ...await getLocalStyles(),
];
