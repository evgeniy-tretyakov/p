import webpackConfig from "@delement/configs/webpack";
import { getHTMLPluginInstances } from "@delement/ui/utils/webpack";
import CaseSensitivePathsPlugin from "case-sensitive-paths-webpack-plugin";
import DotEnv from "dotenv-webpack";
import { parseDependencyTree } from "dpdm/lib/parser.js";
import type { DependencyTree } from "dpdm/lib/types.js";
import { parseCircular, prettyCircular } from "dpdm/lib/utils.js";
import { EsbuildPlugin } from "esbuild-loader";
import ImageMinimizerPlugin from "image-minimizer-webpack-plugin";
import isCI from "is-ci";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import NodePolyfillPlugin from "node-polyfill-webpack-plugin";
import type { Configuration as WebpackConfiguration, PathData } from "webpack";
import webpack from "webpack";
import type { Configuration as WebpackDevServerConfiguration } from "webpack-dev-server";
import { createRequire } from "module";
import { styleText } from "node:util";
import path from "path";
import {
  BOILERPLATE_REG_EXPS,
  BOILERPLATE_EXT,
  BOILERPLATE_FILE_PATHS,
  BOILERPLATE_CACHE_GROUPS,
  BOILERPLATE_ALIAS,
  BOILERPLATE_WEBPACK_ENTRY_POINTS,
  BOILERPLATE_WEBPACK_OUTPUT,
  BOILERPLATE_ROOT_DIR,
  BOILERPLATE_CORS_HEADERS,
  getTarget,
  getOutputAssetsFn,
  getOutputPublicPatterns,
} from "./setup.ts";


interface IWebpackConfiguration extends WebpackConfiguration {
  devServer?: WebpackDevServerConfiguration;
  ignoreWarnings?: any;
}

/**
 * Gets config of plugins
 * @param isProd{Boolean=}
 * @returns {object}
 */
const getPluginsCfg = (isProd = false) => {
  return {
    webpack: {
      bundleAnalyzer: {
        reportTitle: "Bundle Analyzer",
        reportFilename: path.join(BOILERPLATE_ROOT_DIR, ".temp/bundle.html"),
        analyzerMode: "static",
        defaultSizes: "gzip",
        logLevel: "error",
      },
      copy: {
        patterns: getOutputPublicPatterns(isProd),
      },
      chunks: {
        maxChunks: 5,
      },
      ignore: {
        checkResource: (res: string) => res.includes("msw") || res.includes("api/browser"),
      },
      splitChunks: {
        minSize: 90000,
        cacheGroups: isProd ? undefined : {
          [BOILERPLATE_CACHE_GROUPS.vendorJS.id]: {
            chunks: () => true,
            test: BOILERPLATE_CACHE_GROUPS.vendorJS.test,
            name: BOILERPLATE_CACHE_GROUPS.vendorJS.id,
            enforce: true,
            priority: -10,
            reuseExistingChunk: true,
          },
          [BOILERPLATE_CACHE_GROUPS.vendorCSS.id]: {
            name: BOILERPLATE_CACHE_GROUPS.vendorCSS.id,
            test: BOILERPLATE_CACHE_GROUPS.vendorCSS.test,
            chunks: () => true,
            minChunks: 1,
            enforce: true,
            priority: -20,
            reuseExistingChunk: true,
          },
          [BOILERPLATE_CACHE_GROUPS.api.id]: {
            chunks: () => true,
            test: BOILERPLATE_CACHE_GROUPS.api.test,
            name: BOILERPLATE_CACHE_GROUPS.api.id,
            enforce: true,
            priority: -30,
            reuseExistingChunk: true,
          },
        },
      },
      sourceMaps: {
        exclude: /(vendor|node_modules|shared_api)/,
        test: BOILERPLATE_REG_EXPS.js,
      },
      compression: {
        exclude: BOILERPLATE_REG_EXPS.sourceMap,
      },
      reactRefresh: {
        esModule: true,
        overlay: false,
        include: BOILERPLATE_REG_EXPS.jsx,
      },
      banner: {
        raw: true,
        banner: `/**! @copyright https://d-element.ru © Digital Element */`,
        stage: webpack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
      },
      imageMin: {
        severityError: "warning",
        minimizer: {
          filename: (data: PathData) => getOutputAssetsFn(isProd).getMinifyImagesName(data),
          implementation: ImageMinimizerPlugin.sharpMinify,
          options: {
            encodeOptions: {
              jpeg: {
                quality: 75,
                mozjpeg: true,
              },
              webp: {
                lossless: true,
              },
              avif: {
                lossless: true,
              },
              png: {
                compressionLevel: 7,
                palette: true,
              },
              gif: {},
            },
          },
        },
      },
    },
    miniCSS: {
      filename: "styles/[name].css?v=[hash:8]",
      chunkFilename: "styles/[name].bundle.css?v=[hash:8]",
    },
    views: [
      {
        filePath: BOILERPLATE_ALIAS.getLocalPath("pages"),
        outputPath: "./",
        inject: "body",
      },
    ],
    svg: {
      filename: "/assets/icons/icons.svg",
      generateSpritesPreview: true,
      svgstoreConfig: {
        svgAttrs: true,
        symbolAttrs: true,
        cleanDefs: false,
        cleanSymbols: false,
        renameDefs: false,
        inline: true,
        copyAttrs: true,
      },
    },
    provide: {
      React: "react",
      ReactDOM: "react-dom",
    },
    html: {
      scriptLoading: isProd ? "defer" : "module",
      publicPath: "auto",
      minify: !isProd,
      xhtml: true,
    },
  };
};

/**
 * Gets Webpack loaders config
 * @param isProd{Boolean} - `production` mode
 * @returns {Promise}
 */
const getLoadersCfg = async (isProd: boolean = false): Promise<any> => {

  const require = createRequire(import.meta.url);

  // SVG icons loader
  const { loader: svgChunksLoader } = await import("svg-chunk-webpack-plugin")
    .then(((module) => module.default));

  // PostCSS config
  const postCSSConfig = await import("@delement/configs/postcss")
    .then(((module) => module.default));

  // PostCSS plugins
  const postCSSPlugins = await postCSSConfig.utils.getPlugins({
    names: postCSSConfig.defaultData.pluginList,
    modify: {
      ...postCSSConfig.defaultData.modify,
      "postcss-preset-env": {
        isActive: isProd,
      },
    },
  });

  const loaders = {
    thread: {
      loader: "thread-loader",
      options: {
        workerParallelJobs: 50,
        workerNodeArgs: [ "--max-old-space-size=8192" ],
        poolRespawn: !isProd,
        poolParallelJobs: 50,
      },
    },
    esbuild: {
      loader: "esbuild-loader",
      options: {
        format: "esm",
        target: getTarget(isProd),
      },
    },
    postcss: {
      loader: "postcss-loader",
      options: {
        postcssOptions: {
          config: false,
          plugins: postCSSPlugins,
        },
      },
    },
    styleLoader: {
      loader: "style-loader",
      options: {
        styleTagTransform: require.resolve("@delement/ui/utils/webpack/styleTagTransform"),
        injectType: "lazyStyleTag",
      },
    },
    cssLoader: {
      loader: "css-loader",
      options: {
        importLoaders: 1,
        sourceMap: false,
        url: {
          filter: (url: string, path: string) => {
            return !path.includes("node_modules");
          },
        },
      },
    },
    cssModules: {
      loader: "css-loader",
      options: {
        esModule: true,
        importLoaders: 1,
        sourceMap: false,
        url: false,
        modules: true,
      },
    },
    miniCSSExtract: {
      loader: MiniCssExtractPlugin.loader,
      options: {
        esModule: false,
      },
    },
    svgChunks: {
      loader: svgChunksLoader,
      options: {
        configFile: path.resolve("./svgo.config.mjs"),
      },
    },
  };

  return {
    js: {
      test: BOILERPLATE_REG_EXPS.js,
      exclude: [ /node_modules/ ],
      use: [ loaders.thread, loaders.esbuild ],
      resolve: {
        fullySpecified: false,
      },
    },
    cssModules: {
      test: BOILERPLATE_REG_EXPS.moduleStyles,
      use: [
        loaders[isProd ? "miniCSSExtract" : "styleLoader"],
        loaders.cssModules,
        loaders.postcss,
      ],
    },
    css: {
      test: BOILERPLATE_REG_EXPS.css,
      exclude: [ BOILERPLATE_REG_EXPS.moduleStyles ],
      use: [
        loaders[isProd ? "miniCSSExtract" : "styleLoader"],
        loaders.cssLoader,
        loaders.postcss,
      ],
    },
    assets: {
      test: BOILERPLATE_REG_EXPS.assets,
      exclude: [ BOILERPLATE_FILE_PATHS.icons ],
      type: "asset/resource",
    },
    svg: {
      test: BOILERPLATE_REG_EXPS.svg,
      resource: BOILERPLATE_FILE_PATHS.icons,
      use: loaders.svgChunks,
      sideEffects: true,
    },
    resolve: {
      extensions: [ ...BOILERPLATE_EXT.js, ...BOILERPLATE_EXT.json, "..." ],
      modules: [ "node_modules" ],
      // symlinks: false,
      alias: {
        ...BOILERPLATE_ALIAS.paths,
        "public": BOILERPLATE_ALIAS.getLocalPath("public"),
        "react": path.resolve("node_modules/react"),
        "react-dom": path.resolve("node_modules/react-dom"),
        "@tanstack/react-query": path.resolve("node_modules/@tanstack/react-query"),
      },
    },
  };
};

/**
 * Webpack 5.x config
 * @param env{Object}
 * @param argv{Object}
 * @returns {Object}
 */
const config = async (env: Record<string, any>, argv: Record<string, any>): Promise<IWebpackConfiguration> => {

  // production mode
  const isProduction = (argv.mode === "production");

  // current pages
  const pages = env?.PAGES ?? "*";

  // loaders config
  const {
    js, css, cssModules, assets, svg, resolve,
  } = await getLoadersCfg(isProduction);

  // plugins config
  const pluginsCfg = getPluginsCfg(isProduction);

  // check cyclic deps
  await parseDependencyTree(Object.values(BOILERPLATE_WEBPACK_ENTRY_POINTS), {
  }).then((tree: DependencyTree) => {
    const circulars = parseCircular(tree);
    if (circulars.length) {
      console.error(`[dpdm] Circulars found!\n${prettyCircular(circulars)}`);
      return Promise.reject();
    } else {
      return Promise.resolve();
    }
  });

  // html pages
  const pageInstances = await getHTMLPluginInstances({
    extensions: BOILERPLATE_EXT.js,
    dirs: pluginsCfg.views, // dirs of pages
    options: pluginsCfg.html, // HTMLWebPackPlugin options,
    getFilterFn: (idPage: string) => (pages === "*") ? true : pages.split(",").includes(idPage), // filter for specific pages
  });

  // svg icons plugin
  const SvgChunkWebpackPlugin = await import("svg-chunk-webpack-plugin").then((module) => module.default);

  // common cfg
  const cfg: WebpackConfiguration = {
    ...webpackConfig as WebpackConfiguration,
    plugins: [
      ...pageInstances,
      new DotEnv(),
      new NodePolyfillPlugin({
        additionalAliases: [ "process" ],
        excludeAliases: [ "url" ],
      }),
      new CaseSensitivePathsPlugin(),
      new MiniCssExtractPlugin(pluginsCfg.miniCSS),
      new webpack.ProvidePlugin(pluginsCfg.provide),
      new SvgChunkWebpackPlugin(pluginsCfg.svg),
    ],
    module: {
      unknownContextCritical: false,
      rules: [ js, css, cssModules, assets, svg ],
    },
    output: {
      clean: isProduction,
      charset: true,
      crossOriginLoading: "anonymous" as const,

      chunkFilename: isProduction
        ? "scripts/[name].[contenthash:8].js"
        : "scripts/[name].js",

      filename: isProduction
        ? "scripts/[name].[contenthash:8].js"
        : "scripts/[name].js",

      path: BOILERPLATE_WEBPACK_OUTPUT,
      assetModuleFilename: "assets/[name][ext]",

      publicPath: isProduction ? "/frontend/build/" : "/",
    },
    mode: argv.mode,
    entry: BOILERPLATE_WEBPACK_ENTRY_POINTS,
    ignoreWarnings: [],
    resolve,
  };

  if (isProduction) {
    const CopyWebpackPlugin = await import("copy-webpack-plugin").then((module) => module.default);
    const BundleAnalyzerPlugin = await import("webpack-bundle-analyzer").then((module) => module.default.BundleAnalyzerPlugin);
    const CssMinimizerPlugin = await import("css-minimizer-webpack-plugin").then((module) => module.default);
    return {
      ...cfg,
      plugins: [
        ...cfg?.plugins ?? [],
        new webpack.BannerPlugin(pluginsCfg.webpack.banner),
        new webpack.IgnorePlugin(pluginsCfg.webpack.ignore),
        new webpack.optimize.LimitChunkCountPlugin(pluginsCfg.webpack.chunks),
        new CopyWebpackPlugin(pluginsCfg.webpack.copy),
        ...(isCI ? [
          {
            apply: (compiler: webpack.Compiler) => {
              compiler.hooks.done.tap("DonePlugin", () => {
                console.debug(styleText("green", `[@delement/boilerplate] CI build successful :)`));
                setTimeout(() => {
                  process.exit(0);
                });
              });
            },
          },
        ] : [
          new BundleAnalyzerPlugin(pluginsCfg.webpack.bundleAnalyzer),
        ]),
      ],
      optimization: {
        minimize: true,
        minimizer: [
          // @ts-expect-error (API compatibility problem)
          new ImageMinimizerPlugin(pluginsCfg.webpack.imageMin),
          new CssMinimizerPlugin(),
          new EsbuildPlugin({ target: getTarget(true) }),
        ],
        splitChunks: pluginsCfg.webpack.splitChunks,
      },
    };
  } else {
    const CompressionPlugin = await import("compression-webpack-plugin").then((module) => module.default);
    const ReactRefreshWebpackPlugin = await import("@pmmmwh/react-refresh-webpack-plugin").then((module) => module.default);
    const cacheGroups = Object.values(BOILERPLATE_CACHE_GROUPS);
    return {
      ...cfg,
      plugins: [
        ...cfg?.plugins ?? [],
        new webpack.SourceMapDevToolPlugin(pluginsCfg.webpack.sourceMaps),
        new ReactRefreshWebpackPlugin(pluginsCfg.webpack.reactRefresh),
        new CompressionPlugin(pluginsCfg.webpack.compression),
      ],
      devServer: {
        client: {
          reconnect: 3,
          progress: false,
          logging: "warn",
          overlay: {
            errors: true,
            warnings: false,
            runtimeErrors: true,
          },
        },
        static: {
          directory: BOILERPLATE_ALIAS.getLocalPath("public"),
          watch: true,
        },
        server: {
          type: "http",
        },
        watchFiles: BOILERPLATE_FILE_PATHS.html,
        historyApiFallback: true,
        port: "auto",
        compress: true,
        open: pages === "*" ? true : pages.split(",").map((idPage: string) => `${idPage}.html`),
        allowedHosts: "all",
        headers: (req) => {
          const headers = cacheGroups.find(({ id }) => req.url.includes(id))?.headers ?? {};
          return {
            ...BOILERPLATE_CORS_HEADERS,
            ...headers,
          };
        },
      },
      optimization: {
        moduleIds: "deterministic",
        splitChunks: pluginsCfg.webpack.splitChunks,
        minimize: true,
        minimizer: [
          new EsbuildPlugin({
            legalComments: "none",
            target: getTarget(false),
            exclude: [
              /\.min\.js$/,
              /node_modules/,
              /\.css$/,
              /\/bundle\.js$/,
            ],
          }),
        ],
      },
      devtool: false,
    };
  }

};

export default config;
