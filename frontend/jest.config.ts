import defaults from "@delement/configs/jest";
import type { Config } from "jest";

const config: Config = {
  ...defaults,
  testFailureExitCode: 1,
  setupFilesAfterEnv: [
    "<rootDir>/src/app/test/index.ts",
  ],
  moduleNameMapper: {
    ".+\\.(png|mp3|mp4|jpeg|svg|jpg|gif|webp|ttf|woff|woff2)$": "jest-transform-stub",
    "\\.(css|pcss)$": "identity-obj-proxy",
    "swiper/css/bundle": "identity-obj-proxy",
    "react-content-loader": "<rootDir>/src/app/test/__mocks__/react-content-loader.mts",
  },
};

export default config;
