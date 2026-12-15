/**
 * EmployeesView.js - Раздел управления сотрудниками компании (k_employees)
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

export class EmployeesView extends BaseView {
  constructor() {
    super();
    this.currentSort = null;
    this.currentSearch = '';
  }

  getTemplate() {
    return `
      <!-- Карточки ключевых показателей штата сотрудников -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon employee-bg">${Icons.briefcase}</div>
          <div class="stat-info">
            <span class="stat-label">Всего сотрудников</span>
            <span class="stat-value" id="employees-total-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-up-bg">${Icons.phone}</div>
          <div class="stat-info">
            <span class="stat-label">Контактная связь</span>
            <span class="stat-value" id="employees-phone-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: #f0fdf4; color: #16a34a; border-color: #dcfce7;">${Icons.award}</div>
          <div class="stat-info">
            <span class="stat-label">Средний стаж</span>
            <span class="stat-value" id="employees-avg-exp-stat">0 лет</span>
          </div>
        </div>
      </div>

      <div class="view-grid">
        <!-- Форма добавления нового сотрудника -->
        <div class="card form-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.userPlus}</span>
              <h3>Новый сотрудник</h3>
            </div>
          </div>
          <div class="card-body">
            <form id="add-employee-form" novalidate>
              <div class="form-group">
                <label for="emp-name">ФИО сотрудника <span class="required">*</span></label>
                <input type="text" id="emp-name" class="form-control" placeholder="Алиев Азамат Эркинович" required minlength="2" maxlength="70">
                <small class="form-hint">От 2 до 70 символов</small>
              </div>

              <div class="form-group">
                <label for="emp-phone">Номер телефона <span class="required">*</span></label>
                <input type="tel" id="emp-phone" class="form-control" placeholder="+996555123456" required minlength="9" maxlength="13">
                <small class="form-hint">От 9 до 13 символов (например: +996555123456)</small>
              </div>

              <div class="form-group">
                <label for="emp-adress">Адрес проживания <span class="required">*</span></label>
                <input type="text" id="emp-adress" class="form-control" placeholder="г. Бишкек, ул. Киевская, 45" required minlength="2" maxlength="100">
                <small class="form-hint">От 2 до 100 символов</small>
              </div>

              <div class="form-row">
                <div class="form-group col-6">
                  <label for="emp-idnum">ИНН / Код <span class="required">*</span></label>
                  <input type="number" id="emp-idnum" class="form-control" placeholder="10405199000123" required min="1" step="1">
                  <small class="form-hint">Положительное целое число</small>
                </div>

                <div class="form-group col-6">
                  <label for="emp-experience">Стаж (лет) <span class="required">*</span></label>
                  <input type="number" id="emp-experience" class="form-control" placeholder="3" value="0" required min="0" max="70" step="1">
                  <small class="form-hint">Полных лет (0–70)</small>
                </div>
              </div>

              <button type="submit" class="btn btn-primary btn-block" id="btn-submit-employee">
                ${Icons.plus}
                <span>Добавить в штат</span>
              </button>
            </form>
          </div>
        </div>

        <!-- База сотрудников -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.briefcase}</span>
              <h3>Штат сотрудников</h3>
            </div>
            <div class="card-header-actions">
              <div class="search-box">
                <span class="search-icon">${Icons.search}</span>
                <input type="text" id="search-employee-input" placeholder="Поиск по имени, телефону, адресу, ИНН...">
              </div>
            </div>
          </div>

          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="th-sortable" data-sort="name" id="th-employee-name">
                      Сотрудник
                      <span class="sort-icon">${Icons.sortBoth}</span>
                    </th>
                    <th>Телефон</th>
                    <th>Адрес</th>
                    <th>Стаж</th>
                    <th>ИНН / Код</th>
                    <th style="width: 160px; text-align: right;">Действия</th>
                  </tr>
                </thead>
                <tbody id="employees-table-body">
                  <!-- Заполняется динамически -->
                </tbody>
              </table>
            </div>

            <div class="empty-state hidden" id="employees-empty-state">
              ${Icons.inbox}
              <h4>Сотрудники не найдены</h4>
              <p>В штате компании пока нет зарегистрированных сотрудников. Заполните форму слева для добавления.</p>
            </div>

            <div id="employees-pagination-container"></div>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    this.renderTable(store.employees);
    this.updateStats();

    // Загружаем данные для экрана (с учётом пагинации и сортировки)
    this.fetchData();

    // Реактивное обновление при изменении списка сотрудников
    this.unsubscribeList.push(
      store.subscribe('employees:changed', (employees) => {
        this.renderTable(employees);
        this.updateStats();
      })
    );

    // Сортировка по имени сотрудника
    const sortTh = this.container.querySelector('#th-employee-name');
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

    // Поиск с Debounce
    const searchInput = this.container.querySelector('#search-employee-input');
    let debounceTimer;
    this.addListener(searchInput, 'input', (e) => {
      clearTimeout(debounceTimer);
      this.currentSearch = e.target.value;
      debounceTimer = setTimeout(() => this.fetchData(), 300);
    });

    // Добавление сотрудника
    const form = this.container.querySelector('#add-employee-form');
    this.addListener(form, 'submit', async (e) => {
      e.preventDefault();
      const full_name = form.querySelector('#emp-name').value;
      const phone_number = form.querySelector('#emp-phone').value;
      const adress = form.querySelector('#emp-adress').value;
      const identification_number = form.querySelector('#emp-idnum').value;
      const experience_years = form.querySelector('#emp-experience').value;

      const payload = {
        full_name,
        phone_number,
        adress,
        identification_number,
        experience_years
      };

      const validation = Validators.employee(payload);
      if (!validation.isValid) {
        Toast.warning(validation.errors[0]);
        return;
      }

      const submitBtn = form.querySelector('#btn-submit-employee');
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-loading');

      try {
        await store.createEmployee(payload);
        Toast.success(`Сотрудник ${full_name} успешно добавлен в штат!`);
        form.reset();
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось добавить сотрудника');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
      }
    });

    // Клики по кнопкам таблицы
    const tbody = this.container.querySelector('#employees-table-body');
    this.addListener(tbody, 'click', (e) => {
      const editBtn = e.target.closest('[data-action="edit-employee"]');
      if (editBtn) {
        const empId = Number(editBtn.dataset.id);
        this.openEditModal(empId);
        return;
      }

      const deleteBtn = e.target.closest('[data-action="delete-employee"]');
      if (deleteBtn) {
        const empId = Number(deleteBtn.dataset.id);
        this.confirmDelete(empId);
      }
    });
  }

  async fetchData(skip = 0) {
    try {
      await store.fetchPage('employees', {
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
    const container = this.container.querySelector('#employees-pagination-container');
    if (!container) return;
    container.innerHTML = '';
    const pag = store.getPagination('employees');
    const el = Pagination.render({
      total: pag.total,
      skip: pag.skip,
      limit: pag.limit,
      onPageChange: (newSkip) => this.fetchData(newSkip)
    });
    container.appendChild(el);
  }

  renderTable(employees) {
    const tbody = this.container.querySelector('#employees-table-body');
    const emptyState = this.container.querySelector('#employees-empty-state');
    if (!tbody || !emptyState) return;

    tbody.innerHTML = '';

    if (!employees || employees.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    employees.forEach(emp => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div class="user-cell">
            <div class="avatar" style="background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%); color: #ffffff;">
              ${Formatters.initials(emp.full_name)}
            </div>
            <div>
              <strong>${Formatters.escape(emp.full_name)}</strong>
            </div>
          </div>
        </td>
        <td>
          <a href="tel:${Formatters.escape(emp.phone_number)}" class="phone-link">
            <span class="phone-icon">${Icons.phone}</span>
            ${Formatters.escape(emp.phone_number)}
          </a>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px; color: var(--text-secondary); font-size: 0.875rem;">
            <span style="display: inline-flex; color: var(--text-muted);">${Icons.mapPin}</span>
            <span>${Formatters.escape(emp.adress)}</span>
          </div>
        </td>
        <td>
          <span class="badge badge-info" style="display: inline-flex; align-items: center; gap: 4px;">
            ${Icons.award}
            <span>${Formatters.yearsPlural(emp.experience_years)}</span>
          </span>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="display: inline-flex; color: var(--primary);">${Icons.idCard}</span>
            <code style="font-size: 0.8125rem; font-weight: 600; color: var(--text-main);">${Formatters.escape(String(emp.identification_number))}</code>
          </div>
        </td>
        <td>
          <div class="cell-actions">
            <button class="btn btn-sm btn-outline-primary" data-action="edit-employee" data-id="${emp.id}" title="Редактировать">
              ${Icons.edit}
              <span>Изменить</span>
            </button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete-employee" data-id="${emp.id}" title="Удалить">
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
    const totalEl = this.container.querySelector('#employees-total-stat');
    const phoneEl = this.container.querySelector('#employees-phone-stat');
    const avgExpEl = this.container.querySelector('#employees-avg-exp-stat');

    const pag = store.getPagination('employees');
    if (totalEl) totalEl.textContent = pag.total || store.employees.length;

    const withPhone = store.employees.filter(e => e.phone_number && e.phone_number.trim().length > 0).length;
    if (phoneEl) phoneEl.textContent = withPhone;

    if (avgExpEl) {
      if (store.employees.length === 0) {
        avgExpEl.textContent = '0 лет';
      } else {
        const sumExp = store.employees.reduce((sum, e) => sum + (Number(e.experience_years) || 0), 0);
        const avg = sumExp / store.employees.length;
        avgExpEl.textContent = Number.isInteger(avg)
          ? Formatters.yearsPlural(avg)
          : `${avg.toFixed(1)} г.`;
      }
    }
  }

  openEditModal(employeeId) {
    const emp = store.getEmployeeById(employeeId);
    if (!emp) return;

    Modal.open({
      title: `Редактирование: ${emp.full_name}`,
      content: `
        <form id="edit-employee-form" novalidate>
          <div class="form-group">
            <label for="edit-emp-name">ФИО сотрудника <span class="required">*</span></label>
            <input type="text" id="edit-emp-name" class="form-control" value="${Formatters.escape(emp.full_name)}" required minlength="2" maxlength="70">
          </div>
          <div class="form-group">
            <label for="edit-emp-phone">Номер телефона <span class="required">*</span></label>
            <input type="tel" id="edit-emp-phone" class="form-control" value="${Formatters.escape(emp.phone_number)}" required minlength="9" maxlength="13">
          </div>
          <div class="form-group">
            <label for="edit-emp-adress">Адрес проживания <span class="required">*</span></label>
            <input type="text" id="edit-emp-adress" class="form-control" value="${Formatters.escape(emp.adress)}" required minlength="2" maxlength="100">
          </div>
          <div class="form-row">
            <div class="form-group col-6">
              <label for="edit-emp-idnum">Идентификационный номер <span class="required">*</span></label>
              <input type="number" id="edit-emp-idnum" class="form-control" value="${emp.identification_number}" required min="1" step="1">
            </div>
            <div class="form-group col-6">
              <label for="edit-emp-experience">Стаж (лет) <span class="required">*</span></label>
              <input type="number" id="edit-emp-experience" class="form-control" value="${emp.experience_years ?? 0}" required min="0" max="70" step="1">
            </div>
          </div>
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary btn-cancel-edit">Отмена</button>
        <button type="submit" form="edit-employee-form" class="btn btn-primary btn-save-edit">Сохранить изменения</button>
      `,
      onMount: (dialog, close) => {
        dialog.querySelector('.btn-cancel-edit').addEventListener('click', close);
        const form = dialog.querySelector('#edit-employee-form');

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const full_name = form.querySelector('#edit-emp-name').value;
          const phone_number = form.querySelector('#edit-emp-phone').value;
          const adress = form.querySelector('#edit-emp-adress').value;
          const identification_number = form.querySelector('#edit-emp-idnum').value;
          const experience_years = form.querySelector('#edit-emp-experience').value;

          const payload = { full_name, phone_number, adress, identification_number, experience_years };
          const validation = Validators.employee(payload);
          if (!validation.isValid) {
            Toast.warning(validation.errors[0]);
            return;
          }

          const saveBtn = dialog.querySelector('.btn-save-edit');
          saveBtn.disabled = true;
          saveBtn.classList.add('btn-loading');

          try {
            await store.updateEmployee(emp.id, payload);
            Toast.success(`Данные сотрудника ${full_name} успешно сохранены!`);
            this.fetchData();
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

  async confirmDelete(employeeId) {
    const emp = store.getEmployeeById(employeeId);
    const name = emp ? emp.full_name : 'сотрудника';

    const confirmed = await Modal.confirm({
      title: 'Удаление сотрудника',
      message: `Вы уверены, что хотите удалить сотрудника «${name}»? Привязанные к нему договоры аренды сохранятся, но отметка ответственного менеджера будет снята.`,
      confirmText: 'Да, удалить'
    });

    if (confirmed) {
      try {
        await store.deleteEmployee(employeeId);
        Toast.success(`Сотрудник ${name} удалён`);
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось удалить сотрудника');
      }
    }
  }
}
