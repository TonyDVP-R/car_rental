/**
 * client.js - Базовый HTTP-клиент на Fetch API с обработкой ошибок FastAPI
 */

export class HttpClient {
  static getBaseUrl() {
    if (typeof window !== 'undefined' && window.location.origin && window.location.origin.startsWith('http')) {
      return window.location.origin;
    }
    return 'http://127.0.0.1:8000';
  }

  /**
   * Выполнение запроса
   * @param {string} endpoint - Путь эндпоинта (например, '/cars/')
   * @param {RequestInit} [options={}] - Настройки fetch
   */
  static async request(endpoint, options = {}) {
    const url = `${this.getBaseUrl()}${endpoint}`;
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    const config = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);

      const contentType = response.headers.get('content-type');
      const isJson = contentType && contentType.includes('application/json');
      const data = isJson ? await response.json() : null;

      if (!response.ok) {
        let errorMessage = `Ошибка сервера (${response.status})`;

        if (data && data.detail) {
          if (typeof data.detail === 'string') {
            errorMessage = data.detail;
          } else if (Array.isArray(data.detail)) {
            // Форматирование массива ошибок валидации FastAPI (Pydantic ValidationError)
            errorMessage = data.detail
              .map(err => {
                const field = err.loc ? err.loc[err.loc.length - 1] : '';
                return field ? `Поле «${field}»: ${err.msg}` : err.msg;
              })
              .join('; ');
          }
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        const error = new Error(`Не удалось подключиться к API по адресу ${this.getBaseUrl()}. Убедитесь, что бэкенд FastAPI запущен.`);
        error.status = 0;
        throw error;
      }
      throw err;
    }
  }

  static get(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'GET', headers });
  }

  static post(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    });
  }

  static patch(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(body)
    });
  }

  static put(endpoint, body, headers = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body)
    });
  }

  static delete(endpoint, headers = {}) {
    return this.request(endpoint, { method: 'DELETE', headers });
  }

  static async checkHealth() {
    try {
      const res = await fetch(`${this.getBaseUrl()}/cars/?limit=1`);
      return res.ok;
    } catch {
      return false;
    }
  }
}

