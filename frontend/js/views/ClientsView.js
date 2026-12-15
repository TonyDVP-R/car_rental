/**
 * ClientsView.js - Раздел управления клиентами компании
 * Профессиональный Enterprise UI без эмодзи со строгими SVG-иконками
 */
import { BaseView } from './BaseView.js';
import { store } from '../store/state.js';
import { Formatters } from '../utils/formatters.js';
import { Validators } from '../utils/validators.js';
import { Toast } from '../components/Toast.js';
import { Modal } from '../components/Modal.js';
import { Pagination } from '../components/Pagination.js';
import { Icons } from '../utils/icons.js';

export class ClientsView extends BaseView {
  constructor() {
    super();
    this.currentSort = null;
    this.currentSearch = '';
  }

  getTemplate() {
    return `
      <!-- Карточки ключевых показателей базы клиентов -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon client-bg">${Icons.users}</div>
          <div class="stat-info">
            <span class="stat-label">Всего клиентов</span>
            <span class="stat-value" id="clients-total-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-up-bg">${Icons.phone}</div>
          <div class="stat-info">
            <span class="stat-label">С подтверждённым телефоном</span>
            <span class="stat-value" id="clients-phone-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-down-bg">${Icons.phoneOff}</div>
          <div class="stat-info">
            <span class="stat-label">Без контактного номера</span>
            <span class="stat-value" id="clients-nophone-stat">0</span>
          </div>
        </div>
      </div>

      <div class="view-grid">
        <!-- Форма регистрации клиента -->
        <div class="card form-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.userPlus}</span>
              <h3>Новый клиент</h3>
            </div>
          </div>
          <div class="card-body">
            <form id="add-client-form" novalidate>
              <div class="form-group">
                <label for="client-name">ФИО клиента <span class="required">*</span></label>
                <input type="text" id="client-name" class="form-control" placeholder="Иванов Иван Иванович" required minlength="6" maxlength="100">
                <small class="form-hint">Минимум 6 символов (ФИО полностью)</small>
              </div>

              <div class="form-group">
                <label for="client-phone">Номер телефона</label>
                <input type="tel" id="client-phone" class="form-control" placeholder="+79991234567" minlength="9" maxlength="13">
                <small class="form-hint">От 9 до 13 символов (например: +79991234567)</small>
              </div>

              <button type="submit" class="btn btn-primary btn-block" id="btn-submit-client">
                ${Icons.plus}
                <span>Зарегистрировать клиента</span>
              </button>
            </form>
          </div>
        </div>

        <!-- База клиентов -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.users}</span>
              <h3>База клиентов</h3>
            </div>
            <div class="card-header-actions">
              <div class="search-box">
                <span class="search-icon">${Icons.search}</span>
                <input type="text" id="search-client-input" placeholder="Поиск по имени или телефону...">
              </div>
            </div>
          </div>

          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="th-sortable" data-sort="name" id="th-client-name">
                      Клиент
                      <span class="sort-icon">${Icons.sortBoth}</span>
                    </th>
                    <th>Контактный телефон</th>
                    <th style="width: 160px; text-align: right;">Действия</th>
                  </tr>
                </thead>
                <tbody id="clients-table-body">
                  <!-- Заполняется динамически -->
                </tbody>
              </table>
            </div>

            <div class="empty-state hidden" id="clients-empty-state">
              ${Icons.inbox}
              <h4>Клиенты не найдены</h4>
              <p>В базе ещё нет зарегистрированных клиентов. Заполните форму слева для добавления.</p>
            </div>

            <div id="clients-pagination-container"></div>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    this.renderTable(store.clients);
    this.updateStats();

    // Загружаем данные для экрана (с учётом пагинации и сортировки)
    this.fetchData();

    // Реактивное обновление при изменении списка клиентов
    this.unsubscribeList.push(
      store.subscribe('clients:changed', (clients) => {
        this.renderTable(clients);
        this.updateStats();
      })
    );

    // Сортировка по имени клиента
    const sortTh = this.container.querySelector('#th-client-name');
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

    // Обработчик серверного поиска с Debounce
    const searchInput = this.container.querySelector('#search-client-input');
    let debounceTimer;
    this.addListener(searchInput, 'input', (e) => {
      clearTimeout(debounceTimer);
      this.currentSearch = e.target.value;
      debounceTimer = setTimeout(() => this.fetchData(), 300);
    });

    // Добавление клиента
    const form = this.container.querySelector('#add-client-form');
    this.addListener(form, 'submit', async (e) => {
      e.preventDefault();
      const full_name = form.querySelector('#client-name').value;
      const phone = form.querySelector('#client-phone').value;

      const validation = Validators.client({ full_name, phone });
      if (!validation.isValid) {
        Toast.warning(validation.errors[0]);
        return;
      }

      const submitBtn = form.querySelector('#btn-submit-client');
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-loading');

      try {
        await store.createClient({ full_name, phone });
        Toast.success(`Клиент ${full_name} успешно зарегистрирован!`);
        form.reset();
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось зарегистрировать');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
      }
    });

    // Клики по кнопкам таблицы
    const tbody = this.container.querySelector('#clients-table-body');
    this.addListener(tbody, 'click', (e) => {
      const editBtn = e.target.closest('[data-action="edit-client"]');
      if (editBtn) {
        const clientId = Number(editBtn.dataset.id);
        this.openEditModal(clientId);
        return;
      }

      const deleteBtn = e.target.closest('[data-action="delete-client"]');
      if (deleteBtn) {
        const clientId = Number(deleteBtn.dataset.id);
        this.confirmDelete(clientId);
      }
    });
  }

  async fetchData(skip = 0) {
    try {
      await store.fetchPage('clients', {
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
    const container = this.container.querySelector('#clients-pagination-container');
    if (!container) return;
    container.innerHTML = '';
    const pag = store.getPagination('clients');
    const el = Pagination.render({
      total: pag.total,
      skip: pag.skip,
      limit: pag.limit,
      onPageChange: (newSkip) => this.fetchData(newSkip)
    });
    container.appendChild(el);
  }

  renderTable(clients) {
    const tbody = this.container.querySelector('#clients-table-body');
    const emptyState = this.container.querySelector('#clients-empty-state');
    if (!tbody || !emptyState) return;

    tbody.innerHTML = '';

    if (!clients || clients.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    clients.forEach(client => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="user-cell">
            <div class="avatar">${Formatters.initials(client.full_name)}</div>
            <div>
              <strong>${Formatters.escape(client.full_name)}</strong>
            </div>
          </div>
        </td>
        <td>
          ${client.phone ? `<a href="tel:${Formatters.escape(client.phone)}" class="phone-link"><span class="phone-icon">${Icons.phone}</span>${Formatters.escape(client.phone)}</a>` : '<span class="text-muted">Не указан</span>'}
        </td>
        <td>
          <div class="cell-actions">
            <button class="btn btn-sm btn-outline-primary" data-action="edit-client" data-id="${client.client_id}" title="Редактировать">
              ${Icons.edit}
              <span>Изменить</span>
            </button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete-client" data-id="${client.client_id}" title="Удалить">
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
    const totalEl = this.container.querySelector('#clients-total-stat');
    const phoneEl = this.container.querySelector('#clients-phone-stat');
    const noPhoneEl = this.container.querySelector('#clients-nophone-stat');

    const pag = store.getPagination('clients');
    if (totalEl) totalEl.textContent = pag.total || store.clients.length;

    const withPhone = store.clients.filter(c => c.phone && c.phone.trim().length > 0).length;
    if (phoneEl) phoneEl.textContent = withPhone;
    if (noPhoneEl) noPhoneEl.textContent = (store.clients.length - withPhone);
  }

  openEditModal(clientId) {
    const client = store.getClientById(clientId);
    if (!client) return;

    Modal.open({
      title: `Редактирование: ${client.full_name}`,
      content: `
        <form id="edit-client-form" novalidate>
          <div class="form-group">
            <label for="edit-client-name">ФИО клиента <span class="required">*</span></label>
            <input type="text" id="edit-client-name" class="form-control" value="${Formatters.escape(client.full_name)}" required minlength="6" maxlength="100">
            <small class="form-hint">Минимум 6 символов</small>
          </div>
          <div class="form-group">
            <label for="edit-client-phone">Номер телефона</label>
            <input type="tel" id="edit-client-phone" class="form-control" value="${Formatters.escape(client.phone || '')}" minlength="9" maxlength="13">
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary btn-cancel-edit">Отмена</button>
        <button type="submit" form="edit-client-form" class="btn btn-primary btn-save-edit">Сохранить изменения</button>
      `,
      onMount: (dialog, close) => {
        dialog.querySelector('.btn-cancel-edit').addEventListener('click', close);
        const editForm = dialog.querySelector('#edit-client-form');

        editForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const full_name = editForm.querySelector('#edit-client-name').value;
          const phone = editForm.querySelector('#edit-client-phone').value;

          const validation = Validators.client({ full_name, phone });
          if (!validation.isValid) {
            Toast.warning(validation.errors[0]);
            return;
          }

          const saveBtn = dialog.querySelector('.btn-save-edit');
          saveBtn.disabled = true;
          saveBtn.classList.add('btn-loading');

          try {
            await store.updateClient(clientId, { full_name, phone });
            Toast.success('Данные клиента успешно обновлены!');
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

  async confirmDelete(clientId) {
    const client = store.getClientById(clientId);
    const clientName = client ? client.full_name : 'клиента';

    const confirmed = await Modal.confirm({
      title: 'Удаление клиента',
      message: `Вы действительно хотите удалить клиента «${clientName}»? Все связанные договоры аренды станут недоступны.`,
      confirmText: 'Удалить клиента'
    });

    if (confirmed) {
      try {
        await store.deleteClient(clientId);
        Toast.success(`Клиент «${clientName}» удалён из базы`);
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось удалить');
      }
    }
  }
}
