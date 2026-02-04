import { getApiMock } from "@delement/ui/utils/msw/getApiMock";
import type { HttpMethods } from "msw";
import { getDecorator } from "./lib/getDecorator";
import type { TJSONDecorator, TJSONResponse } from "./lib/getResponseData";
import { getResponseData } from "./lib/getResponseData";
import { API_ENDPOINTS, API_URL } from "../config/constants";

type TMock = string | ((data: {
  query: URLSearchParams;
  statusCode: number;
  getJSONDecorator: TJSONDecorator;
}) => string | TJSONResponse);

type THandler = {
  description?: string;
  type: string;
  method: HttpMethods;
  endpoint: string;
  mock: TMock;
  // eslint-disable-next-line no-undef
  body?: BodyInit;
};

// Тестовая группа обработчиков
const demoHandlers: THandler[] = [

  // Пример JSON-ответа
  {
    // Поле с описанием
    description: "Получение данных для...",
    // тип возвращаемого контента: все поддерживаемые указаны в объекте `getApiMock.contentTypes`
    type: getApiMock.contentTypes.json,
    // метод запроса: все поддерживаемые указаны в объекте `getApiMock.requestMethods`
    method: getApiMock.requestMethods.GET,
    // точка запроса: добавление query-параметра `statusCode` изменяет статус ответа
    endpoint: API_ENDPOINTS.pages.test,
    // возвращаемые данные с декоратором
    mock: ({ query, statusCode, getJSONDecorator }) => {
      switch (statusCode) {
        case 401: {
          return getJSONDecorator({
            errors: [
              "Ошибка доступа!",
            ],
          });
        }
        default: { // 200
          return getJSONDecorator({
            items: [
              {
                id: "1",
                name: "One",
              },
              {
                id: "2",
                name: "Two",
              },
            ],
          });
        }
      }
    },
  },

  // Пример HTML-ответа и параметров запроса
  {
    description: "Получение данных для...",
    type: getApiMock.contentTypes.html,
    method: getApiMock.requestMethods.POST,
    endpoint: API_ENDPOINTS.pages.test + "/:id/",
    mock: `<b>HTML String</b>`,
    // пример тела запроса, если это POST, PUT, PATCH
    body: new FormData(),
  },

];

/**
 * Массив групп обработчиков API.
 */
export const handlers = [

  demoHandlers.map((item) => ({
    ...item,
    tags: [ "Группа методов 1" ],
  })),

]
  .flat()
  .map((handler) => {
    return getApiMock({
      ...handler,
      getDecorator,
      getResponseData,
    }, "http://localhost" + API_URL);
  });
