/**
 * Pagination.js - Компонент пагинации таблиц со строгими векторными иконками
 */
import { Icons } from '../utils/icons.js';

export class Pagination {
  /**
   * Рендер пагинации
   * @param {Object} options
   * @param {number} options.total - Общее количество записей
   * @param {number} options.skip - Текущий offset
   * @param {number} options.limit - Записей на страницу
   * @param {Function} options.onPageChange - Callback (newSkip) при смене страницы
   * @returns {HTMLElement}
   */
  static render({ total, skip, limit, onPageChange }) {
    const container = document.createElement('div');
    container.className = 'pagination';

    if (total <= limit) return container;

    const currentPage = Math.floor(skip / limit) + 1;
    const totalPages = Math.ceil(total / limit);

    // Текстовая информация
    const info = document.createElement('span');
    info.className = 'page-info';
    const from = skip + 1;
    const to = Math.min(skip + limit, total);
    info.textContent = `Показано ${from}–${to} из ${total}`;
    container.appendChild(info);

    const btnGroup = document.createElement('div');
    btnGroup.className = 'page-btn-group';

    // Кнопка «Назад» со стрелкой SVG
    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-btn page-btn-nav';
    prevBtn.setAttribute('aria-label', 'Предыдущая страница');
    prevBtn.innerHTML = Icons.chevronLeft;
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) onPageChange((currentPage - 2) * limit);
    });
    btnGroup.appendChild(prevBtn);

    // Номера страниц
    const maxButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);
    if (endPage - startPage < maxButtons - 1) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    if (startPage > 1) {
      btnGroup.appendChild(this._createPageBtn(1, currentPage, limit, onPageChange));
      if (startPage > 2) {
        const dots = document.createElement('span');
        dots.className = 'page-dots';
        dots.textContent = '…';
        btnGroup.appendChild(dots);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      btnGroup.appendChild(this._createPageBtn(i, currentPage, limit, onPageChange));
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        const dots = document.createElement('span');
        dots.className = 'page-dots';
        dots.textContent = '…';
        btnGroup.appendChild(dots);
      }
      btnGroup.appendChild(this._createPageBtn(totalPages, currentPage, limit, onPageChange));
    }

    // Кнопка «Вперёд» со стрелкой SVG
    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-btn page-btn-nav';
    nextBtn.setAttribute('aria-label', 'Следующая страница');
    nextBtn.innerHTML = Icons.chevronRight;
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) onPageChange(currentPage * limit);
    });
    btnGroup.appendChild(nextBtn);

    container.appendChild(btnGroup);
    return container;
  }

  static _createPageBtn(page, currentPage, limit, onPageChange) {
    const btn = document.createElement('button');
    btn.className = `page-btn${page === currentPage ? ' active' : ''}`;
    btn.textContent = page;
    btn.addEventListener('click', () => onPageChange((page - 1) * limit));
    return btn;
  }
}
