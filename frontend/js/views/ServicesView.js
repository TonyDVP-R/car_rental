/**
 * ServicesView.js - Раздел дополнительных услуг
 */
import { BaseView } from './BaseView.js';
import { store } from '../store/state.js';
import { Formatters } from '../utils/formatters.js';
import { Validators } from '../utils/validators.js';
import { Toast } from '../components/Toast.js';
import { Modal } from '../components/Modal.js';
import { Pagination } from '../components/Pagination.js';
import { Icons } from '../utils/icons.js';

export class ServicesView extends BaseView {
  constructor() {
    super();
    this.currentSort = null;
    this.currentSearch = '';
  }

  getTemplate() {
    return `
      <!-- Статистика услуг -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon service-bg">${Icons.sparkles}</div>
          <div class="stat-info">
            <span class="stat-label">Всего услуг</span>
            <span class="stat-value" id="services-total-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon price-bg">${Icons.currency}</div>
          <div class="stat-info">
            <span class="stat-label">Средняя цена</span>
            <span class="stat-value" id="services-avg-stat">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon car-bg">${Icons.trendingUp}</div>
          <div class="stat-info">
            <span class="stat-label">Макс. стоимость</span>
            <span class="stat-value" id="services-max-stat">0 сом</span>
          </div>
        </div>
      </div>

      <div class="view-grid">
        <!-- Форма добавления услуги -->
        <div class="card form-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.wrench}</span>
              <h3>Новая услуга</h3>
            </div>
          </div>
          <div class="card-body">
            <form id="add-service-form" novalidate>
              <div class="form-group">
                <label for="service-name">Название услуги <span class="required">*</span></label>
                <input type="text" id="service-name" class="form-control" placeholder="Детское кресло, Навигатор, КАСКО" required minlength="2" maxlength="250">
                <small class="form-hint">От 2 до 250 символов</small>
              </div>

              <div class="form-group">
                <label for="service-price">Фиксированная стоимость (сом) <span class="required">*</span></label>
                <div class="input-with-addon">
                  <input type="number" id="service-price" class="form-control" placeholder="1000" required min="0" step="0.01">
                  <span class="input-addon">сом</span>
                </div>
              </div>

              <button type="submit" class="btn btn-primary btn-block" id="btn-submit-service">
                <span>Сохранить услугу</span>
              </button>
            </form>
          </div>
        </div>

        <!-- Каталог услуг -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.tag}</span>
              <h3>Каталог дополнительных опций</h3>
            </div>
            <div class="card-header-actions">
              <div class="search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input type="text" id="search-services-input" placeholder="Поиск по названию услуги...">
              </div>
            </div>
          </div>

          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Наименование услуги</th>
                    <th class="th-sortable" data-sort="price" id="th-service-price">
                      Стоимость опции
                      <span class="sort-icon">${Icons.sortBoth}</span>
                    </th>
                    <th style="width: 140px; text-align: right;">Действия</th>
                  </tr>
                </thead>
                <tbody id="services-table-body">
                  <!-- Заполняется динамически -->
                </tbody>
              </table>
            </div>

            <div class="empty-state hidden" id="services-empty-state">
              <div class="empty-icon">${Icons.inbox}</div>
              <h4>Услуги не найдены</h4>
              <p>Добавьте первую дополнительную услугу для включения в договоры аренды.</p>
            </div>

            <div id="services-pagination-container"></div>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    this.renderTable(store.services);
    this.updateStats();

    // Загружаем данные для экрана (с учётом пагинации и сортировки)
    this.fetchData();

    this.unsubscribeList.push(
      store.subscribe('services:changed', (services) => {
        this.renderTable(services);
        this.updateStats();
      })
    );

    // Сортировка по цене
    const sortTh = this.container.querySelector('#th-service-price');
    this.addListener(sortTh, 'click', () => {
      if (this.currentSort === 'asc') {
        this.currentSort = 'desc';
      } else if (this.currentSort === 'desc') {
        this.currentSort = null;
      } else {
        this.currentSort = 'asc';
      }
      this.updateSortIndicator(sortTh, this.currentSort);
      this.fetchData();
    });

    // Поиск по услугам через сервер с Debounce
    const searchInput = this.container.querySelector('#search-services-input');
    let debounceTimer;
    this.addListener(searchInput, 'input', (e) => {
      clearTimeout(debounceTimer);
      this.currentSearch = e.target.value;
      debounceTimer = setTimeout(() => this.fetchData(), 300);
    });

    // Добавление услуги
    const form = this.container.querySelector('#add-service-form');
    this.addListener(form, 'submit', async (e) => {
      e.preventDefault();
      const service_name = form.querySelector('#service-name').value;
      const price = form.querySelector('#service-price').value;

      const validation = Validators.service({ service_name, price });
      if (!validation.isValid) {
        Toast.warning(validation.errors[0]);
        return;
      }

      const submitBtn = form.querySelector('#btn-submit-service');
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-loading');

      try {
        await store.createService({ service_name, price });
        Toast.success(`Услуга «${service_name}» сохранена!`);
        form.reset();
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось сохранить услугу');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
      }
    });

    // Клики по кнопкам таблицы (редактирование и удаление)
    const tbody = this.container.querySelector('#services-table-body');
    this.addListener(tbody, 'click', (e) => {
      const editBtn = e.target.closest('[data-action="edit-service"]');
      if (editBtn) {
        const serviceId = Number(editBtn.dataset.id);
        this.openEditModal(serviceId);
        return;
      }

      const deleteBtn = e.target.closest('[data-action="delete-service"]');
      if (deleteBtn) {
        const serviceId = Number(deleteBtn.dataset.id);
        this.confirmDelete(serviceId);
      }
    });
  }

  async fetchData(skip = 0) {
    try {
      await store.fetchPage('services', {
        search: this.currentSearch || undefined,
        sort: this.currentSort || undefined,
        skip,
        limit: 20
      });
      this.renderPagination();
    } catch (err) {
      Toast.error(err.message);
    }
  }

  updateSortIndicator(th, direction) {
    const icon = th.querySelector('.sort-icon');
    if (!icon) return;
    th.classList.remove('th-sort-asc', 'th-sort-desc', 'th-sort-none');
    if (direction === 'asc') {
      th.classList.add('th-sort-asc');
      icon.innerHTML = Icons.sortAsc;
    } else if (direction === 'desc') {
      th.classList.add('th-sort-desc');
      icon.innerHTML = Icons.sortDesc;
    } else {
      th.classList.add('th-sort-none');
      icon.innerHTML = Icons.sortBoth;
    }
  }

  renderPagination() {
    const container = this.container.querySelector('#services-pagination-container');
    if (!container) return;
    container.innerHTML = '';
    const pag = store.getPagination('services');
    const el = Pagination.render({
      total: pag.total,
      skip: pag.skip,
      limit: pag.limit,
      onPageChange: (newSkip) => this.fetchData(newSkip)
    });
    container.appendChild(el);
  }

  renderTable(services) {
    const tbody = this.container.querySelector('#services-table-body');
    const emptyState = this.container.querySelector('#services-empty-state');
    if (!tbody || !emptyState) return;

    tbody.innerHTML = '';

    if (!services || services.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    services.forEach(serv => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${Formatters.escape(serv.service_name)}</strong></td>
        <td><span class="price-tag">${Formatters.currency(serv.price)}</span></td>
        <td>
          <div class="cell-actions">
            <button class="btn btn-sm btn-outline-primary" data-action="edit-service" data-id="${serv.service_id}" title="Редактировать">
              ${Icons.edit} Изменить
            </button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete-service" data-id="${serv.service_id}" title="Удалить">
              ${Icons.trash}
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    this.renderPagination();
  }

  updateStats() {
    const totalEl = this.container.querySelector('#services-total-stat');
    const avgEl = this.container.querySelector('#services-avg-stat');
    const maxEl = this.container.querySelector('#services-max-stat');

    const pag = store.getPagination('services');
    if (totalEl) totalEl.textContent = pag.total || store.services.length;

    const prices = store.services.map(s => Number(s.price)).filter(p => !isNaN(p));
    if (avgEl) {
      const avg = prices.length > 0 ? prices.reduce((s, p) => s + p, 0) / prices.length : 0;
      avgEl.textContent = Formatters.currency(avg);
    }
    if (maxEl) {
      maxEl.textContent = prices.length > 0 ? Formatters.currency(Math.max(...prices)) : '0 сом';
    }
  }

  openEditModal(serviceId) {
    const service = store.getServiceById(serviceId);
    if (!service) return;

    Modal.open({
      title: `Редактирование: ${service.service_name}`,
      content: `
        <form id="edit-service-form" novalidate>
          <div class="form-group">
            <label for="edit-service-name">Название услуги <span class="required">*</span></label>
            <input type="text" id="edit-service-name" class="form-control" value="${Formatters.escape(service.service_name)}" required minlength="2" maxlength="250">
          </div>
          <div class="form-group">
            <label for="edit-service-price">Стоимость услуги (сом) <span class="required">*</span></label>
            <input type="number" id="edit-service-price" class="form-control" value="${service.price}" required min="0" step="0.01">
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary btn-cancel-edit">Отмена</button>
        <button type="submit" form="edit-service-form" class="btn btn-primary btn-save-edit">Сохранить изменения</button>
      `,
      onMount: (dialog, close) => {
        dialog.querySelector('.btn-cancel-edit').addEventListener('click', close);
        const editForm = dialog.querySelector('#edit-service-form');

        editForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const service_name = editForm.querySelector('#edit-service-name').value;
          const price = editForm.querySelector('#edit-service-price').value;

          const validation = Validators.service({ service_name, price });
          if (!validation.isValid) {
            Toast.warning(validation.errors[0]);
            return;
          }

          const saveBtn = dialog.querySelector('.btn-save-edit');
          saveBtn.disabled = true;
          saveBtn.classList.add('btn-loading');

          try {
            await store.updateService(serviceId, { service_name, price });
            Toast.success('Услуга успешно обновлена!');
            close();
          } catch (err) {
            Toast.error(err.message, 'Ошибка обновления');
          } finally {
            saveBtn.disabled = false;
            saveBtn.classList.remove('btn-loading');
          }
        });
      }
    });
  }

  async confirmDelete(serviceId) {
    const service = store.getServiceById(serviceId);
    const serviceName = service ? service.service_name : 'услугу';

    const confirmed = await Modal.confirm({
      title: 'Удаление услуги',
      message: `Вы действительно хотите удалить услугу «${serviceName}»?`,
      confirmText: 'Да, удалить'
    });

    if (confirmed) {
      try {
        await store.deleteService(serviceId);
        Toast.success(`Услуга «${serviceName}» удалена`);
      } catch (err) {
        Toast.error(err.message, 'Не удалось удалить');
      }
    }
  }
}
