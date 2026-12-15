/**
 * orders.js - API сервис для работы с заказами аренды
 */
import { HttpClient } from './client.js';

export const OrdersApi = {
  getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.start_date) query.set('start_date', params.start_date);
    if (params.end_date) query.set('end_date', params.end_date);
    if (params.sort) query.set('sort', params.sort);
    if (params.skip !== undefined) query.set('skip', params.skip);
    if (params.limit !== undefined) query.set('limit', params.limit);
    const qs = query.toString();
    return HttpClient.get(`/orders/${qs ? `?${qs}` : ''}`);
  },

  create(orderData) {
    return HttpClient.post('/orders/', {
      start_date: orderData.start_date,
      end_date: orderData.end_date,
      k_client_client_id: Number(orderData.k_client_client_id),
      k_car_car_id: Number(orderData.k_car_car_id),
      service_ids: Array.isArray(orderData.service_ids) ? orderData.service_ids.map(Number) : []
    });
  },

  delete(orderId) {
    return HttpClient.delete(`/orders/${orderId}`);
  }
};
