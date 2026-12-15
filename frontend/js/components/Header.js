/**
 * Header.js - Компонент верхней шапки страницы
 */
import { store } from '../store/state.js';
import { Toast } from './Toast.js';

export class Header {
  constructor(container) {
    this.container = container;
  }

  render() {
    this.container.innerHTML = `
      <div class="topbar-left">
        <button class="btn-toggle-menu" id="toggleMenuBtn" aria-label="Открыть меню">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div>
          <h1 class="page-title" id="header-title">Автомобили</h1>
          <p class="page-subtitle" id="header-subtitle">Управление автопарком компании</p>
        </div>
      </div>

      <div class="topbar-right">
        <button class="btn btn-secondary btn-icon" id="globalRefreshBtn" title="Обновить данные из базы">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon">
            <path d="M23 4v6h-6"></path>
            <path d="M1 20v-6h6"></path>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          <span>Обновить</span>
        </button>
      </div>
    `;

    this.mount();
  }

  mount() {
    const refreshBtn = this.container.querySelector('#globalRefreshBtn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.classList.add('btn-loading');
        try {
          await store.fetchAll();
          Toast.success('Данные успешно синхронизированы с базой данных');
        } catch (err) {
          Toast.error(err.message);
        } finally {
          refreshBtn.disabled = false;
          refreshBtn.classList.remove('btn-loading');
        }
      });
    }

    const toggleBtn = this.container.querySelector('#toggleMenuBtn');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const sidebar = document.getElementById('sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        sidebar?.classList.add('open');
        backdrop?.classList.add('open');
      });
    }
  }

  setTitle(title, subtitle = '') {
    const titleEl = this.container.querySelector('#header-title');
    const subtitleEl = this.container.querySelector('#header-subtitle');
    if (titleEl) titleEl.textContent = title;
    if (subtitleEl) subtitleEl.textContent = subtitle;
  }
}
