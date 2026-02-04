/**
 * Выполняет тест по условию
 * @param cond{Boolean=}
 * @returns {jest.It}
 */
const itIf = (cond: boolean | undefined = true): jest.It => cond ? it : it.skip;

/**
 * Выполняет блок тестов по условию
 * @param cond{Boolean=}
 * @returns {jest.Describe}
 */
const describeIf = (cond: boolean | undefined = true): jest.Describe => cond ? describe : describe.skip;

export {
  describeIf,
  itIf,
};
