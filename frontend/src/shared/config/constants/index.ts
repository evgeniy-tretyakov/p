import { constants } from "@delement/ui/constants";

const APP_GLOBALS = {
  // текущий язык сайта
  lang: "ru",
  // путь к папке с frontend
  tplPath: null,
  // ключ для Google Captcha
  googleCaptchaKey: null,
  // ключ для Yandex Maps
  yandexMapsKey: null,
  // Дата последнего обновления файла спрайта SVG
  svgSpriteRevision: null,
};

const API_URL = process.env?.API_URL ?? "/api/v1";

const API_ENDPOINTS = {
  pages: {
    test: "testPage", // => `api/v1/testPage`
  },
};

const MEDIA_QUERIES_POINTS = {
  ...constants.mediaQueries,
};

export {
  API_ENDPOINTS,
  API_URL,
  APP_GLOBALS,
  MEDIA_QUERIES_POINTS,
};
