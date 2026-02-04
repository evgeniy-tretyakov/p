import { HTMLComment } from "@delement/ui/components";
import { constants } from "@delement/ui/constants";
import type { IComponent } from "@delement/ui/typings";
import { useCN } from "@delement/ui/utils/react/useCN";
import { APP_GLOBALS } from "#shared/config/constants";
import { Header } from "#widgets/header";
import { PageFooter } from "./PageFooter";
import { PageHead } from "./PageHead";
import type { IPageLayout } from "../config";

/**
 * Компонент каркаса всей страницы
 * @constructor
 */
export const PageLayout: IComponent<IPageLayout> = ({
  baseClass = "pageLayout",
  children = null,
  title = "Название страницы",
  extraClasses = {},
  extraAttrs = {},
  meta = [],
}) => {

  const { getCN } = useCN(baseClass);

  const rootClasses = [
    constants.dsMainClass,
    process.env.NODE_ENV === "development" ? "isDevMode" : "",
  ].join(" ").trim();

  return (
    <html lang={APP_GLOBALS.lang} translate={"no"} className={rootClasses}>
      <HTMLComment text={"Digital Element © https://d-element.ru"} />
      <PageHead title={title} meta={meta} />
      <body data-js-app={JSON.stringify(APP_GLOBALS)}>
        <div className={getCN("", extraClasses)} {...extraAttrs}>
          <div className={getCN("header")}>
            <Header />
          </div>
          <main className={getCN("main")}>
            <div className={getCN("sections", {}, [ "typo" ])}>
              {children}
            </div>
          </main>
          <div className={getCN("footer")} />
        </div>
        <PageFooter />
      </body>
    </html>
  );

};
