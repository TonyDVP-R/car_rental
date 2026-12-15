import { store } from '../store/state.js';
import { Icons } from '../utils/icons.js';

export class Sidebar {
  constructor(container) {
    this.container = container;
    this.unsubscribeList = [];
  }

  render() {
    this.container.innerHTML = `
      <div class="sidebar-header">
        <div class="logo">
          <svg class="logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C2.1 10.7 2 11 2 11.4V16c0 .6.4 1 1 1h2"></path>
            <circle cx="7" cy="17" r="2"></circle>
            <path d="M9 17h6"></path>
            <circle cx="17" cy="17" r="2"></circle>
          </svg>
          <div class="logo-text">
            <span class="logo-title">AutoRental</span>
            <span class="logo-subtitle">Admin Dashboard</span>
          </div>
        </div>
        <button class="btn-close-sidebar" id="closeSidebarBtn" aria-label="Закрыть меню">${Icons.x}</button>
      </div>

      <nav class="sidebar-nav">
        <a href="#/cars" class="nav-item" data-route="#/cars">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="11" width="18" height="8" rx="2"></rect>
            <path d="M5 11l2-5h10l2 5"></path>
            <circle cx="7" cy="16" r="1.5"></circle>
            <circle cx="17" cy="16" r="1.5"></circle>
          </svg>
          <span>Автомобили</span>
          <span class="nav-badge" id="badge-cars">0</span>
        </a>

        <a href="#/clients" class="nav-item" data-route="#/clients">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span>Клиенты</span>
          <span class="nav-badge" id="badge-clients">0</span>
        </a>

        <a href="#/employees" class="nav-item" data-route="#/employees">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect width="20" height="14" x="2" y="7" rx="2" ry="2"></rect>
            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
          </svg>
          <span>Сотрудники</span>
          <span class="nav-badge" id="badge-employees">0</span>
        </a>

        <a href="#/services" class="nav-item" data-route="#/services">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
          </svg>
          <span>Доп. услуги</span>
          <span class="nav-badge" id="badge-services">0</span>
        </a>

        <a href="#/orders" class="nav-item" data-route="#/orders">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <span>Заказы и аренда</span>
          <span class="nav-badge" id="badge-orders">0</span>
        </a>

        <a href="#/reports" class="nav-item" data-route="#/reports">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="20" x2="12" y2="10"></line>
            <line x1="18" y1="20" x2="18" y2="4"></line>
            <line x1="6" y1="20" x2="6" y2="16"></line>
          </svg>
          <span>Отчёты</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="server-status-card">
          <div class="status-indicator">
            <span class="status-dot" id="sidebar-status-dot"></span>
            <span class="status-text" id="sidebar-status-text">Проверка связи...</span>
          </div>
          <small class="server-url" id="sidebar-server-url">127.0.0.1:8000</small>
        </div>
      </div>
    `;

    this.mount();
  }

  mount() {
    this.updateBadges();
    this.updateStatus(store.isServerOnline);

    // Подписка на реактивные события хранилища
    this.unsubscribeList.push(
      store.subscribe('cars:changed', () => this.updateBadges()),
      store.subscribe('clients:changed', () => this.updateBadges()),
      store.subscribe('employees:changed', () => this.updateBadges()),
      store.subscribe('services:changed', () => this.updateBadges()),
      store.subscribe('orders:changed', () => this.updateBadges()),
      store.subscribe('status:changed', (isOnline) => this.updateStatus(isOnline)),
      store.subscribe('route:changed', (route) => this.setActive(route))
    );

    const closeBtn = this.container.querySelector('#closeSidebarBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        this.container.classList.remove('open');
        document.getElementById('sidebar-backdrop')?.classList.remove('open');
      });
    }

    // Инициализация отображаемого URL
    const urlEl = this.container.querySelector('#sidebar-server-url');
    if (urlEl) {
      urlEl.textContent = (window.location.host && window.location.origin.startsWith('http'))
        ? window.location.host
        : '127.0.0.1:8000';
    }
  }

  setActive(route) {
    const items = this.container.querySelectorAll('.nav-item');
    items.forEach(el => {
      const match = el.getAttribute('data-route') === route;
      el.classList.toggle('active', match);
    });

    // На мобильных закрываем меню после клика
    this.container.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.remove('open');
  }

  updateBadges() {
    const carsBadge = this.container.querySelector('#badge-cars');
    const clientsBadge = this.container.querySelector('#badge-clients');
    const employeesBadge = this.container.querySelector('#badge-employees');
    const servicesBadge = this.container.querySelector('#badge-services');
    const ordersBadge = this.container.querySelector('#badge-orders');

    if (carsBadge) carsBadge.textContent = store.getPagination('cars').total || store.cars.length;
    if (clientsBadge) clientsBadge.textContent = store.getPagination('clients').total || store.clients.length;
    if (employeesBadge) employeesBadge.textContent = store.getPagination('employees').total || store.employees.length;
    if (servicesBadge) servicesBadge.textContent = store.getPagination('services').total || store.services.length;
    if (ordersBadge) ordersBadge.textContent = store.getPagination('orders').total || store.orders.length;
  }

  updateStatus(isOnline) {
    const dot = this.container.querySelector('#sidebar-status-dot');
    const text = this.container.querySelector('#sidebar-status-text');
    if (!dot || !text) return;

    if (isOnline) {
      dot.className = 'status-dot online';
      text.textContent = 'Сервер подключен';
    } else {
      dot.className = 'status-dot offline';
      text.textContent = 'Сервер недоступен';
    }
  }

  destroy() {
    this.unsubscribeList.forEach(unsub => unsub());
    this.unsubscribeList = [];
  }
}
