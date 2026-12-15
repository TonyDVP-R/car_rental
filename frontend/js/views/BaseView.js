/**
 * BaseView.js - Базовый абстрактный класс для экранов/страниц
 */

export class BaseView {
  constructor() {
    this.container = null;
    this.unsubscribeList = [];
    this.eventListeners = [];
  }

  /**
   * Возвращает HTML разметку экрана
   * @returns {string}
   */
  getTemplate() {
    return '';
  }

  /**
   * Первичный рендер в переданный DOM-контейнер
   * @param {HTMLElement} container
   */
  render(container) {
    this.container = container;
    this.container.innerHTML = this.getTemplate();
    this.mount();
  }

  /**
   * Привязка событий после вставки в DOM
   */
  mount() {}

  /**
   * Регистрация события DOM с автоматической отпиской при уничтожении view
   */
  addListener(element, event, handler) {
    if (element) {
      element.addEventListener(event, handler);
      this.eventListeners.push({ element, event, handler });
    }
  }

  /**
   * Очистка ресурсов при переходе на другой экран
   */
  destroy() {
    this.eventListeners.forEach(({ element, event, handler }) => {
      element.removeEventListener(event, handler);
    });
    this.eventListeners = [];

    this.unsubscribeList.forEach(unsub => unsub());
    this.unsubscribeList = [];

    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
