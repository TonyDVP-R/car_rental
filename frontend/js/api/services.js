/**
 * services.js - API сервис для работы с дополнительными услугами
 */
import { HttpClient } from './client.js';

export const ServicesApi = {
  getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.skip !== undefined) query.set('skip', params.skip);
    if (params.limit !== undefined) query.set('limit', params.limit);
    const qs = query.toString();
    return HttpClient.get(`/services/${qs ? `?${qs}` : ''}`);
  },

  create(serviceData) {
    return HttpClient.post('/services/', {
      service_name: serviceData.service_name.trim(),
      price: Number(serviceData.price)
    });
  },

  update(serviceId, serviceData) {
    return HttpClient.put(`/services/${serviceId}`, {
      service_name: serviceData.service_name.trim(),
      price: Number(serviceData.price)
    });
  },

  delete(serviceId) {
    return HttpClient.delete(`/services/${serviceId}`);
  }
};
