/**
 * state.js - Реактивное централизованное хранилище состояния приложения (Store)
 * Реализует паттерн Publisher/Subscriber (Event Bus) для синхронизации компонентов.
 */
import { CarsApi } from '../api/cars.js';
import { ClientsApi } from '../api/clients.js';
import { EmployeesApi } from '../api/employees.js';
import { ServicesApi } from '../api/services.js';
import { OrdersApi } from '../api/orders.js';
import { HttpClient } from '../api/client.js';

class AppStore {
  constructor() {
    this.state = {
      cars: [],
      clients: [],
      employees: [],
      services: [],
      orders: [],
      isServerOnline: false,
      activeRoute: '#/cars',
      // Метаданные пагинации по каждой сущности
      pagination: {
        cars: { total: 0, skip: 0, limit: 20 },
        clients: { total: 0, skip: 0, limit: 20 },
        employees: { total: 0, skip: 0, limit: 20 },
        services: { total: 0, skip: 0, limit: 20 },
        orders: { total: 0, skip: 0, limit: 20 }
      }
    };

    this.listeners = new Map();
  }

  /**
   * Подписка на событие хранилища
   * @param {string} event - Название события или '*' для всех
   * @param {Function} callback
   * @returns {Function} Функция отписки
   */
  subscribe(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    return () => {
      const set = this.listeners.get(event);
      if (set) set.delete(callback);
    };
  }

  /**
   * Оповещение подписчиков
   */
  notify(event, payload) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => {
        try {
          cb(payload, this.state);
        } catch (e) {
          console.error(`Ошибка в обработчике события "${event}":`, e);
        }
      });
    }

    if (this.listeners.has('*')) {
      this.listeners.get('*').forEach(cb => cb({ event, payload }, this.state));
    }
  }

  // --- Геттеры состояния ---
  get cars() { return this.state.cars; }
  get clients() { return this.state.clients; }
  get employees() { return this.state.employees; }
  get services() { return this.state.services; }
  get orders() { return this.state.orders; }
  get isServerOnline() { return this.state.isServerOnline; }
  get activeRoute() { return this.state.activeRoute; }

  setActiveRoute(route) {
    this.state.activeRoute = route;
    this.notify('route:changed', route);
  }

  getCarById(id) {
    const numId = Number(id);
    return this.state.cars.find(c => c.car_id === numId) || null;
  }

  getClientById(id) {
    const numId = Number(id);
    return this.state.clients.find(c => c.client_id === numId) || null;
  }

  getEmployeeById(id) {
    const numId = Number(id);
    return this.state.employees.find(e => e.id === numId) || null;
  }

  getServiceById(id) {
    const numId = Number(id);
    return this.state.services.find(s => s.service_id === numId) || null;
  }

  /**
   * Получение метаданных пагинации для сущности
   */
  getPagination(entity) {
    return this.state.pagination[entity] || { total: 0, skip: 0, limit: 20 };
  }

  /**
   * Полная синхронизация всех данных с бэкендом
   */
  async fetchAll() {
    const isOnline = await HttpClient.checkHealth();
    this.state.isServerOnline = isOnline;
    this.notify('status:changed', isOnline);

    const [carsRes, clientsRes, employeesRes, servicesRes, ordersRes] = await Promise.allSettled([
      CarsApi.getAll({ limit: 20 }),
      ClientsApi.getAll({ limit: 20 }),
      EmployeesApi.getAll({ limit: 20 }),
      ServicesApi.getAll({ limit: 100 }),
      OrdersApi.getAll({ limit: 20 })
    ]);

    if (carsRes.status === 'fulfilled' && carsRes.value) {
      const data = carsRes.value;
      this.state.cars = data.items || [];
      this.state.pagination.cars = { total: data.total || 0, skip: data.skip || 0, limit: data.limit || 20 };
      this.notify('cars:changed', this.state.cars);
    }

    if (clientsRes.status === 'fulfilled' && clientsRes.value) {
      const data = clientsRes.value;
      this.state.clients = data.items || [];
      this.state.pagination.clients = { total: data.total || 0, skip: data.skip || 0, limit: data.limit || 20 };
      this.notify('clients:changed', this.state.clients);
    }

    if (employeesRes.status === 'fulfilled' && employeesRes.value) {
      const data = employeesRes.value;
      this.state.employees = data.items || [];
      this.state.pagination.employees = { total: data.total || 0, skip: data.skip || 0, limit: data.limit || 20 };
      this.notify('employees:changed', this.state.employees);
    }

    if (servicesRes.status === 'fulfilled' && servicesRes.value) {
      const data = servicesRes.value;
      this.state.services = data.items || [];
      this.state.pagination.services = { total: data.total || 0, skip: data.skip || 0, limit: data.limit || 100 };
      this.notify('services:changed', this.state.services);
    }

    if (ordersRes.status === 'fulfilled' && ordersRes.value) {
      const data = ordersRes.value;
      this.state.orders = data.items || [];
      this.state.pagination.orders = { total: data.total || 0, skip: data.skip || 0, limit: data.limit || 20 };
      this.notify('orders:changed', this.state.orders);
    }

    if (carsRes.status === 'fulfilled' || clientsRes.status === 'fulfilled' || employeesRes.status === 'fulfilled' || servicesRes.status === 'fulfilled' || ordersRes.status === 'fulfilled') {
      this.state.isServerOnline = true;
      this.notify('status:changed', true);
    }

    this.notify('sync:completed', this.state);
    return this.state;
  }

  /**
   * Универсальная загрузка страницы данных для пагинации
   */
  async fetchPage(entity, params = {}) {
    const apiMap = { cars: CarsApi, clients: ClientsApi, employees: EmployeesApi, services: ServicesApi, orders: OrdersApi };
    const api = apiMap[entity];
    if (!api) return;

    try {
      const res = await api.getAll(params);
      this.state[entity] = res?.items || [];
      this.state.pagination[entity] = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
      if (!this.state.isServerOnline) {
        this.state.isServerOnline = true;
        this.notify('status:changed', true);
      }
      this.notify(`${entity}:changed`, this.state[entity]);
      return res;
    } catch (err) {
      throw err;
    }
  }

  // --- Поиск через серверные Query-параметры бэкенда ---

  async searchCars(query = '', params = {}) {
    const res = await CarsApi.getAll({ search: query.trim(), limit: params.limit || 20, skip: params.skip || 0, sort: params.sort });
    this.state.cars = res?.items || [];
    this.state.pagination.cars = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
    this.notify('cars:changed', this.state.cars);
    return this.state.cars;
  }

  async searchClients(query = '', params = {}) {
    const res = await ClientsApi.getAll({ search: query.trim(), limit: params.limit || 20, skip: params.skip || 0, sort: params.sort });
    this.state.clients = res?.items || [];
    this.state.pagination.clients = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
    this.notify('clients:changed', this.state.clients);
    return this.state.clients;
  }

  async searchEmployees(query = '', params = {}) {
    const res = await EmployeesApi.getAll({ search: query.trim(), limit: params.limit || 20, skip: params.skip || 0, sort: params.sort });
    this.state.employees = res?.items || [];
    this.state.pagination.employees = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
    this.notify('employees:changed', this.state.employees);
    return this.state.employees;
  }

  async searchServices(query = '', params = {}) {
    const res = await ServicesApi.getAll({ search: query.trim(), limit: params.limit || 20, skip: params.skip || 0, sort: params.sort });
    this.state.services = res?.items || [];
    this.state.pagination.services = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
    this.notify('services:changed', this.state.services);
    return this.state.services;
  }

  async searchOrders(query = '', params = {}) {
    const res = await OrdersApi.getAll({ search: query.trim(), limit: params.limit || 20, skip: params.skip || 0, sort: params.sort, start_date: params.start_date, end_date: params.end_date });
    this.state.orders = res?.items || [];
    this.state.pagination.orders = { total: res?.total || 0, skip: res?.skip || 0, limit: res?.limit || 20 };
    this.notify('orders:changed', this.state.orders);
    return this.state.orders;
  }

  // --- Действия изменения состояния (Mutations / Actions) ---

  async createCar(carData) {
    const newCar = await CarsApi.create(carData);
    this.state.cars.push(newCar);
    this.notify('cars:changed', this.state.cars);
    return newCar;
  }

  async updateCar(carId, carData) {
    const updated = await CarsApi.update(carId, carData);
    const index = this.state.cars.findIndex(c => c.car_id === Number(carId));
    if (index !== -1) {
      this.state.cars[index] = updated;
    }
    this.notify('cars:changed', this.state.cars);
    return updated;
  }

  async deleteCar(carId) {
    await CarsApi.delete(carId);
    this.state.cars = this.state.cars.filter(c => c.car_id !== Number(carId));
    this.notify('cars:changed', this.state.cars);
  }

  async createClient(clientData) {
    const newClient = await ClientsApi.create(clientData);
    this.state.clients.push(newClient);
    this.notify('clients:changed', this.state.clients);
    return newClient;
  }

  async updateClient(clientId, clientData) {
    const updated = await ClientsApi.update(clientId, clientData);
    const index = this.state.clients.findIndex(c => c.client_id === Number(clientId));
    if (index !== -1) {
      this.state.clients[index] = updated;
    }
    this.notify('clients:changed', this.state.clients);
    return updated;
  }

  async deleteClient(clientId) {
    await ClientsApi.delete(clientId);
    this.state.clients = this.state.clients.filter(c => c.client_id !== Number(clientId));
    this.notify('clients:changed', this.state.clients);
  }

  async createEmployee(employeeData) {
    const newEmployee = await EmployeesApi.create(employeeData);
    this.state.employees.push(newEmployee);
    this.notify('employees:changed', this.state.employees);
    return newEmployee;
  }

  async updateEmployee(employeeId, employeeData) {
    const updated = await EmployeesApi.update(employeeId, employeeData);
    const index = this.state.employees.findIndex(e => e.id === Number(employeeId));
    if (index !== -1) {
      this.state.employees[index] = updated;
    }
    this.notify('employees:changed', this.state.employees);
    return updated;
  }

  async deleteEmployee(employeeId) {
    await EmployeesApi.delete(employeeId);
    this.state.employees = this.state.employees.filter(e => e.id !== Number(employeeId));
    this.notify('employees:changed', this.state.employees);
  }

  async createService(serviceData) {
    const newService = await ServicesApi.create(serviceData);
    this.state.services.push(newService);
    this.notify('services:changed', this.state.services);
    return newService;
  }

  async updateService(serviceId, serviceData) {
    const updated = await ServicesApi.update(serviceId, serviceData);
    const index = this.state.services.findIndex(s => s.service_id === Number(serviceId));
    if (index !== -1) {
      this.state.services[index] = updated;
    }
    this.notify('services:changed', this.state.services);
    return updated;
  }

  async deleteService(serviceId) {
    await ServicesApi.delete(serviceId);
    this.state.services = this.state.services.filter(s => s.service_id !== Number(serviceId));
    this.notify('services:changed', this.state.services);
  }

  async createOrder(orderData) {
    const newOrder = await OrdersApi.create(orderData);
    this.state.orders.unshift(newOrder);
    this.notify('orders:changed', this.state.orders);
    return newOrder;
  }

  async deleteOrder(orderId) {
    await OrdersApi.delete(orderId);
    this.state.orders = this.state.orders.filter(o => o.order_id !== Number(orderId));
    this.notify('orders:changed', this.state.orders);
  }
}

// Экспортируем единственный экземпляр хранилища (Singleton)
export const store = new AppStore();
