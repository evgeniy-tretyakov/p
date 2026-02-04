import type { BuildOptions, Loader } from "esbuild";
import { BOILERPLATE_REG_EXPS } from "../../setup";

/**
 * Gets clean ext
 * @param item{String}
 * @returns {String}
 */
export const getCleanExt = (item: string): string => {
  [ "$", "(", ")", "\\", "?", "." ].forEach((symbol) => {
    item = item.replaceAll(symbol, "");
  });
  return item;
};

/**
 * Gets loader prop for `esbuild`
 * @returns {BuildOptions["loader"]}
 */
export const getLoader = (): BuildOptions["loader"] => {

  const items: [ string, Loader ][] = BOILERPLATE_REG_EXPS.assets.source.split("|")
    .map((item) => getCleanExt(item))
    .filter((item) => !!item.length && !item.includes("manifest"))
    .map((ext) => [ `.${ext}`, "dataurl" ]);

  const loader: Record<string, Loader> = Object.fromEntries(items);

  return loader;
};
