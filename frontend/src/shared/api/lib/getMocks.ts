import type { StartOptions } from "msw/browser";

const MSW_PARAMS: StartOptions = {
  onUnhandledRequest: "bypass" as const,
};

/**
 * Получает результат запуска MSW
 * @returns {Promise.<void|ServiceWorkerRegistration>}
 */
const getMocks = async (): Promise<void | ServiceWorkerRegistration> => {
  if (process.env.NODE_ENV === "development") {
    return await import(
      /* webpackMode: "eager" */
      "../browser")
      .then(({ worker }) => {
        // console.debug(worker.listHandlers());
        return worker.start(MSW_PARAMS);
      });
  } else {
    return Promise.resolve();
  }
};

export { getMocks };
