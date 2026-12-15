/**
 * formatters.js - Вспомогательные функции форматирования
 */

export const Formatters = {
  /**
   * Форматирование суммы в валюту (сомы)
   * @param {number|string} amount
   * @returns {string}
   */
  currency(amount) {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('ru-RU').format(Math.round(num)) + ' сом';
  },

  /**
   * Форматирование даты из YYYY-MM-DD в DD.MM.YYYY
   * @param {string} dateStr
   * @returns {string}
   */
  date(dateStr) {
    if (!dateStr) return '—';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    return dateStr;
  },

  /**
   * Генерация инициалов из имени (для аватаров)
   * @param {string} name
   * @returns {string}
   */
  initials(name) {
    if (!name) return '??';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  },

  /**
   * Склонение слова "день" в зависимости от числа
   * @param {number} n
   * @returns {string}
   */
  daysPlural(n) {
    n = Math.abs(n) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return `${n} дней`;
    if (n1 > 1 && n1 < 5) return `${n} дня`;
    if (n1 === 1) return `${n} день`;
    return `${n} дней`;
  },

  /**
   * Склонение слова "год/лет" для стажа
   * @param {number} years
   * @returns {string}
   */
  yearsPlural(years) {
    const val = Math.max(0, Math.floor(Number(years) || 0));
    const n = val % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return `${val} лет`;
    if (n1 > 1 && n1 < 5) return `${val} года`;
    if (n1 === 1) return `${val} год`;
    return `${val} лет`;
  },

  /**
   * Экранирование спецсимволов HTML для защиты от XSS
   * @param {string} str
   * @returns {string}
   */
  escape(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};
