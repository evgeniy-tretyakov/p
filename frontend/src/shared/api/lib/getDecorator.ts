/**
 * Получает стандартный декоратор ответа от API. Должен возвращать экземпляр вызова ответа.
 * Используйте данную функцию как прокси, чтобы перехватить запрос и создать собственный ответ.
 * @param res{Response} - экземпляр вызова запроса
 * @param req{Request} - экземпляр вызова ответа
 * @param type{String} - тип ответа
 * @param mock{*} - тело ответа
 * @returns {Promise<Response>}
 */
export const getDecorator = async ({
  res, req, type, mock,
}: {
  res: Response;
  req: Request;
  type: string;
  mock: any;
}): Promise<Response> => {
  return res;
};
