import { Icons } from '../utils/icons.js';

export class Modal {
  static root = null;

  static ensureRoot() {
    if (!this.root) {
      let el = document.getElementById('modal-root');
      if (!el) {
        el = document.createElement('div');
        el.id = 'modal-root';
        document.body.appendChild(el);
      }
      this.root = el;
    }
  }

  /**
   * Открытие модального окна с произвольным контентом
   * @param {Object} options
   * @param {string} options.title - Заголовок модального окна
   * @param {string|HTMLElement} options.content - HTML или DOM-элемент тела окна
   * @param {string} [options.footer=''] - HTML футера
   * @param {string} [options.size='md'] - 'sm', 'md', 'lg'
   * @param {Function} [options.onMount] - Callback после добавления в DOM
   * @returns {Object} Экземпляр модального окна с методом close()
   */
  static open({ title, content, footer = '', size = 'md', onMount = null }) {
    this.ensureRoot();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop open';

    const dialog = document.createElement('div');
    dialog.className = `modal-dialog modal-dialog-${size}`;

    dialog.innerHTML = `
      <div class="modal-header">
        <h4 class="modal-title">${title}</h4>
        <button class="modal-close" aria-label="Закрыть">${Icons.x}</button>
      </div>
      <div class="modal-body"></div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    `;

    const bodyEl = dialog.querySelector('.modal-body');
    if (typeof content === 'string') {
      bodyEl.innerHTML = content;
    } else if (content instanceof HTMLElement) {
      bodyEl.appendChild(content);
    }

    backdrop.appendChild(dialog);
    this.root.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    const close = () => {
      document.removeEventListener('keydown', handleKeyDown);
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
      setTimeout(() => backdrop.remove(), 200);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') close();
    };

    dialog.querySelector('.modal-close').addEventListener('click', close);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    document.addEventListener('keydown', handleKeyDown);

    if (typeof onMount === 'function') {
      onMount(dialog, close);
    }

    return { dialog, backdrop, close };
  }

  /**
   * Диалог подтверждения опасного действия (Promise-based)
   * @param {Object} options
   * @returns {Promise<boolean>}
   */
  static confirm({ title = 'Подтверждение', message = 'Вы уверены?', confirmText = 'Удалить', confirmClass = 'btn-danger' }) {
    return new Promise((resolve) => {
      const modal = this.open({
        title,
        size: 'sm',
        content: `<p class="modal-confirm-msg">${message}</p>`,
        footer: `
          <button type="button" class="btn btn-secondary btn-cancel">Отмена</button>
          <button type="button" class="btn ${confirmClass} btn-confirm">${confirmText}</button>
        `,
        onMount: (dialog, close) => {
          dialog.querySelector('.btn-cancel').addEventListener('click', () => {
            close();
            resolve(false);
          });
          dialog.querySelector('.btn-confirm').addEventListener('click', () => {
            close();
            resolve(true);
          });
        }
      });
    });
  }
}
