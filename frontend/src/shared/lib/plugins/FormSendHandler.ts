import { constants } from "@delement/ui/constants";
import { isNonEmptyArr } from "@web3r/flowerkit/arr";

/**
 * Плагин, обрабатывающий отправку форм
 */
export class FormSendHandler {

  static instance: FormSendHandler;

  constructor() {
    if (!FormSendHandler.instance) {
      FormSendHandler.instance = this;
      this.#bindEvents();
    }
  }

  /**
   * Обработчик успешной отправки статической формы
   */
  #handleFormSuccess(e: Event) {
    const { modals, errors, isSuccess } = (e as CustomEvent).detail?.resp ?? {};
    switch (true) {
      case isNonEmptyArr(errors):
        // логика обработки ошибок
        break;
      case isNonEmptyArr(modals):
        // логика обработки модальных окон
        break;
      case isSuccess:
        // логика обработки успеха
        break;
      default:
        // логика для неизвестных ответов
        break;
    }
  }

  /**
   * Обработчик ошибки отправки формы
   */
  #handleFormError(e: Event) {
    console.error(e);
  }

  /**
   * Обработчик подтверждения отправки формы.
   * Вызывается, если в конфигурации формы указано `isConfirmBeforeSubmit: true`
   * Поле `detail` события содержит объект с полями `getSendResult`, `cfg` и `fd`.
   * Отправка формы осуществляется по вызову `getSendResult`. Перед этим можно модифицировать `fd` (конструктор FormData).
   */
  #handleFormConfirm(e: Event) {
    console.debug(e);
  }

  #bindEvents() {
    document.addEventListener(constants.formBubbles.formSuccess, (e) => this.#handleFormSuccess(e));
    document.addEventListener(constants.formBubbles.formError, (e) => this.#handleFormError(e));
    document.addEventListener(constants.formBubbles.formNeedsConfirm, (e) => this.#handleFormConfirm(e));
  }

}
