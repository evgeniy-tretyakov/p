import type { PropsWithChildren } from "react";
import type { IPageLayout } from "../config";
import { metaTags, devInlineCSS } from "../config";

type TPageHead = PropsWithChildren<{
  title: IPageLayout["title"];
  meta?: IPageLayout["meta"];
  defaultMeta?: typeof metaTags;
}>;

/**
 * Секция `head`
 * @constructor
 */
export const PageHead = ({
  title = "",
  meta = [],
  defaultMeta = metaTags,
  children,
}: TPageHead) => {

  return (
    <head>
      {defaultMeta.concat(meta).map(({
        rel,
        content,
        href,
        type,
        tag = "link",
        name,
        charSet,
        as,
        crossOrigin,
      }, index) => tag === "link" ?
        <link crossOrigin={crossOrigin} key={index} as={as} type={type} rel={rel} content={content} href={href} /> :
        <meta key={index} charSet={charSet} name={name} content={content} />)}
      <title>{title}</title>
      {children}
      {process.env.NODE_ENV === "development" && <style id={"devOnlyStyle"} dangerouslySetInnerHTML={{ __html: devInlineCSS }} />}
    </head>
  );

};
