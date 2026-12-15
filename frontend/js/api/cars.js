/**
 * cars.js - API сервис для работы с автомобилями
 */
import { HttpClient } from './client.js';

export const CarsApi = {
  getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.sort) query.set('sort', params.sort);
    if (params.skip !== undefined) query.set('skip', params.skip);
    if (params.limit !== undefined) query.set('limit', params.limit);
    const qs = query.toString();
    return HttpClient.get(`/cars/${qs ? `?${qs}` : ''}`);
  },

  getById(carId) {
    return HttpClient.get(`/cars/${carId}`);
  },

  create(carData) {
    const payload = {
      brand: carData.brand.trim(),
      model: carData.model.trim(),
      price_per_day: Number(carData.price_per_day)
    };
    if (carData.year != null && carData.year !== '') payload.year = Number(carData.year);
    if (carData.mileage_km != null && carData.mileage_km !== '') payload.mileage_km = Number(carData.mileage_km);
    if (carData.license_plate != null && carData.license_plate.trim() !== '') payload.license_plate = carData.license_plate.trim();
    if (carData.photo_url != null && carData.photo_url.trim() !== '') payload.photo_url = carData.photo_url.trim();
    return HttpClient.post('/cars/', payload);
  },

  update(carId, carData) {
    const payload = {
      brand: carData.brand.trim(),
      model: carData.model.trim(),
      price_per_day: Number(carData.price_per_day)
    };
    if (carData.year != null && carData.year !== '') payload.year = Number(carData.year);
    else payload.year = null;
    if (carData.mileage_km != null && carData.mileage_km !== '') payload.mileage_km = Number(carData.mileage_km);
    else payload.mileage_km = null;
    if (carData.license_plate != null && carData.license_plate.trim() !== '') payload.license_plate = carData.license_plate.trim();
    else payload.license_plate = null;
    if (carData.photo_url != null && carData.photo_url.trim() !== '') payload.photo_url = carData.photo_url.trim();
    else payload.photo_url = null;
    return HttpClient.put(`/cars/${carId}`, payload);
  },

  uploadPhoto(dataUrl) {
    return HttpClient.post('/cars/upload-photo', { data_url: dataUrl });
  },

  delete(carId) {
    return HttpClient.delete(`/cars/${carId}`);
  }
};
