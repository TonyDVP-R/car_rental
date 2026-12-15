/**
 * Toast.js - Компонент всплывающих уведомлений со строгими SVG-иконками
 */
import { Icons } from '../utils/icons.js';

export class Toast {
  static container = null;

  static ensureContainer() {
    if (!this.container) {
      let el = document.getElementById('toast-root');
      if (!el) {
        el = document.createElement('div');
        el.id = 'toast-root';
        el.className = 'toast-container';
        document.body.appendChild(el);
      }
      this.container = el;
    }
  }

  /**
   * Показать уведомление
   * @param {string} message - Текст уведомления
   * @param {'success'|'error'|'warning'|'info'} [type='info']
   * @param {string} [title='']
   * @param {number} [duration=4500]
   */
  static show(message, type = 'info', title = '', duration = 4500) {
    this.ensureContainer();

    const svgIcons = {
      success: Icons.toastSuccess,
      error: Icons.toastError,
      warning: Icons.toastWarning,
      info: Icons.toastInfo
    };

    const defaultTitles = {
      success: 'Успешно',
      error: 'Ошибка',
      warning: 'Внимание',
      info: 'Информация'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${svgIcons[type] || Icons.toastInfo}</div>
      <div class="toast-content">
        <div class="toast-title">${title || defaultTitles[type]}</div>
        <div class="toast-message">${message}</div>
      </div>
      <button class="toast-close" aria-label="Закрыть">${Icons.x}</button>
      <div class="toast-progress-bar" style="animation-duration: ${duration}ms;"></div>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    const dismiss = () => {
      toast.classList.add('hiding');
      setTimeout(() => toast.remove(), 250);
    };

    closeBtn.addEventListener('click', dismiss);
    this.container.appendChild(toast);

    if (duration > 0) {
      setTimeout(dismiss, duration);
    }
  }

  static success(msg, title = '') { this.show(msg, 'success', title); }
  static error(msg, title = '') { this.show(msg, 'error', title, 6000); }
  static warning(msg, title = '') { this.show(msg, 'warning', title); }
  static info(msg, title = '') { this.show(msg, 'info', title); }
}
