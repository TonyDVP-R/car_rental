/**
 * clients.js - API сервис для работы с клиентами
 */
import { HttpClient } from './client.js';

export const ClientsApi = {
  getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.skip !== undefined) query.set('skip', params.skip);
    if (params.limit !== undefined) query.set('limit', params.limit);
    const qs = query.toString();
    return HttpClient.get(`/clients/${qs ? `?${qs}` : ''}`);
  },

  getById(clientId) {
    return HttpClient.get(`/clients/${clientId}`);
  },

  create(clientData) {
    const payload = {
      full_name: clientData.full_name.trim(),
      phone: clientData.phone ? clientData.phone.trim() : null
    };
    return HttpClient.post('/clients/', payload);
  },

  update(clientId, clientData) {
    const payload = {
      full_name: clientData.full_name.trim(),
      phone: clientData.phone ? clientData.phone.trim() : null
    };

    return HttpClient.put(`/clients/${clientId}`, payload);
  },

  delete(clientId) {
    return HttpClient.delete(`/clients/${clientId}`);
  }
};
