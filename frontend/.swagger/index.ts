import { getSwaggerData } from "@delement/ui/utils/msw";
import type { ISwaggerOptions } from "@delement/ui/utils/msw/getSwaggerData";
import esbuild from "esbuild";
import type { BuildOptions } from "esbuild";
import * as fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "path";
import { getLoader } from "./lib";
import { BOILERPLATE_ROOT_DIR } from "../setup.ts";

// Path to generated `swagger` json file
const SWAGGER_JSON_PATH = path.join(BOILERPLATE_ROOT_DIR, ".swagger/swagger.json");

// Path to compiled mocks
const SWAGGER_MOCKS_PATH = path.join(BOILERPLATE_ROOT_DIR, ".temp/swagger/index.js");

// Params for `esbuild`
const ESBUILD_PARAMS: BuildOptions = {
  entryPoints: [ "#shared/api/handlers" ],
  outfile: SWAGGER_MOCKS_PATH,
  bundle: true,
  minify: true,
  treeShaking: true,
  target: "esnext",
  format: "esm",
  loader: getLoader(),
};

// Array of API handlers
const HANDLERS: ISwaggerOptions["handlers"] = await esbuild.build(ESBUILD_PARAMS)
  .then(async () => import(`${pathToFileURL(SWAGGER_MOCKS_PATH)}`))
  .then(({ handlers }) => {
    return handlers;
  })
  .catch((error) => {
    console.error(error);
    return [];
  });

// JSON `swagger` scheme
const SWAGGER_JSON_SCHEME = await getSwaggerData({
  handlers: HANDLERS,
  basePath: "",
  queries: [ // каждый запрос дополнительно проверяется с иным статусом
    {
      name: "statusCode",
      value: "401",
    },
  ],
  meta: {
    title: "Документация API на основе данных MSW",
    version: "1.0.0",
  },
});

// Writes file
// eslint-disable-next-line security/detect-non-literal-fs-filename
await fs.writeFile(SWAGGER_JSON_PATH, JSON.stringify(SWAGGER_JSON_SCHEME, null, 2))
  .then(() => {
    console.debug(`[Swagger] File created: ${SWAGGER_JSON_PATH}`);
    return Promise.resolve();
  });
