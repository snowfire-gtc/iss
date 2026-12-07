// Минимальный логгер. Работает и с Vite, и без него.
const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };

// Безопасная проверка: import.meta может быть undefined вне Vite.
let isDev = true;
try {
  isDev = import.meta.env?.DEV !== false;
} catch {
  isDev = true;
}

export const log = {
  level: isDev ? 'debug' : 'info',
  _emit(lvl, args) {
    if (LEVELS[lvl] < LEVELS[this.level]) return;
    const tag = `[orbital:${lvl}]`;
    console[lvl === 'debug' ? 'log' : lvl](tag, ...args);
  },
  debug(...a) { this._emit('debug', a); },
  info (...a) { this._emit('info',  a); },
  warn (...a) { this._emit('warn',  a); },
  error(...a) { this._emit('error', a); },
};