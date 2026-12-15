/**
 * employees.js - API сервис для работы с сотрудниками компании (таблица k_employees)
 */
import { HttpClient } from './client.js';

export const EmployeesApi = {
  /**
   * Получение списка сотрудников с серверной фильтрацией, пагинацией и сортировкой
   */
  getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.skip !== undefined) query.set('skip', params.skip);
    if (params.limit !== undefined) query.set('limit', params.limit);
    const qs = query.toString();
    return HttpClient.get(`/employees/${qs ? `?${qs}` : ''}`);
  },

  /**
   * Получение сотрудника по его ID
   */
  getById(employeeId) {
    return HttpClient.get(`/employees/${employeeId}`);
  },

  /**
   * Создание нового сотрудника
   */
  create(employeeData) {
    const payload = {
      full_name: employeeData.full_name.trim(),
      adress: employeeData.adress.trim(),
      phone_number: employeeData.phone_number.trim(),
      identification_number: Number(employeeData.identification_number),
      experience_years: employeeData.experience_years !== '' && employeeData.experience_years != null
        ? Number(employeeData.experience_years)
        : 0
    };
    return HttpClient.post('/employees/', payload);
  },

  /**
   * Полное обновление данных сотрудника (PUT)
   */
  update(employeeId, employeeData) {
    const payload = {
      full_name: employeeData.full_name.trim(),
      adress: employeeData.adress.trim(),
      phone_number: employeeData.phone_number.trim(),
      identification_number: Number(employeeData.identification_number),
      experience_years: employeeData.experience_years !== '' && employeeData.experience_years != null
        ? Number(employeeData.experience_years)
        : 0
    };
    return HttpClient.put(`/employees/${employeeId}`, payload);
  },

  /**
   * Частичное обновление данных сотрудника (PATCH)
   */
  patch(employeeId, partialData) {
    const payload = {};
    if (partialData.full_name !== undefined) payload.full_name = partialData.full_name.trim();
    if (partialData.adress !== undefined) payload.adress = partialData.adress.trim();
    if (partialData.phone_number !== undefined) payload.phone_number = partialData.phone_number.trim();
    if (partialData.identification_number !== undefined) payload.identification_number = Number(partialData.identification_number);
    if (partialData.experience_years !== undefined) payload.experience_years = Number(partialData.experience_years);
    return HttpClient.patch(`/employees/${employeeId}`, payload);
  },

  /**
   * Удаление сотрудника из базы
   */
  delete(employeeId) {
    return HttpClient.delete(`/employees/${employeeId}`);
  }
};
