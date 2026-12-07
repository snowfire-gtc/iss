// Простая шина с отложенной доставкой.
// Симуляция эмитит события, но не подписывается на них внутри тика.
// UI/рендер/звук подписываются свободно.
export class EventBus {
  #map = new Map();
  #queue = [];

  on(type, fn) {
    let set = this.#map.get(type);
    if (!set) { set = new Set(); this.#map.set(type, set); }
    set.add(fn);
    return () => this.off(type, fn);
  }

  off(type, fn) {
    this.#map.get(type)?.delete(fn);
  }

  emit(type, payload) {
    this.#queue.push({ type, payload });
  }

  flush() {
    const q = this.#queue;
    this.#queue = [];
    for (const e of q) {
      const listeners = this.#map.get(e.type);
      if (listeners) for (const fn of listeners) fn(e.payload, e);
      const wildcard = this.#map.get('*');
      if (wildcard) for (const fn of wildcard) fn(e.payload, e);
    }
  }

  clear() {
    this.#map.clear();
    this.#queue.length = 0;
  }
}