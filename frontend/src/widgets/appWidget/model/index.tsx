import { ErrorInfo, ContentPlaceholder } from "@delement/ui/components";
import { StandaloneReactItem } from "@delement/ui/plugins";
import { lazy, StrictMode, Suspense } from "react";
import type { Root } from "react-dom/client";
import { ErrorBoundary } from "react-error-boundary";

// Component lazy loading
const AppWidget = lazy(() => import(
  /* webpackChunkName: "widget-app" */
  "../ui/AppWidget"));

/**
 * Модель виджета
 */
export class AppWidgetModel extends StandaloneReactItem {

  static selector = "[data-js-app-widget]";

  static defaultCfg = {};

  root: Root | undefined;

  constructor() {
    super(AppWidgetModel.selector, AppWidgetModel.defaultCfg);
  }

  render() {
    this.root?.render(<StrictMode>
      <Suspense fallback={<ContentPlaceholder />}>
        <ErrorBoundary FallbackComponent={ErrorInfo}>
          <AppWidget />
        </ErrorBoundary>
      </Suspense>
    </StrictMode>);
  }

}
