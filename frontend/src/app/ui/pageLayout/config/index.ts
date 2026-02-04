import type { HTMLProps } from "react";
import appleTouchIcon from "#public/assets/images/apple-touch-icon.png";
import faviconIco from "#public/assets/images/favicon.ico";
import manifestJson from "#public/assets/json/manifest.json";

export interface IPageLayout {
  title: string;
  meta?: TMeta[];
}

type TMeta = HTMLProps<HTMLLinkElement | HTMLMetaElement> & {
  tag?: "link" | "meta";
};

/**
 * Мета-теги, добавляемые в секцию `head`
 * @type {({tag: string, charset: string}|{tag: string, name: string, content: string}|{tag: string, name: string, content: string}|{tag: string, name: string, content: string}|{tag: string, name: string, content: string})[]}
 */
const metaTags: TMeta[] = [
  {
    tag: "meta",
    charSet: "UTF-8",
  },
  {
    tag: "meta",
    name: "cmsmagazine",
    content: "c225507764b7ae59094f40a840aa6a0f",
  },
  {
    tag: "meta",
    name: "viewport",
    content: "width=device-width, initial-scale=1.0, user-scalable=no, maximum-scale=1.0",
  },
  {
    tag: "meta",
    name: "format-detection",
    content: "telephone=no",
  },
  {
    tag: "meta",
    name: "format-detection",
    content: "address=no",
  },
  {
    rel: "shortcut icon",
    href: faviconIco,
    type: "image/ico",
  },
  {
    rel: "apple-touch-icon",
    href: appleTouchIcon,
  },
  {
    rel: "manifest",
    href: manifestJson as unknown as string,
    crossOrigin: "use-credentials",
  },
];

/**
 * Стили, подключаемые только в режиме разработчика
 * @type {string}
 */
const devInlineCSS = `
  :root.isDevMode {
    overflow: hidden;
  }
  :root.isDevMode body {
    overflow: hidden;
  }
  :root.isDevMode::after {
    transition: .1s ease-in-out;
    background: #2C2D2E;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    z-index: 1000;
    content: "Compiling...";
    color: #fff;
    display: grid;
    place-content: center;
    font: 32px/1.5 Consolas, "Liberation Mono", "Courier New", monospace;
    position: fixed;
    cursor: wait;
  }
`;

export {
  devInlineCSS,
  metaTags,
};
