/**
 * ReportsView.js - Раздел сводной аналитики и отчётности
 * Профессиональный Enterprise UI без эмодзи со строгими SVG-иконками
 */
import { BaseView } from './BaseView.js';
import { OrdersApi } from '../api/orders.js';
import { CarsApi } from '../api/cars.js';
import { ClientsApi } from '../api/clients.js';
import { EmployeesApi } from '../api/employees.js';
import { ServicesApi } from '../api/services.js';
import { Formatters } from '../utils/formatters.js';
import { Toast } from '../components/Toast.js';
import { Icons } from '../utils/icons.js';

export class ReportsView extends BaseView {
  constructor() {
    super();
    this.allOrders = [];
    this.allCars = [];
    this.allClients = [];
    this.allEmployees = [];
    this.allServices = [];
    this.filterPeriod = 'all'; // 'all', 'month', 'week'
  }

  getTemplate() {
    return `
      <!-- Верхняя панель управления отчетом -->
      <div class="card mb-4" style="margin-bottom: 24px;">
        <div class="card-header" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div class="card-header-title">
            <span class="header-icon">${Icons.barChart}</span>
            <h3>Сводный аналитический отчёт</h3>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div class="btn-group" id="report-period-group">
              <button type="button" class="btn btn-sm btn-primary" data-period="all">Всё время</button>
              <button type="button" class="btn btn-sm btn-secondary" data-period="month">За 30 дней</button>
              <button type="button" class="btn btn-sm btn-secondary" data-period="week">За 7 дней</button>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" id="btn-refresh-report" title="Обновить данные">
              ${Icons.refresh}
              <span>Обновить</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Главные ключевые показатели (KPI) -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon price-bg">${Icons.currency}</div>
          <div class="stat-info">
            <span class="stat-label">Общая выручка</span>
            <span class="stat-value" id="rep-total-revenue">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon car-bg">${Icons.clipboardList}</div>
          <div class="stat-info">
            <span class="stat-label">Всего договоров</span>
            <span class="stat-value" id="rep-total-orders">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon report-bg">${Icons.trendingUp}</div>
          <div class="stat-info">
            <span class="stat-label">Средний чек договора</span>
            <span class="stat-value" id="rep-avg-order">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-up-bg">${Icons.checkCircle}</div>
          <div class="stat-info">
            <span class="stat-label">Активные сейчас</span>
            <span class="stat-value" id="rep-active-orders">0</span>
          </div>
        </div>
      </div>

      <!-- Вторичные операционные метрики -->
      <div class="stats-grid" style="margin-top: 16px;">
        <div class="stat-card">
          <div class="stat-icon car-bg">${Icons.car}</div>
          <div class="stat-info">
            <span class="stat-label">Утилизация автопарка</span>
            <span class="stat-value" id="rep-fleet-util">0%</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon client-bg">${Icons.users}</div>
          <div class="stat-info">
            <span class="stat-label">Всего клиентов в базе</span>
            <span class="stat-value" id="rep-total-clients">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon employee-bg">${Icons.briefcase}</div>
          <div class="stat-info">
            <span class="stat-label">Штат сотрудников</span>
            <span class="stat-value" id="rep-total-employees">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon service-bg">${Icons.clock}</div>
          <div class="stat-info">
            <span class="stat-label">Ср. срок аренды</span>
            <span class="stat-value" id="rep-avg-duration">0 дней</span>
          </div>
        </div>
      </div>

      <!-- Сетка аналитики: Топ автомобилей и Топ клиентов -->
      <div class="view-grid" style="margin-top: 24px;">
        <!-- Таблица: Топ-5 популярных автомобилей -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.car}</span>
              <h3>Топ автомобилей по востребованности</h3>
            </div>
          </div>
          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width: 50px;">#</th>
                    <th>Автомобиль</th>
                    <th>Заказов</th>
                    <th>Выручка</th>
                    <th style="width: 120px;">Доля</th>
                  </tr>
                </thead>
                <tbody id="rep-top-cars-body">
                  <tr><td colspan="5" class="text-muted text-center" style="padding: 20px;">Загрузка данных...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Таблица: Топ-5 активных клиентов -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.users}</span>
              <h3>Топ клиентов по объёму аренды</h3>
            </div>
          </div>
          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width: 50px;">#</th>
                    <th>Клиент</th>
                    <th>Договоров</th>
                    <th>Сумма</th>
                  </tr>
                </thead>
                <tbody id="rep-top-clients-body">
                  <tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Загрузка данных...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Сетка аналитики: Статистика сотрудников и Доп. услуги -->
      <div class="view-grid" style="margin-top: 24px;">
        <!-- Эффективность сотрудников -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.briefcase}</span>
              <h3>Эффективность менеджеров</h3>
            </div>
          </div>
          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Сотрудник</th>
                    <th>Оформлено</th>
                    <th>Выручка</th>
                    <th style="width: 120px;">Доля</th>
                  </tr>
                </thead>
                <tbody id="rep-employees-body">
                  <tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Загрузка данных...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Популярность доп. услуг -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.wrench}</span>
              <h3>Популярность дополнительных услуг</h3>
            </div>
          </div>
          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Тариф</th>
                    <th>Использований</th>
                    <th>Выручка</th>
                  </tr>
                </thead>
                <tbody id="rep-services-body">
                  <tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Загрузка данных...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Секция: Загрузка автопарка -->
      <div class="card mt-4" style="margin-top: 24px;">
        <div class="card-header">
          <div class="card-header-title">
            <span class="header-icon">${Icons.gauge}</span>
            <h3>Детальная загрузка автопарка компании</h3>
          </div>
        </div>
        <div class="card-body no-padding">
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Автомобиль</th>
                  <th>Год</th>
                  <th>Гос. номер</th>
                  <th>Суточный тариф</th>
                  <th>Всего дней в прокате</th>
                  <th>Кол-во аренд</th>
                  <th>Текущий статус</th>
                </tr>
              </thead>
              <tbody id="rep-fleet-body">
                <tr><td colspan="7" class="text-muted text-center" style="padding: 20px;">Загрузка данных...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  async mount() {
    await this.loadAllData();

    // Кнопка обновления
    const refreshBtn = this.container.querySelector('#btn-refresh-report');
    if (refreshBtn) {
      this.addListener(refreshBtn, 'click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.classList.add('btn-loading');
        await this.loadAllData();
        Toast.success('Отчёт обновлён');
        refreshBtn.disabled = false;
        refreshBtn.classList.remove('btn-loading');
      });
    }

    // Переключение периода
    const periodGroup = this.container.querySelector('#report-period-group');
    if (periodGroup) {
      this.addListener(periodGroup, 'click', (e) => {
        const btn = e.target.closest('button[data-period]');
        if (!btn) return;
        periodGroup.querySelectorAll('button').forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-secondary');
        });
        btn.classList.remove('btn-secondary');
        btn.classList.add('btn-primary');
        this.filterPeriod = btn.dataset.period;
        this.renderAll();
      });
    }
  }

  async loadAllData() {
    try {
      const [ordersRes, carsRes, clientsRes, employeesRes, servicesRes] = await Promise.all([
        OrdersApi.getAll({ limit: 1000 }),
        CarsApi.getAll({ limit: 1000 }),
        ClientsApi.getAll({ limit: 1000 }),
        EmployeesApi.getAll({ limit: 1000 }),
        ServicesApi.getAll({ limit: 1000 })
      ]);

      this.allOrders = ordersRes?.items || [];
      this.allCars = carsRes?.items || [];
      this.allClients = clientsRes?.items || [];
      this.allEmployees = employeesRes?.items || [];
      this.allServices = servicesRes?.items || [];

      this.renderAll();
    } catch (err) {
      Toast.error(err.message, 'Ошибка загрузки данных для отчёта');
    }
  }

  getFilteredOrders() {
    if (this.filterPeriod === 'all') return this.allOrders;

    const now = new Date();
    const days = this.filterPeriod === 'month' ? 30 : 7;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return this.allOrders.filter(o => o.start_date >= cutoff);
  }

  renderAll() {
    const orders = this.getFilteredOrders();
    const today = new Date().toISOString().split('T')[0];

    // 1. KPI метрики
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total_price) || 0), 0);
    const totalOrders = orders.length;
    const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const activeOrders = orders.filter(o => o.end_date >= today && o.start_date <= today).length;

    // Считаем дни аренды
    let totalRentalDays = 0;
    orders.forEach(o => {
      const s = new Date(o.start_date);
      const e = new Date(o.end_date);
      totalRentalDays += Math.max(1, Math.round((e - s) / (1000 * 3600 * 24)));
    });
    const avgDuration = totalOrders > 0 ? (totalRentalDays / totalOrders).toFixed(1) : 0;

    // Утилизация: сколько машин из автопарка сейчас в активной аренде
    const activeCarIds = new Set(
      orders.filter(o => o.end_date >= today && o.start_date <= today).map(o => o.k_car_car_id)
    );
    const fleetUtil = this.allCars.length > 0
      ? Math.round((activeCarIds.size / this.allCars.length) * 100)
      : 0;

    // Заполнение KPI в DOM
    this.setText('#rep-total-revenue', Formatters.currency(totalRevenue));
    this.setText('#rep-total-orders', totalOrders);
    this.setText('#rep-avg-order', Formatters.currency(avgOrder));
    this.setText('#rep-active-orders', activeOrders);
    this.setText('#rep-fleet-util', `${fleetUtil}% (${activeCarIds.size} из ${this.allCars.length})`);
    this.setText('#rep-total-clients', this.allClients.length);
    this.setText('#rep-total-employees', this.allEmployees.length);
    this.setText('#rep-avg-duration', `${avgDuration} дней`);

    // 2. Рендеринг таблиц
    this.renderTopCars(orders, totalRevenue);
    this.renderTopClients(orders);
    this.renderEmployeesStats(orders, totalRevenue);
    this.renderServicesStats(orders);
    this.renderFleetDetails(orders, activeCarIds);
  }

  setText(selector, text) {
    const el = this.container.querySelector(selector);
    if (el) el.textContent = text;
  }

  renderTopCars(orders, totalRevenue) {
    const tbody = this.container.querySelector('#rep-top-cars-body');
    if (!tbody) return;

    // Агрегируем по car_id
    const carStats = new Map();
    this.allCars.forEach(c => carStats.set(c.car_id, { car: c, count: 0, revenue: 0 }));

    orders.forEach(o => {
      const stat = carStats.get(o.k_car_car_id);
      if (stat) {
        stat.count += 1;
        stat.revenue += Number(o.total_price) || 0;
      }
    });

    const sorted = Array.from(carStats.values())
      .filter(s => s.count > 0)
      .sort((a, b) => b.count - a.count || b.revenue - a.revenue)
      .slice(0, 5);

    if (sorted.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="text-muted text-center" style="padding: 20px;">Нет данных по заказам</td></tr>';
      return;
    }

    tbody.innerHTML = sorted.map((s, idx) => {
      const share = totalRevenue > 0 ? Math.round((s.revenue / totalRevenue) * 100) : 0;
      return `
        <tr>
          <td><span class="badge ${idx === 0 ? 'badge-primary' : 'badge-secondary'}">#${idx + 1}</span></td>
          <td>
            <strong>${Formatters.escape(s.car.brand)} ${Formatters.escape(s.car.model)}</strong>
            ${s.car.license_plate ? `<br><small class="text-muted" style="font-family:monospace;">${Formatters.escape(s.car.license_plate)}</small>` : ''}
          </td>
          <td><span class="badge badge-info">${s.count}</span></td>
          <td><strong>${Formatters.currency(s.revenue)}</strong></td>
          <td>
            <div style="font-size: 0.75rem; font-weight: 600; color: var(--text-secondary);">${share}%</div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill" style="width: ${share}%;"></div>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  renderTopClients(orders) {
    const tbody = this.container.querySelector('#rep-top-clients-body');
    if (!tbody) return;

    const clientStats = new Map();
    orders.forEach(o => {
      const cid = o.k_client_client_id;
      if (!clientStats.has(cid)) {
        const client = o.client || this.allClients.find(c => c.client_id === cid) || { full_name: `Клиент #${cid}` };
        clientStats.set(cid, { client, count: 0, spent: 0 });
      }
      const stat = clientStats.get(cid);
      stat.count += 1;
      stat.spent += Number(o.total_price) || 0;
    });

    const sorted = Array.from(clientStats.values())
      .sort((a, b) => b.count - a.count || b.spent - a.spent)
      .slice(0, 5);

    if (sorted.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Нет данных</td></tr>';
      return;
    }

    tbody.innerHTML = sorted.map((s, idx) => `
      <tr>
        <td><span class="badge ${idx === 0 ? 'badge-primary' : 'badge-secondary'}">#${idx + 1}</span></td>
        <td>
          <div class="user-cell">
            <div class="avatar">${Formatters.initials(s.client.full_name)}</div>
            <div>
              <strong>${Formatters.escape(s.client.full_name)}</strong>
              ${s.client.phone ? `<br><small class="text-muted">${Formatters.escape(s.client.phone)}</small>` : ''}
            </div>
          </div>
        </td>
        <td><span class="badge badge-info">${s.count}</span></td>
        <td><strong style="color: var(--primary);">${Formatters.currency(s.spent)}</strong></td>
      </tr>
    `).join('');
  }

  renderEmployeesStats(orders, totalRevenue) {
    const tbody = this.container.querySelector('#rep-employees-body');
    if (!tbody) return;

    const empStats = new Map();
    this.allEmployees.forEach(e => empStats.set(e.id, { employee: e, count: 0, revenue: 0 }));

    let unassignedCount = 0;
    let unassignedRevenue = 0;

    orders.forEach(o => {
      const eid = o.k_employees_employee_id;
      if (eid && empStats.has(eid)) {
        const stat = empStats.get(eid);
        stat.count += 1;
        stat.revenue += Number(o.total_price) || 0;
      } else {
        unassignedCount += 1;
        unassignedRevenue += Number(o.total_price) || 0;
      }
    });

    const list = Array.from(empStats.values()).sort((a, b) => b.revenue - a.revenue || b.count - a.count);

    if (list.length === 0 && unassignedCount === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Нет данных о сотрудниках</td></tr>';
      return;
    }

    let html = list.map(s => {
      const share = totalRevenue > 0 ? Math.round((s.revenue / totalRevenue) * 100) : 0;
      return `
        <tr>
          <td>
            <div class="user-cell">
              <div class="avatar" style="background: linear-gradient(135deg, #0d9488 0%, #14b8a6 100%); color: #fff;">
                ${Formatters.initials(s.employee.full_name)}
              </div>
              <div>
                <strong>${Formatters.escape(s.employee.full_name)}</strong>
                <br><small class="text-muted">${Formatters.escape(s.employee.phone_number || '')} • Стаж: ${Formatters.yearsPlural(s.employee.experience_years)}</small>
              </div>
            </div>
          </td>
          <td><span class="badge badge-info">${s.count}</span></td>
          <td><strong>${Formatters.currency(s.revenue)}</strong></td>
          <td>
            <div style="font-size: 0.75rem; font-weight: 600; color: var(--text-secondary);">${share}%</div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill teal" style="width: ${share}%;"></div>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (unassignedCount > 0) {
      const share = totalRevenue > 0 ? Math.round((unassignedRevenue / totalRevenue) * 100) : 0;
      html += `
        <tr style="opacity: 0.85;">
          <td><span class="text-muted">Без назначения менеджера</span></td>
          <td><span class="badge badge-secondary">${unassignedCount}</span></td>
          <td>${Formatters.currency(unassignedRevenue)}</td>
          <td>
            <div style="font-size: 0.75rem; font-weight: 600; color: var(--text-muted);">${share}%</div>
            <div class="progress-bar-container">
              <div class="progress-bar-fill warning" style="width: ${share}%;"></div>
            </div>
          </td>
        </tr>
      `;
    }

    tbody.innerHTML = html;
  }

  renderServicesStats(orders) {
    const tbody = this.container.querySelector('#rep-services-body');
    if (!tbody) return;

    const servStats = new Map();
    this.allServices.forEach(s => servStats.set(s.service_id, { service: s, count: 0, revenue: 0 }));

    orders.forEach(o => {
      const sIds = o.service_ids || (o.services ? o.services.map(s => s.service_id) : []);
      sIds.forEach(id => {
        const stat = servStats.get(id);
        if (stat) {
          stat.count += 1;
          stat.revenue += Number(stat.service.price) || 0;
        }
      });
    });

    const list = Array.from(servStats.values()).sort((a, b) => b.count - a.count);

    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-muted text-center" style="padding: 20px;">Нет данных об услугах</td></tr>';
      return;
    }

    tbody.innerHTML = list.map(s => `
      <tr>
        <td><strong>${Formatters.escape(s.service.service_name)}</strong></td>
        <td>${Formatters.currency(s.service.price)}</td>
        <td><span class="badge ${s.count > 0 ? 'badge-success' : 'badge-secondary'}">${s.count} раз</span></td>
        <td><strong>${Formatters.currency(s.revenue)}</strong></td>
      </tr>
    `).join('');
  }

  renderFleetDetails(orders, activeCarIds) {
    const tbody = this.container.querySelector('#rep-fleet-body');
    if (!tbody) return;

    if (this.allCars.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="text-muted text-center" style="padding: 20px;">Автопарк пуст</td></tr>';
      return;
    }

    const carData = this.allCars.map(car => {
      const carOrders = orders.filter(o => o.k_car_car_id === car.car_id);
      let days = 0;
      carOrders.forEach(o => {
        const s = new Date(o.start_date);
        const e = new Date(o.end_date);
        days += Math.max(1, Math.round((e - s) / (1000 * 3600 * 24)));
      });
      const isActive = activeCarIds.has(car.car_id);
      return { car, orderCount: carOrders.length, days, isActive };
    });

    // Сортируем: сначала активные, потом по дням проката
    carData.sort((a, b) => (b.isActive - a.isActive) || (b.days - a.days));

    tbody.innerHTML = carData.map(d => {
      const statusBadge = d.isActive
        ? '<span class="badge badge-success"><span class="badge-dot"></span>В аренде сейчас</span>'
        : '<span class="badge badge-secondary"><span class="badge-dot"></span>Свободен</span>';

      return `
        <tr>
          <td>
            <strong>${Formatters.escape(d.car.brand)} ${Formatters.escape(d.car.model)}</strong>
          </td>
          <td>${d.car.year ? `<span class="badge badge-secondary">${d.car.year}</span>` : '<span class="text-muted">—</span>'}</td>
          <td>${d.car.license_plate ? `<code style="font-size: 0.8125rem;">${Formatters.escape(d.car.license_plate)}</code>` : '<span class="text-muted">—</span>'}</td>
          <td>${Formatters.currency(d.car.price_per_day)} / сут.</td>
          <td><strong>${d.days}</strong> дней</td>
          <td><span class="badge badge-info">${d.orderCount}</span></td>
          <td>${statusBadge}</td>
        </tr>
      `;
    }).join('');
  }
}
