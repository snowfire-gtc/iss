// Простой счётчик id с префиксами. В M0 — только для модулей/событий.
export class Ids {
  constructor() { this.#n = 0; }
  #n;
  next(prefix = 'id') { return `${prefix}_${(++this.#n).toString(36)}`; }
}