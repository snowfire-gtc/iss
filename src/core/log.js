// Минимальный логгер. В dev — цветной, в prod — тихий.
const LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const isDev = import.meta.env.DEV;

export const log = {
  level: isDev ? 'debug' : 'info',
  _emit(lvl, args) {
    if (LEVELS[lvl] < LEVELS[this.level]) return;
    const tag = `[orbital:${lvl}]`;
    // eslint-disable-next-line no-console
    console[lvl === 'debug' ? 'log' : lvl](tag, ...args);
  },
  debug(...a) { this._emit('debug', a); },
  info (...a) { this._emit('info',  a); },
  warn (...a) { this._emit('warn',  a); },
  error(...a) { this._emit('error', a); },
};