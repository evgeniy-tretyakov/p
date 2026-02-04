import { getAliases, getDir } from "@delement/ui/utils/node";
import { resolveToEsbuildTarget } from "esbuild-plugin-browserslist";
import fg from "fast-glob";
import type { PathData } from "webpack";
import path from "path";
import pkg from "./package.json" with { type: "json" };

// Root dir for `frontend` folder
const BOILERPLATE_ROOT_DIR = path.resolve(getDir(import.meta.url), "./");

// Import paths from `package.json`
const paths = getAliases(pkg.imports, BOILERPLATE_ROOT_DIR);

// Aliases
const BOILERPLATE_ALIAS = {
  paths,
  getLocalPath(key: string): string {
    let path = "";
    Object.entries(paths).forEach(([ name, value ]: [ string, unknown ]) => {
      if (name.includes(key) && typeof value === "string") {
        path = value.replaceAll("*", "");
      }
    });
    if (!path) {
      console.error(`[@delement/boilerplate] Missed "import" key/value pair in "package.json" for path "${key}"`);
    }
    return path;
  },
};

// File associations
const BOILERPLATE_EXT = {
  js: [ ".ts", ".tsx", ".js", ".jsx", ".mjs", ".d.ts", ".mts" ],
  css: [ ".css", ".pcss" ],
  json: [ ".json" ],
  getStr(key: "js" | "css" | "json"): string {
    if (Array.isArray(this[key])) {
      return this[key].join(",");
    } else {
      return "";
    }
  },
};

// Files masks
const BOILERPLATE_REG_EXPS = {
  // Lazy styles
  lazyStyles: /\.lazy.(pcss|css)$/,
  // Module styles
  moduleStyles: /\.module.(pcss|css)$/,
  // Template files
  jsx: /\.(jsx|tsx)$/,
  // JavaScript files
  js: /\.(js|jsx|tsx|ts|mjs|mts)$/,
  // CSS files
  css: /\.(pcss|css)$/,
  // SVG files
  svg: /\.(svg)$/,
  // Images
  images: /\.(png|jpg|jpeg|gif|svg|webp)$/,
  // All assets
  assets: /manifest.json$|\.(png|jpg|jpeg|gif|svg|ico|mp3|mp4|webp|webm|pdf)($|\?)|\.woff($|\?)|\.woff2($|\?)|\.ttf($|\?)|\.eot($|\?)/,
  // SourceMap files
  sourceMap: /.map$/,
  // Files without build-hash
  noHashFiles: /\.(ico|json)$/,
};

// Files paths
const BOILERPLATE_FILE_PATHS = {
  html: [ BOILERPLATE_ALIAS.getLocalPath("pages") ].map((folder) => path.join(folder, `/**/*{${BOILERPLATE_EXT.getStr("js")}}`)),
  js: [ path.join(BOILERPLATE_ROOT_DIR, "./src") ].map((folder) => path.join(folder, `/**/*{${BOILERPLATE_EXT.getStr("js")}}`)),
  css: [ path.join(BOILERPLATE_ROOT_DIR, "./src") ].map((folder) => path.join(folder, `/**/*{${BOILERPLATE_EXT.getStr("css")}}`)),
  msw: path.join(BOILERPLATE_ALIAS.getLocalPath("public"), "mockServiceWorker.js"),
  pwa: path.join(BOILERPLATE_ALIAS.getLocalPath("public"), "sw.js"),
  icons: [ path.join(BOILERPLATE_ALIAS.getLocalPath("public")) ].map((folder) => path.join(folder, `/assets/icons`)),
};

// Entry points
const BOILERPLATE_WEBPACK_ENTRY_POINTS = {
  bundle: path.join(BOILERPLATE_ALIAS.getLocalPath("app"), "index.ts"),
};

// Output dir
const BOILERPLATE_WEBPACK_OUTPUT = path.join(BOILERPLATE_ROOT_DIR, "./build");

// Cors-free headers
const BOILERPLATE_CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "*",
} as const;

// Cache groups
const BOILERPLATE_CACHE_GROUPS = {
  vendorCSS: {
    id: "vendorCSS",
    test: /node_modules.*(.css)$/,
    headers: {
      "Cache-Control": "private, max-age=3600",
    },
  },
  vendorJS: {
    id: "vendorJS",
    test: /node_modules.*(?<!\.css)$/,
    headers: {
      "Cache-Control": "private, max-age=3600",
    },
  },
  api: {
    id: "api",
    test: /[\\/]shared[\\/]api[\\/]/,
    headers: null,
  },
} as const;

/**
 * Get ESBuild target option
 * @param isProd{Boolean} - `production` mode
 * @returns {string[]|string}
 */
const getTarget = (isProd: boolean): string[] | string => {
  return isProd ? resolveToEsbuildTarget(pkg.browserslist.production, { printUnknownTargets: false }) : "esnext";
};

/**
 * Gets output assets functions
 * @param isProd{Boolean} - `production` mode
 * @returns {{getBundlesName: Function, getAssetsName: Function, getChunksName: Function, getMinifyImagesName: Function}}
 */
const getOutputAssetsFn = (isProd: boolean): { getChunksName: Function; getBundlesName: Function; getAssetsName: Function; getMinifyImagesName: Function; } => ({
  // Gets file name for JS chunks
  getChunksName: (pathData: PathData) => {
    return `js/[name].[contenthash:8].js`;
  },
  // Gets file name for JS bundles
  getBundlesName: (pathData: PathData) => {
    const isMonolith = pathData?.chunk?.name === "main";
    const name = isMonolith ? "bundle" : "[name]";
    const prefix = isProd ? "" : "/";
    return `${prefix}js/${name}.js${isProd ? "?v=[contenthash:8]" : ""}`;
  },
  // Gets file name for minified images
  getMinifyImagesName: (data: PathData) => {
    return fg.convertPathToPattern(data?.filename ?? "");
  },
  // Gets file name for assets
  getAssetsName: (data: PathData) => {
    const fileName = fg.convertPathToPattern(data?.filename ?? "");
    const filePath = path
      .dirname(fileName)
      .split("/")
      .slice(1)
      .join("/");
    const prefix = isProd ? "" : "/";
    const isNoHash = BOILERPLATE_REG_EXPS.noHashFiles.test(fileName);
    return `${prefix}${filePath}/[name][ext]${isNoHash ? "[query]" : (isProd ? "?v=[contenthash:8]" : "")}`;
  },
});

/**
 * Gets output patters for `public` dir.
 * Use this to copy static files from `public` folder to `build`.
 * @param isProd{Boolean} - `production` mode
 * @returns {Array}
 */
const getOutputPublicPatterns = (isProd: boolean): Array<any> => [
  { // copy fonts directly
    from: path.join(BOILERPLATE_ALIAS.getLocalPath("public"), "assets/fonts"),
    to: "./assets/fonts",
  },
  { // copy PWA script directly
    from: BOILERPLATE_FILE_PATHS.pwa,
    to: "./",
  },
]
  .map(({ from, to }) => {
    return {
      from,
      to,
      noErrorOnMissing: true,
      globOptions: {
        dot: false,
        gitignore: true,
      },
    };
  });

export {
  BOILERPLATE_ALIAS,
  BOILERPLATE_CACHE_GROUPS,
  BOILERPLATE_CORS_HEADERS,
  BOILERPLATE_EXT,
  BOILERPLATE_FILE_PATHS,
  BOILERPLATE_REG_EXPS,
  BOILERPLATE_ROOT_DIR,
  BOILERPLATE_WEBPACK_ENTRY_POINTS,
  BOILERPLATE_WEBPACK_OUTPUT,
  getOutputAssetsFn,
  getOutputPublicPatterns,
  getTarget,
};
