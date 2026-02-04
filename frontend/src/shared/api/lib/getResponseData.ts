import type { HttpResponseInit } from "msw";

export type TJSONDecorator = ((json: {
  [key: string]: any;
}) => TJSONResponse);

export type TJSONResponse = {
  isSuccess: boolean;
  data?: {
    [key: string]: any;
  };
  modals?: string[];
  errors?: string[];
};


/**
 * Проверяет валидность статуса ответа
 * @param statusCode{Number|String=}
 * @returns {boolean}
 */
const isOkStatus = (statusCode: number | string): boolean => !!statusCode && (statusCode.toString().startsWith("2") || statusCode.toString().startsWith("3"));

/**
 * Получает модифицированное тело ответа.
 * Используйте данную функцию, чтобы модифицировать тело ответа в зависимости от данных запроса.
 * @param req{Request} - экземпляр вызова запроса
 * @param mock{*} - тело ответа
 * @param type{String} - тип ответа
 * @param init{{
 *   status?: number,
 *   statusText?: string,
 *   headers?: Headers
 * }} - статус и заголовки ответа
 * @returns {Promise<{ mock, init }>}
 */
export const getResponseData = async ({ req, mock, type }: {
  req: Request;
  mock: any;
  type: string;
}): Promise<{ mock: any; init: HttpResponseInit; }> => {

  // Стандартный ответ
  const defaultData = {
    mock, // тело ответа
    init: {}, // статус и заголовки ответа
  };

  // подмена ответа
  if (typeof mock !== "undefined") {

    // адрес запроса
    const url = new URL(req.url);

    // чтение query-параметров
    const query = url.searchParams;
    const statusCode = query?.get("statusCode") ?? undefined;
    const statusText = query?.get("statusText") ?? undefined;

    // Статус
    const parsedStatus = statusCode ? parseInt(statusCode) : 200;

    // Декоратор
    const getJSONDecorator: TJSONDecorator = (json) => {
      const isSuccess = isOkStatus(parsedStatus);
      const response: TJSONResponse = {
        isSuccess,
      };
      try {
        Object.entries(json).forEach(([ key, value ]) => {
          if (([ "modals", "errors", "data", "isSuccess" ] as const).includes(key as keyof TJSONResponse)) {
            response[key as keyof TJSONResponse] = value;
          } else {
            response.data = value;
          }
        });
      } catch (e) {
        console.error(e);
      }
      return response;
    };

    // текущие данные ответа
    const currentMock = typeof mock === "function" ? mock({
      query,
      statusCode: parsedStatus,
      getJSONDecorator,
    }) : mock;

    return Promise.resolve({
      mock: currentMock,
      init: {
        status: parsedStatus,
        statusText,
      },
    });

  } else { // 200 и полный ответ по умолчанию
    return Promise.resolve(defaultData);
  }
};
