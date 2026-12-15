/**
 * router.js - Клиентский Hash-роутер (Single Page Application Router)
 * Управляет жизненным циклом компонентов-экранов (mount / destroy) и навигацией в браузере.
 */
import { store } from '../store/state.js';

export class HashRouter {
  constructor(contentContainer, headerComponent) {
    this.container = contentContainer;
    this.header = headerComponent;
    this.routes = new Map();
    this.currentView = null;
    this.defaultRoute = '#/cars';
  }

  /**
   * Регистрация маршрута
   * @param {string} path - Хэш-путь (например, '#/cars')
   * @param {Class} ViewClass - Класс наследник BaseView
   * @param {string} title - Заголовок для Header
   * @param {string} subtitle - Подзаголовок для Header
   */
  addRoute(path, ViewClass, title, subtitle) {
    this.routes.set(path, { ViewClass, title, subtitle });
    return this;
  }

  /**
   * Запуск роутера
   */
  start() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  /**
   * Обработка текущего хэша URL
   */
  async handleRoute() {
    let hash = window.location.hash || this.defaultRoute;
    if (!this.routes.has(hash)) {
      hash = this.defaultRoute;
      window.location.hash = hash;
      return;
    }

    const { ViewClass, title, subtitle } = this.routes.get(hash);

    // 1. Уничтожаем предыдущий экран (отписка от событий, очистка DOM)
    if (this.currentView && typeof this.currentView.destroy === 'function') {
      this.currentView.destroy();
    }

    // 2. Обновляем заголовки и состояние
    if (this.header) {
      this.header.setTitle(title, subtitle);
    }
    document.title = `${title} — AutoRental Dashboard`;
    store.setActiveRoute(hash);

    // 3. Создаем и монтируем новый экран
    this.currentView = new ViewClass();
    this.currentView.render(this.container);

    // Плавная анимация появления
    this.container.classList.remove('view-enter');
    void this.container.offsetWidth; // Trigger reflow
    this.container.classList.add('view-enter');
  }

  navigate(path) {
    window.location.hash = path;
  }
}
