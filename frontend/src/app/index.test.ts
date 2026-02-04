import { getFilesWithFS } from "@delement/ui/utils/node/getFilesWithFS";
import isCI from "is-ci";
import type { ValidatorResults } from "w3c-html-validator";
import { w3cHtmlValidator } from "w3c-html-validator";
import path from "path";
import { describeIf } from "./test/lib";
import { BOILERPLATE_ROOT_DIR } from "../../setup.ts";

describe("Запуск стандартных плагинов", () => {

  it("Коллекции инициализированы", async () => {

    const { Core } = await import("@delement/ui/plugins/core");
    const { Dispatcher } = await import("@delement/ui/plugins/dispatcher");
    const { Observer } = await import("@delement/ui/plugins/observer");

    new Core({
      plugins: [],
      mode: "sync",
    });

    [ Dispatcher, Observer ].forEach((instance) => {
      expect((<any>global).App[instance?.name + "Plugin"]).toBeInstanceOf(instance);
    });
  });

});

describeIf(!isCI)("Валидация страниц", () => {

  it("Проверка главной и типографики", async () => {
    const dir = path.join(BOILERPLATE_ROOT_DIR, "build");
    const pages = await getFilesWithFS(dir, (file: string) => [ "index", "typo" ].some((name) => file.includes(name)));
    const results = await Promise.all(pages.map(async (filename: string) => {
      return await w3cHtmlValidator.validate({
        filename,
        ignoreLevel: "warning",
      })
        .then(({
          status,
          validates,
          messages,
          filename,
        }) => {
          (messages || [])
            .filter(({ type }) => type === "error")
            .forEach(({ message, lastLine = 1 }) => {
              console.error(`[W3C validation] Error on "${filename}:${lastLine}". ${message}`);
            });
          return { status, validates };
        });
    }));
    expect(results.every(({ status, validates }: Partial<ValidatorResults>) => status === 200 && validates)).toBeTruthy();
  });

});


