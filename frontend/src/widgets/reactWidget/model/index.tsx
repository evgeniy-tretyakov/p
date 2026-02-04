import { ErrorInfo, ContentPlaceholder } from "@delement/ui/components";
import { StandaloneReactItem } from "@delement/ui/plugins";
import { lazy, StrictMode, Suspense } from "react";
import type { Root } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";

// Component lazy loading
const ReactWidget = lazy(() => import(
  /* webpackChunkName: "reactWidget" */
  "../ui/ReactWidget"));

/**
 * Модель виджета
 */
export class ReactWidgetModel extends StandaloneReactItem {

  static selector = "[data-js-react-widget]";

  static defaultCfg = {};

  root: Root | undefined;

  constructor() {
    super(ReactWidgetModel.selector, ReactWidgetModel.defaultCfg);
  }

  render() {
    this.root?.render(<StrictMode>
      <Suspense fallback={<ContentPlaceholder />}>
        <ErrorBoundary FallbackComponent={ErrorInfo}>
          <ReactWidget />
        </ErrorBoundary>
      </Suspense>
    </StrictMode>);
  }

}
