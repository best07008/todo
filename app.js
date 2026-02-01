/**
 * TODOアプリ - メインロジック
 * shadcn/ui風のモダンなデザインを持つTODOアプリ
 */

class TodoApp {
  constructor() {
    this.todos = [];
    this.editingId = null;
    this.storageKey = 'todo-app-todos';

    // DOM要素
    this.form = document.getElementById('todo-form');
    this.input = document.getElementById('todo-input');
    this.list = document.getElementById('todo-list');
    this.emptyState = document.getElementById('empty-state');

    this.init();
  }

  /**
   * アプリケーションを初期化
   */
  init() {
    this.loadFromStorage();
    this.bindEvents();
    this.render();
  }

  /**
   * イベントリスナーをバインド
   */
  bindEvents() {
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });

    this.list.addEventListener('click', (e) => {
      const todoItem = e.target.closest('[data-id]');
      if (!todoItem) return;

      const id = parseInt(todoItem.dataset.id);

      // チェックボックスクリック
      if (e.target.classList.contains('todo-checkbox')) {
        this.toggleTodo(id);
        return;
      }

      // 編集ボタンクリック
      if (e.target.closest('.btn-edit')) {
        this.startEdit(id);
        return;
      }

      // 削除ボタンクリック
      if (e.target.closest('.btn-delete')) {
        this.deleteTodo(id);
        return;
      }

      // 保存ボタンクリック（編集モード）
      if (e.target.closest('.btn-save')) {
        this.saveEdit(id);
        return;
      }

      // キャンセルボタンクリック（編集モード）
      if (e.target.closest('.btn-cancel')) {
        this.cancelEdit();
        return;
      }
    });

    // 編集中のEnterキーとEscapeキー
    this.list.addEventListener('keydown', (e) => {
      if (e.target.classList.contains('edit-input')) {
        const todoItem = e.target.closest('[data-id]');
        const id = parseInt(todoItem.dataset.id);

        if (e.key === 'Enter') {
          e.preventDefault();
          this.saveEdit(id);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.cancelEdit();
        }
      }
    });
  }

  /**
   * フォーム送信ハンドラー
   */
  handleSubmit() {
    const text = this.input.value.trim();
    if (!text) return;

    this.addTodo(text);
    this.input.value = '';
    this.input.focus();
  }

  /**
   * TODOを追加
   */
  addTodo(text) {
    const todo = {
      id: Date.now(),
      text,
      completed: false,
      createdAt: Date.now()
    };

    this.todos.unshift(todo);
    this.saveToStorage();
    this.render();
  }

  /**
   * TODOの完了状態を切り替え
   */
  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.saveToStorage();
      this.render();
    }
  }

  /**
   * 編集モードを開始
   */
  startEdit(id) {
    this.editingId = id;
    this.render();
  }

  /**
   * 編集を保存
   */
  saveEdit(id) {
    const input = document.querySelector(`[data-id="${id}"] .edit-input`);
    if (input) {
      const newText = input.value.trim();
      if (newText) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
          todo.text = newText;
          this.saveToStorage();
        }
      }
    }
    this.editingId = null;
    this.render();
  }

  /**
   * 編集をキャンセル
   */
  cancelEdit() {
    this.editingId = null;
    this.render();
  }

  /**
   * TODOを削除
   */
  deleteTodo(id) {
    const todoItem = document.querySelector(`[data-id="${id}"]`);
    if (todoItem) {
      // フェードアウトアニメーション
      todoItem.classList.add('animate-fade-out');
      setTimeout(() => {
        this.todos = this.todos.filter(t => t.id !== id);
        this.saveToStorage();
        this.render();
      }, 200);
    }
  }

  /**
   * Local Storageに保存
   */
  saveToStorage() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
  }

  /**
   * Local Storageから読み込み
   */
  loadFromStorage() {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        this.todos = JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse todos from storage:', e);
        this.todos = [];
      }
    }
  }

  /**
   * TODOリストを描画
   */
  render() {
    // 空状態の表示を切り替え
    if (this.todos.length === 0) {
      this.emptyState.classList.remove('hidden');
      this.list.innerHTML = '';
      return;
    }

    this.emptyState.classList.add('hidden');

    this.list.innerHTML = this.todos.map((todo, index) => {
      const isEditing = this.editingId === todo.id;
      const animationClass = isEditing ? '' : 'animate-fade-in';
      const animationStyle = isEditing ? '' : `animation-delay: ${index * 0.03}s`;

      if (isEditing) {
        return this.renderEditItem(todo, animationClass, animationStyle);
      }

      return this.renderTodoItem(todo, animationClass, animationStyle);
    }).join('');
  }

  /**
   * 通常のTODOアイテムを描画
   */
  renderTodoItem(todo, animationClass, animationStyle) {
    return `
      <li
        class="todo-item ${animationClass}"
        style="${animationStyle}"
        data-id="${todo.id}"
      >
        <input
          type="checkbox"
          class="todo-checkbox"
          ${todo.completed ? 'checked' : ''}
          aria-label="${todo.completed ? '未完了にする' : '完了にする'}"
        >
        <span class="todo-text ${todo.completed ? 'completed' : ''}">
          ${this.escapeHtml(todo.text)}
        </span>
        <div class="todo-actions">
          <button
            type="button"
            class="btn-action btn-edit"
            aria-label="編集"
            title="編集"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
          <button
            type="button"
            class="btn-action btn-delete danger"
            aria-label="削除"
            title="削除"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </li>
    `;
  }

  /**
   * 編集モードのTODOアイテムを描画
   */
  renderEditItem(todo, animationClass, animationStyle) {
    return `
      <li
        class="todo-item ${animationClass}"
        style="${animationStyle}"
        data-id="${todo.id}"
      >
        <input
          type="text"
          class="edit-input"
          value="${this.escapeHtml(todo.text)}"
          aria-label="TODOを編集"
          autofocus
        >
        <div class="todo-actions">
          <button
            type="button"
            class="btn-action btn-save"
            aria-label="保存"
            title="保存"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </button>
          <button
            type="button"
            class="btn-action btn-cancel"
            aria-label="キャンセル"
            title="キャンセル"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </li>
    `;
  }

  /**
   * HTML文字列をエスケープ
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// アプリケーションを初期化
document.addEventListener('DOMContentLoaded', () => {
  new TodoApp();
});
