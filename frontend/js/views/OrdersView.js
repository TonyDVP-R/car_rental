/**
 * OrdersView.js - Раздел оформления аренды и журнала заказов
 */
import { BaseView } from './BaseView.js';
import { store } from '../store/state.js';
import { Formatters } from '../utils/formatters.js';
import { Validators } from '../utils/validators.js';
import { RentalCalculator } from '../components/Calculator.js';
import { Toast } from '../components/Toast.js';
import { Modal } from '../components/Modal.js';
import { Pagination } from '../components/Pagination.js';
import { Icons } from '../utils/icons.js';

export class OrdersView extends BaseView {
  constructor() {
    super();
    this.currentSort = null;
    this.currentSearch = '';
    this.filterStartDate = '';
    this.filterEndDate = '';
  }

  getTemplate() {
    return `
      <!-- Статистика заказов -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon car-bg">${Icons.clipboardList}</div>
          <div class="stat-info">
            <span class="stat-label">Всего заказов</span>
            <span class="stat-value" id="orders-total-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon price-bg">${Icons.currency}</div>
          <div class="stat-info">
            <span class="stat-label">Общая сумма</span>
            <span class="stat-value" id="orders-revenue-stat">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%); color: #15803d;">${Icons.checkCircle}</div>
          <div class="stat-info">
            <span class="stat-label">Активные сейчас</span>
            <span class="stat-value" id="orders-active-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%); color: #64748b;">${Icons.clock}</div>
          <div class="stat-info">
            <span class="stat-label">Завершённые</span>
            <span class="stat-value" id="orders-completed-stat">0</span>
          </div>
        </div>
      </div>

      <!-- Оформление нового заказа -->
      <div class="card order-creation-card">
        <div class="card-header">
          <div class="card-header-title">
            <span class="header-icon">${Icons.fileText}</span>
            <h3>Оформление нового договора аренды</h3>
          </div>
        </div>

        <div class="card-body">
          <form id="create-order-form" novalidate>
            <div class="order-form-grid">
              
              <!-- Левая часть: параметры договора -->
              <div class="order-form-fields">
                <div class="form-row">
                  <div class="form-group col-6">
                    <label for="order-client-select">Клиент <span class="required">*</span></label>
                    <select id="order-client-select" class="form-control" required>
                      <option value="">-- Выберите клиента --</option>
                    </select>
                  </div>

                  <div class="form-group col-6">
                    <label for="order-car-select">Автомобиль <span class="required">*</span></label>
                    <select id="order-car-select" class="form-control" required>
                      <option value="">-- Выберите автомобиль --</option>
                    </select>
                  </div>
                </div>

                <div class="form-row">
                  <div class="form-group col-6">
                    <label for="order-start-date">Дата начала аренды <span class="required">*</span></label>
                    <input type="date" id="order-start-date" class="form-control" required>
                  </div>

                  <div class="form-group col-6">
                    <label for="order-end-date">Дата окончания аренды <span class="required">*</span></label>
                    <input type="date" id="order-end-date" class="form-control" required>
                  </div>
                </div>

                <div class="form-group">
                  <label for="order-employee-select">Ответственный менеджер / Сотрудник</label>
                  <select id="order-employee-select" class="form-control">
                    <option value="">-- Без назначения (необязательно) --</option>
                  </select>
                  <small class="form-hint">Сотрудник компании, ответственный за оформление и выдачу авто</small>
                </div>

                <div class="form-group">
                  <label class="section-label">Дополнительные услуги и опции</label>
                  <div class="services-checkbox-container" id="order-services-container">
                    <div class="text-muted text-sm" style="padding: 6px;">Загрузка услуг...</div>
                  </div>
                </div>
              </div>

              <!-- Правая часть: Калькулятор стоимости -->
              <div class="order-calculator-card">
                <div class="calc-header">
                  <span class="calc-icon">${Icons.calculator}</span>
                  <h4>Расчёт стоимости аренды</h4>
                </div>

                <div class="calc-details">
                  <div class="calc-row">
                    <span class="calc-label">Автомобиль:</span>
                    <span class="calc-value" id="calc-car-name">—</span>
                  </div>
                  <div class="calc-row">
                    <span class="calc-label">Тариф:</span>
                    <span class="calc-value" id="calc-car-rate">0 сом / сут.</span>
                  </div>
                  <div class="calc-row">
                    <span class="calc-label">Период:</span>
                    <span class="calc-value" id="calc-duration">0 дней</span>
                  </div>
                  <div class="calc-row calc-subtotal">
                    <span class="calc-label">Стоимость проката авто:</span>
                    <span class="calc-value" id="calc-car-subtotal">0 сом</span>
                  </div>

                  <div class="calc-divider"></div>

                  <div class="calc-row">
                    <span class="calc-label">Дополнительные услуги:</span>
                    <span class="calc-value" id="calc-services-count">0 шт.</span>
                  </div>
                  <div class="calc-row calc-subtotal">
                    <span class="calc-label">Сумма услуг:</span>
                    <span class="calc-value" id="calc-services-subtotal">0 сом</span>
                  </div>

                  <div class="calc-total-box">
                    <span class="calc-total-label">ИТОГО К ОПЛАТЕ:</span>
                    <span class="calc-total-value" id="calc-total-price">0 сом</span>
                  </div>
                </div>

                <button type="submit" class="btn btn-success btn-block btn-lg" id="btn-submit-order">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="icon">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span>Подтвердить и создать заказ</span>
                </button>
              </div>

            </div>
          </form>
        </div>
      </div>

      <!-- Журнал оформленных заказов -->
      <div class="card list-card mt-4">
        <div class="card-header">
          <div class="card-header-title">
            <span class="header-icon">${Icons.clipboardList}</span>
            <h3>Журнал заказов и аренды</h3>
          </div>
          <div class="card-header-actions" style="display: flex; align-items: center; gap: 12px;">
            <div class="search-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="search-icon">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input type="text" id="search-orders-input" placeholder="Поиск по клиенту, авто...">
            </div>
            <span class="badge badge-info" id="orders-count-badge">0 заказов</span>
          </div>
        </div>

        <!-- Панель фильтрации по датам -->
        <div class="table-filter-bar">
          <div class="date-filter-group">
            <label for="filter-order-start">Дата начала:</label>
            <input type="date" id="filter-order-start" class="form-control">

            <label for="filter-order-end" style="margin-left: 8px;">Дата окончания:</label>
            <input type="date" id="filter-order-end" class="form-control">

            <button type="button" class="btn btn-sm btn-secondary" id="btn-clear-date-filter" title="Сбросить даты">
              ${Icons.x} Сбросить фильтр
            </button>
          </div>
        </div>

        <div class="card-body no-padding">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Клиент</th>
                  <th>Автомобиль</th>
                  <th class="th-sortable" data-sort="date" id="th-order-date">
                    Период аренды
                    <span class="sort-icon">${Icons.sortBoth}</span>
                  </th>
                  <th>Выбранные услуги</th>
                  <th>Итоговая сумма</th>
                  <th style="width: 100px;">Статус</th>
                  <th style="width: 90px; text-align: right;">Действия</th>
                </tr>
              </thead>
              <tbody id="orders-table-body">
                <!-- Заполняется динамически -->
              </tbody>
            </table>
          </div>

          <div class="empty-state hidden" id="orders-empty-state">
            <div class="empty-icon">${Icons.inbox}</div>
            <h4>Заказов не найдено</h4>
            <p>Оформите договор аренды с помощью формы выше или измените параметры поиска.</p>
          </div>

          <div id="orders-pagination-container"></div>
        </div>
      </div>
    `;
  }

  mount() {
    this.initDates();
    this.populateSelectors();
    this.renderTable(store.orders);
    this.recalculate();
    this.updateStats();

    // Загружаем данные для экрана (с учётом пагинации и сортировки)
    this.fetchData();

    // Реактивная подписка на изменения данных в Store
    this.unsubscribeList.push(
      store.subscribe('orders:changed', (orders) => {
        this.renderTable(orders);
        this.updateStats();
      }),
      store.subscribe('cars:changed', () => {
        this.populateSelectors();
        this.renderTable(store.orders);
        this.updateStats();
      }),
      store.subscribe('clients:changed', () => {
        this.populateSelectors();
        this.renderTable(store.orders);
        this.updateStats();
      }),
      store.subscribe('employees:changed', () => {
        this.populateSelectors();
        this.renderTable(store.orders);
      }),
      store.subscribe('services:changed', () => {
        this.populateSelectors();
        this.renderTable(store.orders);
      })
    );

    // События пересчёта стоимости
    const carSelect = this.container.querySelector('#order-car-select');
    const startInput = this.container.querySelector('#order-start-date');
    const endInput = this.container.querySelector('#order-end-date');

    this.addListener(carSelect, 'change', () => this.recalculate());
    this.addListener(startInput, 'change', () => {
      endInput.min = startInput.value;
      if (endInput.value <= startInput.value) {
        const next = new Date(startInput.value);
        next.setDate(next.getDate() + 1);
        endInput.value = next.toISOString().split('T')[0];
      }
      this.recalculate();
    });
    this.addListener(endInput, 'change', () => this.recalculate());

    // Сортировка по дате начала заказа
    const sortTh = this.container.querySelector('#th-order-date');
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

    // Фильтр дат
    const filterStart = this.container.querySelector('#filter-order-start');
    const filterEnd = this.container.querySelector('#filter-order-end');
    const clearFilterBtn = this.container.querySelector('#btn-clear-date-filter');

    this.addListener(filterStart, 'change', (e) => {
      this.filterStartDate = e.target.value;
      this.fetchData();
    });

    this.addListener(filterEnd, 'change', (e) => {
      this.filterEndDate = e.target.value;
      this.fetchData();
    });

    this.addListener(clearFilterBtn, 'click', () => {
      filterStart.value = '';
      filterEnd.value = '';
      this.filterStartDate = '';
      this.filterEndDate = '';
      this.fetchData();
    });

    // Поиск по заказам через сервер с Debounce
    const searchInput = this.container.querySelector('#search-orders-input');
    let debounceTimer;
    this.addListener(searchInput, 'input', (e) => {
      clearTimeout(debounceTimer);
      this.currentSearch = e.target.value;
      debounceTimer = setTimeout(() => this.fetchData(), 300);
    });

    // Отправка формы создания заказа
    const form = this.container.querySelector('#create-order-form');
    this.addListener(form, 'submit', async (e) => {
      e.preventDefault();

      const k_client_client_id = form.querySelector('#order-client-select').value;
      const k_car_car_id = form.querySelector('#order-car-select').value;
      const employeeVal = form.querySelector('#order-employee-select')?.value;
      const k_employees_employee_id = employeeVal ? Number(employeeVal) : null;
      const start_date = form.querySelector('#order-start-date').value;
      const end_date = form.querySelector('#order-end-date').value;

      const selectedCheckboxes = this.container.querySelectorAll('#order-services-container input[type="checkbox"]:checked');
      const service_ids = Array.from(selectedCheckboxes).map(cb => Number(cb.value));

      const payload = {
        k_client_client_id,
        k_car_car_id,
        k_employees_employee_id,
        start_date,
        end_date,
        service_ids
      };

      const validation = Validators.order(payload);
      if (!validation.isValid) {
        Toast.warning(validation.errors[0]);
        return;
      }

      const submitBtn = form.querySelector('#btn-submit-order');
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-loading');

      try {
        const created = await store.createOrder(payload);
        Toast.success(`Заказ #${created.order_id || ''} успешно оформлен!`);

        // Сброс формы
        form.querySelector('#order-client-select').value = '';
        form.querySelector('#order-car-select').value = '';
        const empSelect = form.querySelector('#order-employee-select');
        if (empSelect) empSelect.value = '';
        this.container.querySelectorAll('#order-services-container input[type="checkbox"]').forEach(cb => cb.checked = false);
        this.initDates();
        this.recalculate();
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось создать заказ');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
      }
    });

    // Клики по кнопке удаления заказа
    const tbody = this.container.querySelector('#orders-table-body');
    this.addListener(tbody, 'click', (e) => {
      const deleteBtn = e.target.closest('[data-action="delete-order"]');
      if (deleteBtn) {
        const orderId = Number(deleteBtn.dataset.id);
        this.confirmDelete(orderId);
      }
    });
  }

  async fetchData(skip = 0) {
    try {
      await store.fetchPage('orders', {
        search: this.currentSearch || undefined,
        sort: this.currentSort || undefined,
        start_date: this.filterStartDate || undefined,
        end_date: this.filterEndDate || undefined,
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
    const container = this.container.querySelector('#orders-pagination-container');
    if (!container) return;
    container.innerHTML = '';
    const pag = store.getPagination('orders');
    const el = Pagination.render({
      total: pag.total,
      skip: pag.skip,
      limit: pag.limit,
      onPageChange: (newSkip) => this.fetchData(newSkip)
    });
    container.appendChild(el);
  }

  initDates() {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const startInput = this.container.querySelector('#order-start-date');
    const endInput = this.container.querySelector('#order-end-date');

    if (startInput && endInput) {
      startInput.min = todayStr;
      startInput.value = todayStr;
      endInput.min = tomorrowStr;
      endInput.value = tomorrowStr;
    }
  }

  populateSelectors() {
    const clientSelect = this.container.querySelector('#order-client-select');
    const carSelect = this.container.querySelector('#order-car-select');
    const employeeSelect = this.container.querySelector('#order-employee-select');
    const servicesContainer = this.container.querySelector('#order-services-container');

    if (!clientSelect || !carSelect || !servicesContainer) return;

    const prevClient = clientSelect.value;
    const prevCar = carSelect.value;
    const prevEmployee = employeeSelect ? employeeSelect.value : '';

    // Селект клиентов
    clientSelect.innerHTML = '<option value="">-- Выберите клиента --</option>';
    store.clients.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c.client_id;
      opt.textContent = `${c.full_name} (${c.phone || 'нет тел.'})`;
      clientSelect.appendChild(opt);
    });
    if (prevClient) clientSelect.value = prevClient;

    // Селект автомобилей
    carSelect.innerHTML = '<option value="">-- Выберите автомобиль --</option>';
    store.cars.forEach(car => {
      const opt = document.createElement('option');
      opt.value = car.car_id;
      const plate = car.license_plate ? ` [${car.license_plate}]` : '';
      opt.textContent = `${car.brand} ${car.model}${plate} — ${Formatters.currency(car.price_per_day)}/сут.`;
      carSelect.appendChild(opt);
    });
    if (prevCar) carSelect.value = prevCar;

    // Селект сотрудников
    if (employeeSelect) {
      employeeSelect.innerHTML = '<option value="">-- Без назначения (необязательно) --</option>';
      store.employees.forEach(emp => {
        const opt = document.createElement('option');
        opt.value = emp.id;
        opt.textContent = `${emp.full_name} (${emp.phone_number})`;
        employeeSelect.appendChild(opt);
      });
      if (prevEmployee) employeeSelect.value = prevEmployee;
    }

    // Чекбоксы дополнительных услуг
    if (!store.services || store.services.length === 0) {
      servicesContainer.innerHTML = '<div class="text-muted text-sm" style="padding: 6px;">Нет доступных дополнительных услуг</div>';
    } else {
      servicesContainer.innerHTML = '';
      store.services.forEach(serv => {
        const item = document.createElement('label');
        item.className = 'service-checkbox-item';
        item.innerHTML = `
          <input type="checkbox" value="${serv.service_id}" data-price="${serv.price}">
          <div class="service-item-label">
            <span class="service-item-name">${Formatters.escape(serv.service_name)}</span>
            <span class="service-item-price">+${Formatters.currency(serv.price)}</span>
          </div>
        `;

        item.querySelector('input').addEventListener('change', () => this.recalculate());
        servicesContainer.appendChild(item);
      });
    }
  }

  recalculate() {
    const carSelect = this.container.querySelector('#order-car-select');
    const startDateInput = this.container.querySelector('#order-start-date');
    const endDateInput = this.container.querySelector('#order-end-date');

    const carId = carSelect ? Number(carSelect.value) : null;
    const car = carId ? store.getCarById(carId) : null;

    const selectedCheckboxes = this.container.querySelectorAll('#order-services-container input[type="checkbox"]:checked');
    const selectedServices = Array.from(selectedCheckboxes)
      .map(cb => store.getServiceById(cb.value))
      .filter(Boolean);

    const calcResult = RentalCalculator.calculate({
      car,
      startDate: startDateInput ? startDateInput.value : '',
      endDate: endDateInput ? endDateInput.value : '',
      services: selectedServices
    });

    // Обновляем панель калькулятора
    const carNameEl = this.container.querySelector('#calc-car-name');
    const carRateEl = this.container.querySelector('#calc-car-rate');
    const durationEl = this.container.querySelector('#calc-duration');
    const carSubtotalEl = this.container.querySelector('#calc-car-subtotal');
    const servicesCountEl = this.container.querySelector('#calc-services-count');
    const servicesSubtotalEl = this.container.querySelector('#calc-services-subtotal');
    const totalPriceEl = this.container.querySelector('#calc-total-price');

    if (carNameEl) carNameEl.textContent = car ? `${car.brand} ${car.model}` : '—';
    if (carRateEl) carRateEl.textContent = calcResult.formatted.carRate;
    if (durationEl) {
      durationEl.textContent = calcResult.formatted.duration;
      durationEl.style.color = calcResult.periodError ? 'var(--danger)' : '';
    }
    if (carSubtotalEl) carSubtotalEl.textContent = calcResult.formatted.carSubtotal;
    if (servicesCountEl) servicesCountEl.textContent = calcResult.formatted.servicesCount;
    if (servicesSubtotalEl) servicesSubtotalEl.textContent = calcResult.formatted.servicesSubtotal;
    if (totalPriceEl) totalPriceEl.textContent = calcResult.formatted.totalPrice;
  }

  renderTable(orders) {
    const tbody = this.container.querySelector('#orders-table-body');
    const emptyState = this.container.querySelector('#orders-empty-state');
    const countBadge = this.container.querySelector('#orders-count-badge');

    if (!tbody || !emptyState) return;

    tbody.innerHTML = '';
    const pag = store.getPagination('orders');
    const totalCount = pag.total || (orders ? orders.length : 0);
    if (countBadge) countBadge.textContent = `${totalCount} заказов`;

    if (!orders || orders.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    const today = new Date().toISOString().split('T')[0];

    orders.forEach(order => {
      const client = order.client || store.getClientById(order.k_client_client_id);
      const car = order.car || store.getCarById(order.k_car_car_id);
      const employee = order.employee || (order.k_employees_employee_id ? store.getEmployeeById(order.k_employees_employee_id) : null);

      const clientName = client ? client.full_name : `Клиент #${order.k_client_client_id}`;
      const clientPhone = client ? client.phone : '';
      const employeeName = employee ? employee.full_name : null;
      const carName = car ? `${car.brand} ${car.model}` : `Автомобиль #${order.k_car_car_id}`;

      const startDate = new Date(order.start_date);
      const endDate = new Date(order.end_date);
      const days = Math.max(1, Math.round((endDate - startDate) / (1000 * 3600 * 24)));

      const totalPrice = order.total_price != null ? Number(order.total_price) : 0;

      // Бейджи выбранных услуг
      let servicesHtml = '<span class="text-muted">Нет</span>';
      const orderServices = (order.services && order.services.length > 0)
        ? order.services
        : (order.service_ids || []).map(sId => store.getServiceById(sId) || { service_id: sId, service_name: `Услуга #${sId}` });

      if (orderServices.length > 0) {
        const badges = orderServices.map(s => {
          const name = s.service_name || `Услуга #${s.service_id}`;
          return `<span class="badge badge-info">${Formatters.escape(name)}</span>`;
        });
        servicesHtml = `<div class="services-tags-list">${badges.join(' ')}</div>`;
      }

      // Статус
      let statusBadge = '<span class="badge badge-success"><span class="badge-dot"></span>Активен</span>';
      if (order.end_date < today) {
        statusBadge = '<span class="badge badge-secondary"><span class="badge-dot"></span>Завершён</span>';
      } else if (order.start_date > today) {
        statusBadge = '<span class="badge badge-warning"><span class="badge-dot"></span>Ожидает</span>';
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <strong>${Formatters.escape(clientName)}</strong>
          ${clientPhone ? `<br><small class="text-muted">${Formatters.escape(clientPhone)}</small>` : ''}
          ${employeeName ? `<br><small style="color: var(--primary); display: inline-flex; align-items: center; gap: 4px; margin-top: 3px; font-weight: 500;">${Icons.briefcase} ${Formatters.escape(employeeName)}</small>` : ''}
        </td>
        <td>
          <strong>${Formatters.escape(carName)}</strong>
        </td>
        <td>
          <div>${Formatters.date(order.start_date)} — ${Formatters.date(order.end_date)}</div>
          <small class="text-muted">${Formatters.daysPlural(days)} (№ ${order.order_id})</small>
        </td>
        <td>${servicesHtml}</td>
        <td><strong class="price-tag" style="color: var(--primary); font-size: 1rem;">${Formatters.currency(totalPrice)}</strong></td>
        <td>${statusBadge}</td>
        <td>
          <div class="cell-actions">
            <button class="btn btn-sm btn-outline-danger" data-action="delete-order" data-id="${order.order_id}" title="Удалить заказ">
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
    const totalEl = this.container.querySelector('#orders-total-stat');
    const revenueEl = this.container.querySelector('#orders-revenue-stat');
    const activeEl = this.container.querySelector('#orders-active-stat');
    const completedEl = this.container.querySelector('#orders-completed-stat');

    const pag = store.getPagination('orders');
    if (totalEl) totalEl.textContent = pag.total || store.orders.length;

    const today = new Date().toISOString().split('T')[0];
    let totalRevenue = 0;
    let activeCount = 0;
    let completedCount = 0;

    store.orders.forEach(order => {
      const price = Number(order.total_price) || 0;
      totalRevenue += price;
      if (order.end_date < today) {
        completedCount++;
      } else {
        activeCount++;
      }
    });

    if (revenueEl) revenueEl.textContent = Formatters.currency(totalRevenue);
    if (activeEl) activeEl.textContent = activeCount;
    if (completedEl) completedEl.textContent = completedCount;
  }

  async confirmDelete(orderId) {
    const confirmed = await Modal.confirm({
      title: 'Удаление договора',
      message: `Вы действительно хотите удалить договор аренды № ${orderId}? Это действие нельзя отменить.`,
      confirmText: 'Да, удалить договор'
    });

    if (confirmed) {
      try {
        await store.deleteOrder(orderId);
        Toast.success(`Договор аренды № ${orderId} успешно удалён`);
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось удалить заказ');
      }
    }
  }
}
