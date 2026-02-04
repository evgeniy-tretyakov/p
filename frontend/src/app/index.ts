// load vendor plugins
import { constants } from "@delement/ui/constants";
import {
  Core, IconSprite, AdaptiveTable, Localisation, FormValidation, Modals, MaskedInputCollection,
} from "@delement/ui/plugins";

// load mocks, icons, styles
import { getMocks } from "#shared/api";
// eslint-disable-next-line import/order
import { getIcons } from "./icons";
// eslint-disable-next-line import/order
import { getStyles } from "./styles";

// load models and custom plugins
import { FormSendHandler } from "#shared/lib";
import { HeaderModel } from "#widgets/header";
import { ReactWidgetModel } from "#widgets/reactWidget";

// turn on plugins and models
const plugins = {
  Localisation: () => new Localisation({
    lng: "ru-RU",
    locales: {
      forms: { // example
        emptyBoo: [ "Не введён", "Empty" ],
        invalidBoo: [ "Некорректный", "Invalid" ],
      },
    },
  }),
  HeaderModel,
  FormSendHandler,
  AdaptiveTable,
  ReactWidgetModel,
  IconSprite: () => new IconSprite({
    /**
     * SVG Sprite revision timeStamp.
     * Use unique value in `development` to revalidate cache every time.
     */
    svgSpriteRevision: new Date().getTime(),
    /**
     * SVG sprite file URL path.
     * U can use different paths for `production` & `development` modes.
     * @param fileName{String}
     * @returns {string}
     */
    getSpriteUrl: ({ fileName }: { fileName: string; }): string => {
      const filePath = `assets/icons/${fileName}`;
      if (
        process.env.NODE_ENV === "development" ||
        window.location.origin === "null"
      ) {
        // localhost or file://
        return "/" + filePath;
      } else {
        // production site
        return `${window.location.origin}${
          ((window as any).App)?.tplPath ?? ""
        }/frontend/build/${filePath}`;
      }
    },
  }),
  FormValidation: () => new FormValidation({
    rules: {
      "boo": { // example
        fn: () => false,
        errorKeys: {
          ...constants.defaultErrorsKeys,
          invalid: "invalidBoo",
          empty: "emptyBoo",
        },
      },
    },
  }),
  Modals,
  MaskedInputCollection,
};

// Run app
if (process.env.NODE_ENV === "development") {
  Promise.all([ getStyles(), getIcons(), getMocks() ])
    .then(async ([ styles, icons ]) => {
      return new Core(
        {
          plugins,
          icons,
          styles,
          mode: "async",
        });
    })
    .catch((err) => {
      console.error(err);
    });
} else {
  await getStyles();
  await getIcons();
  new Core(
    {
      plugins,
      mode: "sync",
    });
}
