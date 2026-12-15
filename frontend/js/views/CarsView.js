/**
 * CarsView.js - Раздел управления автопарком компании
 * Профессиональный Enterprise UI без эмодзи со строгими SVG-иконками
 */
import { BaseView } from './BaseView.js';
import { store } from '../store/state.js';
import { CarsApi } from '../api/cars.js';
import { Formatters } from '../utils/formatters.js';
import { Validators } from '../utils/validators.js';
import { Toast } from '../components/Toast.js';
import { Modal } from '../components/Modal.js';
import { Pagination } from '../components/Pagination.js';
import { Icons } from '../utils/icons.js';

export class CarsView extends BaseView {
  constructor() {
    super();
    this.currentSort = null;
    this.currentSearch = '';
  }

  getTemplate() {
    return `
      <!-- Карточки ключевых показателей автопарка -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon car-bg">${Icons.car}</div>
          <div class="stat-info">
            <span class="stat-label">Всего в автопарке</span>
            <span class="stat-value" id="cars-total-stat">0</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon price-bg">${Icons.currency}</div>
          <div class="stat-info">
            <span class="stat-label">Средний тариф / сут.</span>
            <span class="stat-value" id="cars-avg-stat">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-up-bg">${Icons.trendingUp}</div>
          <div class="stat-info">
            <span class="stat-label">Максимальный тариф</span>
            <span class="stat-value" id="cars-max-stat">0 сом</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon trend-down-bg">${Icons.trendingDown}</div>
          <div class="stat-info">
            <span class="stat-label">Минимальный тариф</span>
            <span class="stat-value" id="cars-min-stat">0 сом</span>
          </div>
        </div>
      </div>

      <div class="view-grid">
        <!-- Форма добавления автомобиля -->
        <div class="card form-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.plus}</span>
              <h3>Новый автомобиль</h3>
            </div>
          </div>
          <div class="card-body">
            <form id="add-car-form" novalidate>
              <div class="form-group">
                <label for="car-brand">Марка производителя <span class="required">*</span></label>
                <input type="text" id="car-brand" class="form-control" placeholder="Toyota, BMW, Mercedes-Benz" required minlength="2" maxlength="50">
                <small class="form-hint">От 2 до 50 символов</small>
              </div>

              <div class="form-group">
                <label for="car-model">Модель автомобиля <span class="required">*</span></label>
                <input type="text" id="car-model" class="form-control" placeholder="Camry, X5, E-Class" required minlength="2" maxlength="50">
                <small class="form-hint">От 2 до 50 символов</small>
              </div>

              <div class="form-group">
                <label for="car-price">Суточная аренда (сом) <span class="required">*</span></label>
                <div class="input-with-addon">
                  <input type="number" id="car-price" class="form-control" placeholder="3500" required min="1" step="0.01">
                  <span class="input-addon">сом / сут.</span>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group col-6">
                  <label for="car-year">Год выпуска</label>
                  <input type="number" id="car-year" class="form-control" placeholder="2022" min="1950" max="2027">
                </div>
                <div class="form-group col-6">
                  <label for="car-mileage">Пробег (км)</label>
                  <input type="number" id="car-mileage" class="form-control" placeholder="45000" min="0">
                </div>
              </div>

              <div class="form-group">
                <label for="car-plate">Гос. номер</label>
                <input type="text" id="car-plate" class="form-control" placeholder="01 KG 777 ABC" maxlength="20">
              </div>

              ${this.buildPhotoControlHtml('car', '')}

              <button type="submit" class="btn btn-primary btn-block" id="btn-submit-car">
                ${Icons.plus}
                <span>Добавить автомобиль</span>
              </button>
            </form>
          </div>
        </div>

        <!-- Таблица автомобилей -->
        <div class="card list-card">
          <div class="card-header">
            <div class="card-header-title">
              <span class="header-icon">${Icons.car}</span>
              <h3>Список автомобилей</h3>
            </div>
            <div class="card-header-actions">
              <div class="search-box">
                <span class="search-icon">${Icons.search}</span>
                <input type="text" id="search-car-input" placeholder="Поиск по марке или модели...">
              </div>
            </div>
          </div>

          <div class="card-body no-padding">
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Автомобиль</th>
                    <th>Год</th>
                    <th>Пробег</th>
                    <th>Гос. номер</th>
                    <th class="th-sortable" data-sort="price" id="th-car-price">
                      Суточный тариф
                      <span class="sort-icon">${Icons.sortBoth}</span>
                    </th>
                    <th style="width: 140px; text-align: right;">Действия</th>
                  </tr>
                </thead>
                <tbody id="cars-table-body">
                  <!-- Заполняется динамически -->
                </tbody>
              </table>
            </div>

            <div class="empty-state hidden" id="cars-empty-state">
              ${Icons.inbox}
              <h4>Автомобили не найдены</h4>
              <p>В автопарке пока нет записей. Воспользуйтесь формой слева для добавления первого автомобиля.</p>
            </div>

            <div id="cars-pagination-container"></div>
          </div>
        </div>
      </div>
    `;
  }

  mount() {
    this.renderTable(store.cars);
    this.updateStats();

    // Загружаем данные для экрана (с учётом пагинации и сортировки)
    this.fetchData();

    // Реактивное обновление таблицы при изменении списка машин в Store
    this.unsubscribeList.push(
      store.subscribe('cars:changed', (cars) => {
        this.renderTable(cars);
        this.updateStats();
      })
    );

    // Сортировка по цене
    const sortTh = this.container.querySelector('#th-car-price');
    this.addListener(sortTh, 'click', () => {
      if (this.currentSort === 'asc') {
        this.currentSort = 'desc';
      } else if (this.currentSort === 'desc') {
        this.currentSort = null;
      } else {
        this.currentSort = 'asc';
      }
      this.updateSortIndicator(sortTh, this.currentSort);
      this.fetchData();
    });

    // Обработчик серверного поиска с Debounce
    const searchInput = this.container.querySelector('#search-car-input');
    let debounceTimer;
    this.addListener(searchInput, 'input', (e) => {
      clearTimeout(debounceTimer);
      this.currentSearch = e.target.value;
      debounceTimer = setTimeout(() => this.fetchData(), 300);
    });

    // Обработчик добавления автомобиля
    const form = this.container.querySelector('#add-car-form');
    const photoControl = this.bindPhotoControl(form, 'car');

    this.addListener(form, 'submit', async (e) => {
      e.preventDefault();
      const brand = form.querySelector('#car-brand').value;
      const model = form.querySelector('#car-model').value;
      const price_per_day = form.querySelector('#car-price').value;
      const year = form.querySelector('#car-year').value;
      const mileage_km = form.querySelector('#car-mileage').value;
      const license_plate = form.querySelector('#car-plate').value;
      const photo_url = form.querySelector('#car-photo-url').value;

      const payload = {
        brand,
        model,
        price_per_day,
        year: year ? Number(year) : null,
        mileage_km: mileage_km ? Number(mileage_km) : null,
        license_plate: license_plate ? license_plate.trim() : null,
        photo_url: photo_url ? photo_url.trim() : null
      };

      const validation = Validators.car(payload);
      if (!validation.isValid) {
        Toast.warning(validation.errors[0]);
        return;
      }

      const submitBtn = form.querySelector('#btn-submit-car');
      submitBtn.disabled = true;
      submitBtn.classList.add('btn-loading');

      try {
        await store.createCar(payload);
        Toast.success(`Автомобиль ${brand} ${model} успешно добавлен в автопарк!`);
        form.reset();
        photoControl.setPreview('');
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось добавить авто');
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-loading');
      }
    });

    // Делегирование событий клика для фото, редактирования и удаления
    const tbody = this.container.querySelector('#cars-table-body');
    this.addListener(tbody, 'click', (e) => {
      const photoBtn = e.target.closest('[data-action="preview-photo"]');
      if (photoBtn) {
        const carId = Number(photoBtn.dataset.id);
        this.openPhotoModal(carId);
        return;
      }

      const editBtn = e.target.closest('[data-action="edit-car"]');
      if (editBtn) {
        const carId = Number(editBtn.dataset.id);
        this.openEditModal(carId);
        return;
      }

      const deleteBtn = e.target.closest('[data-action="delete-car"]');
      if (deleteBtn) {
        const carId = Number(deleteBtn.dataset.id);
        this.confirmDelete(carId);
      }
    });
  }

  async fetchData(skip = 0) {
    try {
      await store.fetchPage('cars', {
        search: this.currentSearch || undefined,
        sort: this.currentSort || undefined,
        skip,
        limit: 20
      });
      this.renderPagination();
    } catch (err) {
      Toast.error(err.message);
    }
  }

  updateSortIndicator(th, direction) {
    const icon = th.querySelector('.sort-icon');
    if (!icon) return;
    th.classList.remove('th-sort-asc', 'th-sort-desc', 'th-sort-none');
    if (direction === 'asc') {
      th.classList.add('th-sort-asc');
      icon.innerHTML = Icons.sortAsc;
    } else if (direction === 'desc') {
      th.classList.add('th-sort-desc');
      icon.innerHTML = Icons.sortDesc;
    } else {
      th.classList.add('th-sort-none');
      icon.innerHTML = Icons.sortBoth;
    }
  }

  renderPagination() {
    const container = this.container.querySelector('#cars-pagination-container');
    if (!container) return;
    container.innerHTML = '';
    const pag = store.getPagination('cars');
    const el = Pagination.render({
      total: pag.total,
      skip: pag.skip,
      limit: pag.limit,
      onPageChange: (newSkip) => this.fetchData(newSkip)
    });
    container.appendChild(el);
  }

  renderTable(cars) {
    const tbody = this.container.querySelector('#cars-table-body');
    const emptyState = this.container.querySelector('#cars-empty-state');
    if (!tbody || !emptyState) return;

    tbody.innerHTML = '';

    if (!cars || cars.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    cars.forEach(car => {
      const tr = document.createElement('tr');
      const photoHtml = car.photo_url
        ? `<img src="${Formatters.escape(car.photo_url)}" alt="${Formatters.escape(`${car.brand} ${car.model}`)}" class="car-thumb" data-action="preview-photo" data-id="${car.car_id}" title="Нажмите для увеличения">`
        : `<div class="car-thumb-placeholder" title="Фото не загружено">${Icons.image}</div>`;

      tr.innerHTML = `
        <td>
          <div class="car-cell-with-photo">
            ${photoHtml}
            <div>
              <strong>${Formatters.escape(car.brand)}</strong>
              <div style="color: var(--text-secondary); font-size: 0.8125rem;">${Formatters.escape(car.model)}</div>
            </div>
          </div>
        </td>
        <td>${car.year ? `<span class="badge badge-secondary">${car.year}</span>` : '<span class="text-muted">—</span>'}</td>
        <td>${car.mileage_km != null ? `<span style="display:inline-flex; align-items:center; gap:4px; font-size:0.875rem;">${Icons.gauge} ${new Intl.NumberFormat('ru-RU').format(car.mileage_km)} км</span>` : '<span class="text-muted">—</span>'}</td>
        <td>${car.license_plate ? `<span class="badge badge-info" style="font-family:monospace; letter-spacing:0.04em;">${Formatters.escape(car.license_plate)}</span>` : '<span class="text-muted">—</span>'}</td>
        <td>
          <span class="price-tag">${Formatters.currency(car.price_per_day)}</span>
          <small class="text-muted">/ сут.</small>
        </td>
        <td>
          <div class="cell-actions">
            <button class="btn btn-sm btn-outline-primary" data-action="edit-car" data-id="${car.car_id}" title="Редактировать">
              ${Icons.edit}
              <span>Изменить</span>
            </button>
            <button class="btn btn-sm btn-outline-danger" data-action="delete-car" data-id="${car.car_id}" title="Удалить">
              ${Icons.trash}
            </button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    this.renderPagination();
  }

  updateStats() {
    const totalEl = this.container.querySelector('#cars-total-stat');
    const avgEl = this.container.querySelector('#cars-avg-stat');
    const maxEl = this.container.querySelector('#cars-max-stat');
    const minEl = this.container.querySelector('#cars-min-stat');

    const pag = store.getPagination('cars');
    if (totalEl) totalEl.textContent = pag.total || store.cars.length;

    const prices = store.cars.map(c => Number(c.price_per_day)).filter(p => p > 0);
    if (avgEl) {
      const avg = prices.length > 0 ? prices.reduce((s, p) => s + p, 0) / prices.length : 0;
      avgEl.textContent = Formatters.currency(avg);
    }
    if (maxEl) maxEl.textContent = prices.length > 0 ? Formatters.currency(Math.max(...prices)) : '0 сом';
    if (minEl) minEl.textContent = prices.length > 0 ? Formatters.currency(Math.min(...prices)) : '0 сом';
  }

  openEditModal(carId) {
    const car = store.getCarById(carId);
    if (!car) return;

    Modal.open({
      title: `Редактирование: ${car.brand} ${car.model}`,
      content: `
        <form id="edit-car-form" novalidate>
          <div class="form-group">
            <label for="edit-car-brand">Марка производителя <span class="required">*</span></label>
            <input type="text" id="edit-car-brand" class="form-control" value="${Formatters.escape(car.brand)}" required minlength="2" maxlength="50">
          </div>
          <div class="form-group">
            <label for="edit-car-model">Модель автомобиля <span class="required">*</span></label>
            <input type="text" id="edit-car-model" class="form-control" value="${Formatters.escape(car.model)}" required minlength="2" maxlength="50">
          </div>
          <div class="form-group">
            <label for="edit-car-price">Суточный тариф (сом) <span class="required">*</span></label>
            <input type="number" id="edit-car-price" class="form-control" value="${car.price_per_day}" required min="1" step="0.01">
          </div>
          <div class="form-row">
            <div class="form-group col-6">
              <label for="edit-car-year">Год выпуска</label>
              <input type="number" id="edit-car-year" class="form-control" value="${car.year || ''}" placeholder="2022" min="1950" max="2027">
            </div>
            <div class="form-group col-6">
              <label for="edit-car-mileage">Пробег (км)</label>
              <input type="number" id="edit-car-mileage" class="form-control" value="${car.mileage_km != null ? car.mileage_km : ''}" placeholder="45000" min="0">
            </div>
          </div>
          <div class="form-group">
            <label for="edit-car-plate">Гос. номер</label>
            <input type="text" id="edit-car-plate" class="form-control" value="${Formatters.escape(car.license_plate || '')}" placeholder="01 KG 777 ABC" maxlength="20">
          </div>
          ${this.buildPhotoControlHtml('edit-car', car.photo_url || '')}
        </form>
      `,
      footer: `
        <button type="button" class="btn btn-secondary btn-cancel-edit">Отмена</button>
        <button type="submit" form="edit-car-form" class="btn btn-primary btn-save-edit">Сохранить изменения</button>
      `,
      onMount: (dialog, close) => {
        dialog.querySelector('.btn-cancel-edit').addEventListener('click', close);
        const editForm = dialog.querySelector('#edit-car-form');
        this.bindPhotoControl(editForm, 'edit-car');

        editForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const brand = editForm.querySelector('#edit-car-brand').value;
          const model = editForm.querySelector('#edit-car-model').value;
          const price_per_day = editForm.querySelector('#edit-car-price').value;
          const year = editForm.querySelector('#edit-car-year').value;
          const mileage_km = editForm.querySelector('#edit-car-mileage').value;
          const license_plate = editForm.querySelector('#edit-car-plate').value;
          const photo_url = editForm.querySelector('#edit-car-photo-url').value;

          const payload = {
            brand,
            model,
            price_per_day,
            year: year ? Number(year) : null,
            mileage_km: mileage_km ? Number(mileage_km) : null,
            license_plate: license_plate ? license_plate.trim() : null,
            photo_url: photo_url ? photo_url.trim() : null
          };

          const validation = Validators.car(payload);
          if (!validation.isValid) {
            Toast.warning(validation.errors[0]);
            return;
          }

          const saveBtn = dialog.querySelector('.btn-save-edit');
          saveBtn.disabled = true;
          saveBtn.classList.add('btn-loading');

          try {
            await store.updateCar(carId, payload);
            Toast.success('Данные автомобиля успешно обновлены!');
            close();
          } catch (err) {
            Toast.error(err.message, 'Ошибка обновления');
          } finally {
            saveBtn.disabled = false;
            saveBtn.classList.remove('btn-loading');
          }
        });
      }
    });
  }

  async confirmDelete(carId) {
    const car = store.getCarById(carId);
    const carName = car ? `${car.brand} ${car.model}` : 'автомобиль';

    const confirmed = await Modal.confirm({
      title: 'Удаление автомобиля',
      message: `Вы действительно хотите удалить автомобиль «${carName}»? Все связанные договоры аренды станут недоступны.`,
      confirmText: 'Удалить автомобиль'
    });

    if (confirmed) {
      try {
        await store.deleteCar(carId);
        Toast.success(`Автомобиль «${carName}» успешно удалён из базы`);
        this.fetchData();
      } catch (err) {
        Toast.error(err.message, 'Не удалось удалить');
      }
    }
  }

  buildPhotoControlHtml(prefix, currentUrl = '') {
    const escapedUrl = Formatters.escape(currentUrl || '');
    return `
      <div class="form-group">
        <label for="${prefix}-photo-url">Фотография автомобиля</label>
        <div class="photo-upload-box">
          <div class="photo-preview-frame" id="${prefix}-photo-preview">
            ${currentUrl
              ? `<img src="${escapedUrl}" alt="Фото автомобиля"><button type="button" class="photo-clear-btn" id="${prefix}-photo-clear" title="Удалить фото">${Icons.x}</button>`
              : `<div class="photo-preview-empty">${Icons.image}<span>Фото не выбрано</span></div>`
            }
          </div>
          <div class="photo-upload-actions">
            <input type="file" id="${prefix}-photo-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
            <button type="button" class="btn btn-sm btn-secondary" id="${prefix}-photo-upload-btn" style="flex-shrink: 0;">
              ${Icons.upload}
              <span>Загрузить файл</span>
            </button>
            <input type="text" id="${prefix}-photo-url" class="form-control" value="${escapedUrl}" placeholder="Или вставьте URL фото..." maxlength="500" style="font-size: 0.8rem; padding: 6px 10px;">
          </div>
        </div>
        <small class="form-hint">JPG, PNG или WEBP до 5 МБ, либо внешняя ссылка на изображение</small>
      </div>
    `;
  }

  bindPhotoControl(rootEl, prefix) {
    const fileInput = rootEl.querySelector(`#${prefix}-photo-file`);
    const uploadBtn = rootEl.querySelector(`#${prefix}-photo-upload-btn`);
    const urlInput = rootEl.querySelector(`#${prefix}-photo-url`);
    const previewEl = rootEl.querySelector(`#${prefix}-photo-preview`);

    const setPreview = (url) => {
      if (urlInput && urlInput.value !== url) {
        urlInput.value = url;
      }
      if (!previewEl) return;
      if (url) {
        previewEl.innerHTML = `
          <img src="${Formatters.escape(url)}" alt="Фото автомобиля">
          <button type="button" class="photo-clear-btn" id="${prefix}-photo-clear" title="Убрать фото">${Icons.x}</button>
        `;
        const clearBtn = previewEl.querySelector(`#${prefix}-photo-clear`);
        if (clearBtn) {
          clearBtn.addEventListener('click', () => setPreview(''));
        }
        const img = previewEl.querySelector('img');
        if (img) {
          img.addEventListener('error', () => {
            Toast.warning('Не удалось загрузить изображение по указанной ссылке');
          });
        }
      } else {
        previewEl.innerHTML = `<div class="photo-preview-empty">${Icons.image}<span>Фото не выбрано</span></div>`;
      }
    };

    const existingClear = previewEl?.querySelector(`#${prefix}-photo-clear`);
    if (existingClear) {
      existingClear.addEventListener('click', () => setPreview(''));
    }

    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
          Toast.warning('Выберите файл изображения (JPG, PNG, WEBP или GIF)');
          fileInput.value = '';
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          Toast.warning('Размер файла не должен превышать 5 МБ');
          fileInput.value = '';
          return;
        }

        const reader = new FileReader();
        reader.onload = async () => {
          uploadBtn.disabled = true;
          uploadBtn.classList.add('btn-loading');
          try {
            const res = await CarsApi.uploadPhoto(reader.result);
            setPreview(res.photo_url);
            Toast.success('Фотография загружена');
          } catch (err) {
            Toast.error(err.message, 'Ошибка загрузки фото');
          } finally {
            uploadBtn.disabled = false;
            uploadBtn.classList.remove('btn-loading');
            fileInput.value = '';
          }
        };
        reader.readAsDataURL(file);
      });
    }

    if (urlInput) {
      urlInput.addEventListener('change', () => setPreview(urlInput.value.trim()));
    }

    return { setPreview };
  }

  openPhotoModal(carId) {
    const car = store.getCarById(carId);
    if (!car || !car.photo_url) return;

    Modal.open({
      title: `${Formatters.escape(car.brand)} ${Formatters.escape(car.model)}`,
      size: 'md',
      content: `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <img src="${Formatters.escape(car.photo_url)}" alt="${Formatters.escape(`${car.brand} ${car.model}`)}" class="car-modal-photo">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;">
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${car.year ? `<span class="badge badge-secondary">${car.year} г.</span>` : ''}
              ${car.mileage_km != null ? `<span class="badge badge-secondary">${new Intl.NumberFormat('ru-RU').format(car.mileage_km)} км</span>` : ''}
              ${car.license_plate ? `<span class="badge badge-info" style="font-family: monospace;">${Formatters.escape(car.license_plate)}</span>` : ''}
            </div>
            <strong class="price-tag">${Formatters.currency(car.price_per_day)} / сут.</strong>
          </div>
        </div>
      `
    });
  }
}
