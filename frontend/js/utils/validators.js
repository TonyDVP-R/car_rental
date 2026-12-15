/**
 * validators.js - Клиентская валидация данных перед отправкой на бэкенд
 */

export const Validators = {
  car(data) {
    const errors = [];
    if (!data.brand || data.brand.trim().length < 2 || data.brand.trim().length > 50) {
      errors.push('Марка автомобиля должна содержать от 2 до 50 символов');
    }
    if (!data.model || data.model.trim().length < 2 || data.model.trim().length > 50) {
      errors.push('Модель автомобиля должна содержать от 2 до 50 символов');
    }
    const price = Number(data.price_per_day);
    if (isNaN(price) || price <= 0) {
      errors.push('Суточная стоимость аренды должна быть положительным числом');
    }
    if (data.year != null && data.year !== '') {
      const y = Number(data.year);
      const maxYear = new Date().getFullYear() + 1;
      if (isNaN(y) || !Number.isInteger(y) || y < 1950 || y > maxYear) {
        errors.push(`Год выпуска должен быть от 1950 до ${maxYear}`);
      }
    }
    if (data.mileage_km != null && data.mileage_km !== '') {
      const km = Number(data.mileage_km);
      if (isNaN(km) || km < 0) {
        errors.push('Пробег не может быть отрицательным');
      }
    }
    if (data.license_plate != null && data.license_plate !== '') {
      const plate = data.license_plate.trim();
      if (plate.length < 1 || plate.length > 20) {
        errors.push('Гос. номер должен содержать от 1 до 20 символов');
      }
    }
    if (data.photo_url != null && data.photo_url !== '') {
      const photo = data.photo_url.trim();
      if (photo.length > 500) {
        errors.push('Ссылка на фото не должна превышать 500 символов');
      }
    }
    return { isValid: errors.length === 0, errors };
  },

  client(data) {
    const errors = [];
    if (!data.full_name || data.full_name.trim().length < 6 || data.full_name.trim().length > 100) {
      errors.push('ФИО клиента должно содержать минимум 6 и максимум 100 символов');
    }
    if (data.phone) {
      const phoneClean = data.phone.trim();
      if (phoneClean.length < 9 || phoneClean.length > 13) {
        errors.push('Номер телефона должен содержать от 9 до 13 символов (например: +79991234567)');
      }
    }
    return { isValid: errors.length === 0, errors };
  },

  employee(data) {
    const errors = [];
    if (!data.full_name || data.full_name.trim().length < 2 || data.full_name.trim().length > 70) {
      errors.push('ФИО сотрудника должно содержать от 2 до 70 символов');
    }
    if (!data.adress || data.adress.trim().length < 2 || data.adress.trim().length > 100) {
      errors.push('Адрес проживания должен содержать от 2 до 100 символов');
    }
    if (!data.phone_number || data.phone_number.trim().length < 9 || data.phone_number.trim().length > 13) {
      errors.push('Номер телефона сотрудника должен содержать от 9 до 13 символов (например: +996555123456)');
    }
    const idNum = Number(data.identification_number);
    if (isNaN(idNum) || idNum < 1 || !Number.isInteger(idNum)) {
      errors.push('Идентификационный номер должен быть положительным целым числом');
    }
    if (data.experience_years != null && data.experience_years !== '') {
      const exp = Number(data.experience_years);
      if (isNaN(exp) || !Number.isInteger(exp) || exp < 0 || exp > 70) {
        errors.push('Стаж работы должен быть целым числом от 0 до 70 лет');
      }
    }
    return { isValid: errors.length === 0, errors };
  },

  service(data) {
    const errors = [];
    if (!data.service_name || data.service_name.trim().length < 2 || data.service_name.trim().length > 250) {
      errors.push('Название услуги должно содержать от 2 до 250 символов');
    }
    const price = Number(data.price);
    if (isNaN(price) || price < 0) {
      errors.push('Стоимость услуги не может быть отрицательной');
    }
    return { isValid: errors.length === 0, errors };
  },

  order(data) {
    const errors = [];
    if (!data.k_client_client_id) {
      errors.push('Выберите клиента из списка');
    }
    if (!data.k_car_car_id) {
      errors.push('Выберите автомобиль из списка');
    }
    if (!data.start_date || !data.end_date) {
      errors.push('Укажите дату начала и окончания аренды');
    } else {
      const start = new Date(data.start_date);
      const end = new Date(data.end_date);
      if (end <= start) {
        errors.push('Дата окончания должна быть строго позже даты начала');
      }
    }
    return { isValid: errors.length === 0, errors };
  }
};
