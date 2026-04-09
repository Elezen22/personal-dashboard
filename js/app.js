/* =============================================================
   Personal Dashboard — app.js
   All logic lives here: Storage, Greeting, Timer, TodoList, Links
   ============================================================= */

'use strict';

/* -------------------------------------------------------------
   Storage module
   Wraps localStorage with JSON serialisation and a feature check.
   ------------------------------------------------------------- */
const Storage = {
  /** Returns parsed value for key, or fallback on miss / parse error. */
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  },

  /** Serialises value and writes it to localStorage. No-op when storage is unavailable. */
  set(key, value) {
    if (!this.isAvailable()) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // write silently fails on quota errors
    }
  },

  /** Returns true when localStorage is readable and writable. */
  isAvailable() {
    try {
      const probe = '__pd_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  },
};

/* -------------------------------------------------------------
   Greeting widget
   Displays current time, date, and a time-of-day greeting.
   ------------------------------------------------------------- */
const Greeting = {
  _name: '',

  init() {
    this._name = Storage.get('pd_name', '');
    const nameInput = document.getElementById('name-input');
    if (nameInput && this._name) nameInput.value = this._name;

    this._render();
    setInterval(() => this._render(), 1000);

    const saveBtn = document.getElementById('name-save');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const input = document.getElementById('name-input');
        if (input) this.setName(input.value.trim());
      });
    }
  },

  setName(name) {
    this._name = name;
    Storage.set('pd_name', name);
    this._render();
  },

  _render() {
    const now = new Date();
    const hour = now.getHours();
    const minutes = now.getMinutes();

    const timeEl = document.getElementById('greeting-time');
    if (timeEl) {
      timeEl.textContent = `${String(hour).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
    }

    const dateEl = document.getElementById('greeting-date');
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }

    const textEl = document.getElementById('greeting-text');
    if (textEl) {
      const phrase = this._getGreeting(hour);
      textEl.textContent = this._name ? `${phrase}, ${this._name}!` : phrase;
    }
  },

  /** Pure: maps hour (0–23) to a greeting phrase. */
  _getGreeting(hour) {
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 18) return 'Good afternoon';
    if (hour >= 18 && hour < 22) return 'Good evening';
    return 'Good night';
  },
};

/* -------------------------------------------------------------
   Timer widget
   Pomodoro-style countdown timer with start / stop / reset.
   ------------------------------------------------------------- */

// Timer closure state
let timerDuration = 25 * 60;   // seconds
let timerRemaining = 25 * 60;  // seconds
let timerIntervalId = null;
let timerIsRunning = false;

const Timer = {
  init() {
    const savedMinutes = Storage.get('pd_pomodoro_duration', 25);
    timerDuration = savedMinutes * 60;
    timerRemaining = timerDuration;

    const durationInput = document.getElementById('duration-input');
    if (durationInput) durationInput.value = savedMinutes;

    this._render();

    document.getElementById('timer-start')?.addEventListener('click', () => this.start());
    document.getElementById('timer-stop')?.addEventListener('click', () => this.stop());
    document.getElementById('timer-reset')?.addEventListener('click', () => this.reset());
    document.getElementById('duration-save')?.addEventListener('click', () => {
      const input = document.getElementById('duration-input');
      if (input) this.setDuration(parseInt(input.value, 10));
    });
  },

  start() {
    if (timerIsRunning) return;
    timerIsRunning = true;
    timerIntervalId = setInterval(() => this._tick(), 1000);
    this._render();
  },

  stop() {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    timerIsRunning = false;
    this._render();
  },

  reset() {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    timerIsRunning = false;
    timerRemaining = timerDuration;
    this._render();
  },

  setDuration(minutes) {
    const errorEl = document.getElementById('duration-error');
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
      if (errorEl) errorEl.textContent = 'Please enter a whole number between 1 and 120.';
      return;
    }
    if (errorEl) errorEl.textContent = '';
    timerDuration = minutes * 60;
    Storage.set('pd_pomodoro_duration', minutes);
    this.reset();
  },

  _tick() {
    timerRemaining -= 1;
    if (timerRemaining <= 0) {
      timerRemaining = 0;
      this._render();
      this._notify();
      this.stop();
    } else {
      this._render();
    }
  },

  _render() {
    const display = document.getElementById('timer-display');
    if (display) display.textContent = this._formatTime(timerRemaining);

    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = timerIsRunning;
    if (stopBtn) stopBtn.disabled = !timerIsRunning;
  },

  _notify() {
    const tryNotification = () => {
      if (!('Notification' in window)) return false;
      if (Notification.permission === 'granted') {
        new Notification('Focus session complete!', { body: 'Time to take a break.' });
        return true;
      }
      if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Focus session complete!', { body: 'Time to take a break.' });
          } else {
            beep();
          }
        });
        return true;
      }
      return false;
    };

    const beep = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 1);
      } catch {
        // audio not available — silent fallback
      }
    };

    if (!tryNotification()) beep();
  },

  /** Pure: converts total seconds to "MM:SS" string. */
  _formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },
};

/* -------------------------------------------------------------
   TodoList widget
   Manages an array of Task objects persisted to localStorage.
   ------------------------------------------------------------- */
let todoTasks = [];
let todoSortOrder = 'default';

const TodoList = {
  init() {
    todoTasks = Storage.get('pd_tasks', []);
    todoSortOrder = Storage.get('pd_tasks_sort', 'default');

    const sortEl = document.getElementById('task-sort');
    if (sortEl) {
      sortEl.value = todoSortOrder;
      sortEl.addEventListener('change', () => {
        todoSortOrder = sortEl.value;
        Storage.set('pd_tasks_sort', todoSortOrder);
        this._render();
      });
    }

    this._render();

    document.getElementById('task-add')?.addEventListener('click', () => {
      const input = document.getElementById('task-input');
      if (input) {
        this.addTask(input.value);
        input.value = '';
      }
    });

    document.getElementById('task-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const input = e.target;
        this.addTask(input.value);
        input.value = '';
      }
    });
  },

  addTask(label) {
    const errorEl = document.getElementById('task-error');
    if (!label || !label.trim()) {
      if (errorEl) errorEl.textContent = 'Task label cannot be empty.';
      return;
    }
    // Prevent duplicate tasks (case-insensitive)
    const normalized = label.trim().toLowerCase();
    if (todoTasks.some(t => t.label.toLowerCase() === normalized)) {
      if (errorEl) errorEl.textContent = 'Task already exists.';
      return;
    }
    if (errorEl) errorEl.textContent = '';
    const task = {
      id: Date.now().toString(),
      label: label.trim(),
      done: false,
      createdAt: Date.now(),
    };
    todoTasks.push(task);
    this._persist();
    this._render();
  },

  toggleTask(id) {
    const task = todoTasks.find(t => t.id === id);
    if (task) {
      task.done = !task.done;
      this._persist();
      this._render();
    }
  },

  editTask(id, newLabel) {
    if (!newLabel || !newLabel.trim()) return;
    const task = todoTasks.find(t => t.id === id);
    if (task) {
      task.label = newLabel.trim();
      this._persist();
      this._render();
    }
  },

  deleteTask(id) {
    todoTasks = todoTasks.filter(t => t.id !== id);
    this._persist();
    this._render();
  },

  _persist() {
    Storage.set('pd_tasks', todoTasks);
  },

  _sorted() {
    const copy = [...todoTasks];
    if (todoSortOrder === 'az') return copy.sort((a, b) => a.label.localeCompare(b.label));
    if (todoSortOrder === 'za') return copy.sort((a, b) => b.label.localeCompare(a.label));
    if (todoSortOrder === 'done') return copy.sort((a, b) => Number(a.done) - Number(b.done));
    if (todoSortOrder === 'undone') return copy.sort((a, b) => Number(b.done) - Number(a.done));
    return copy;
  },

  _render() {
    const list = document.getElementById('task-list');
    if (!list) return;
    list.innerHTML = '';
    this._sorted().forEach(task => list.appendChild(this._renderItem(task)));
  },

  _renderItem(task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;

    // Toggle button
    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = task.done ? '✓' : '○';
    toggleBtn.setAttribute('aria-label', task.done ? 'Mark incomplete' : 'Mark complete');
    toggleBtn.style.cssText = 'background:none;border:1px solid var(--border);color:var(--text);min-width:1.8rem;padding:0.1rem 0.3rem;';
    toggleBtn.addEventListener('click', () => this.toggleTask(task.id));

    // Label
    const labelSpan = document.createElement('span');
    labelSpan.className = 'task-label';
    labelSpan.textContent = task.label;

    // Edit button
    const editBtn = document.createElement('button');
    editBtn.textContent = '✏️';
    editBtn.setAttribute('aria-label', 'Edit task');
    editBtn.style.cssText = 'background:none;border:none;color:var(--text-muted);padding:0.1rem 0.3rem;font-size:0.85rem;';
    editBtn.addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'text';
      input.value = task.label;
      input.style.flex = '1';
      labelSpan.replaceWith(input);
      input.focus();

      const save = () => {
        const newLabel = input.value.trim();
        if (newLabel) {
          this.editTask(task.id, newLabel);
        } else {
          input.replaceWith(labelSpan);
        }
      };

      input.addEventListener('blur', save);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); save(); }
        if (e.key === 'Escape') { input.replaceWith(labelSpan); }
      });
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '🗑️';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.style.cssText = 'background:none;border:none;color:var(--text-muted);padding:0.1rem 0.3rem;font-size:0.85rem;';
    deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

    li.appendChild(toggleBtn);
    li.appendChild(labelSpan);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);

    return li;
  },
};

/* -------------------------------------------------------------
   Theme module
   Toggles light/dark theme on <body> and persists the choice.
   ------------------------------------------------------------- */
const Theme = {
  _STORAGE_KEY: 'pd_theme',
  _DARK: 'dark',
  _LIGHT: 'light',

  init() {
    const saved = Storage.get(this._STORAGE_KEY, this._LIGHT);
    this._apply(saved);

    document.getElementById('theme-toggle')?.addEventListener('click', () => this.toggle());
  },

  toggle() {
    const current = document.body.getAttribute('data-theme') === this._DARK
      ? this._DARK
      : this._LIGHT;
    const next = current === this._DARK ? this._LIGHT : this._DARK;
    this._apply(next);
    Storage.set(this._STORAGE_KEY, next);
  },

  _apply(theme) {
    if (theme === this._DARK) {
      document.body.setAttribute('data-theme', this._DARK);
    } else {
      document.body.removeAttribute('data-theme');
    }
    this._updateIcon(theme);
  },

  _updateIcon(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    // Show 🌙 in light mode (click to go dark), ☀️ in dark mode (click to go light)
    btn.textContent = theme === this._DARK ? '☀️' : '🌙';
  },
};

/* -------------------------------------------------------------
   Links widget
   Manages an array of QuickLink objects persisted to localStorage.
   ------------------------------------------------------------- */
let quickLinks = [];

const Links = {
  init() {
    quickLinks = Storage.get('pd_links', []);
    this._render();

    document.getElementById('link-add')?.addEventListener('click', () => {
      const labelInput = document.getElementById('link-label-input');
      const urlInput = document.getElementById('link-url-input');
      if (labelInput && urlInput) {
        this.addLink(labelInput.value, urlInput.value);
      }
    });
  },

  addLink(label, url) {
    const errorEl = document.getElementById('link-error');
    if (!label || !label.trim()) {
      if (errorEl) errorEl.textContent = 'Label cannot be empty.';
      return;
    }
    if (!this._isValidUrl(url)) {
      if (errorEl) errorEl.textContent = 'Please enter a valid URL.';
      return;
    }
    if (errorEl) errorEl.textContent = '';

    const link = {
      id: Date.now().toString(),
      label: label.trim(),
      url,
      createdAt: Date.now(),
    };
    quickLinks.push(link);
    this._persist();
    this._render();

    // Clear inputs after successful add
    const labelInput = document.getElementById('link-label-input');
    const urlInput = document.getElementById('link-url-input');
    if (labelInput) labelInput.value = '';
    if (urlInput) urlInput.value = '';
  },

  deleteLink(id) {
    quickLinks = quickLinks.filter(l => l.id !== id);
    this._persist();
    this._render();
  },

  _persist() {
    Storage.set('pd_links', quickLinks);
  },

  _render() {
    const list = document.getElementById('links-list');
    if (!list) return;
    list.innerHTML = '';
    quickLinks.forEach(link => list.appendChild(this._renderItem(link)));
  },

  _renderItem(link) {
    const wrapper = document.createElement('div');

    const anchor = document.createElement('a');
    anchor.className = 'link-btn';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = link.label;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'link-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.setAttribute('aria-label', `Delete ${link.label}`);
    deleteBtn.addEventListener('click', () => this.deleteLink(link.id));

    wrapper.appendChild(anchor);
    wrapper.appendChild(deleteBtn);

    return wrapper;
  },

  /** Pure: returns true iff url is parseable by the URL constructor. */
  _isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },
};

/* -------------------------------------------------------------
   Initialisation
   ------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!Storage.isAvailable()) {
    const warning = document.getElementById('storage-warning');
    if (warning) warning.classList.remove('hidden');
  }

  Theme.init();
  Greeting.init();
  Timer.init();
  TodoList.init();
  Links.init();
});
