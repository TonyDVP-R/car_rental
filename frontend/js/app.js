/**
 * app.js - Главная точка входа Single Page Application (SPA)
 */
import { store } from './store/state.js?v=3.5';
import { Sidebar } from './components/Sidebar.js?v=3.5';
import { Header } from './components/Header.js?v=3.5';
import { HashRouter } from './router/router.js?v=3.5';

import { CarsView } from './views/CarsView.js?v=3.5';
import { ClientsView } from './views/ClientsView.js?v=3.5';
import { EmployeesView } from './views/EmployeesView.js?v=3.5';
import { ServicesView } from './views/ServicesView.js?v=3.5';
import { OrdersView } from './views/OrdersView.js?v=3.5';
import { ReportsView } from './views/ReportsView.js?v=3.5';

class Application {
  static async init() {
    const sidebarContainer = document.getElementById('sidebar');
    const headerContainer = document.getElementById('topbar');
    const contentContainer = document.getElementById('app-content');

    // 1. Инициализируем глобальные компоненты макета
    const sidebar = new Sidebar(sidebarContainer);
    sidebar.render();

    const header = new Header(headerContainer);
    header.render();

    // 2. Инициализируем и настраиваем SPA-роутер
    const router = new HashRouter(contentContainer, header);
    router
      .addRoute('#/cars', CarsView, 'Автомобили', 'Управление автопарком компании')
      .addRoute('#/clients', ClientsView, 'Клиенты', 'База клиентов и контактные данные')
      .addRoute('#/employees', EmployeesView, 'Сотрудники', 'Штат компании, менеджеры и контактные данные')
      .addRoute('#/services', ServicesView, 'Дополнительные услуги', 'Каталог опций, страховки и оборудования')
      .addRoute('#/orders', OrdersView, 'Заказы и аренда', 'Оформление договоров и журнал бронирований')
      .addRoute('#/reports', ReportsView, 'Отчёты и аналитика', 'Сводная статистика по всем операциям компании');

    // 3. Загружаем данные с бэкенда в Store
    try {
      await store.fetchAll();
    } catch (err) {
      console.warn('Первоначальная загрузка данных завершилась с ошибкой:', err);
    }

    // 4. Запускаем роутинг
    router.start();
  }
}

// Запуск после загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
  Application.init();
});
