/**
 * Calculator.js - Логика интерактивного расчета стоимости аренды
 */
import { Formatters } from '../utils/formatters.js';

export class RentalCalculator {
  /**
   * Вычисление параметров аренды
   * @param {Object} params
   * @param {Object|null} params.car - Выбранный объект автомобиля
   * @param {string} params.startDate - Дата начала (YYYY-MM-DD)
   * @param {string} params.endDate - Дата окончания (YYYY-MM-DD)
   * @param {Array<Object>} params.services - Массив выбранных услуг
   * @returns {Object} Результат расчёта
   */
  static calculate({ car, startDate, endDate, services = [] }) {
    let days = 0;
    let isValidPeriod = false;
    let periodError = '';

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffMs = end.getTime() - start.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays > 0) {
        days = diffDays;
        isValidPeriod = true;
      } else {
        periodError = 'Дата конца должна быть позже даты начала';
      }
    }

    const carRate = car ? Number(car.price_per_day) || 0 : 0;
    const carSubtotal = isValidPeriod ? days * carRate : 0;

    const servicesSubtotal = services.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
    const totalPrice = carSubtotal + servicesSubtotal;

    return {
      isValidPeriod,
      periodError,
      days,
      carRate,
      carSubtotal,
      servicesCount: services.length,
      servicesSubtotal,
      totalPrice,
      // Форматированные строки для удобства вставки в UI
      formatted: {
        carRate: carRate > 0 ? `${Formatters.currency(carRate)} / сут.` : '0 сом / сут.',
        duration: isValidPeriod ? Formatters.daysPlural(days) : (periodError || '0 дней'),
        carSubtotal: Formatters.currency(carSubtotal),
        servicesCount: `${services.length} шт.`,
        servicesSubtotal: Formatters.currency(servicesSubtotal),
        totalPrice: Formatters.currency(totalPrice)
      }
    };
  }
}
