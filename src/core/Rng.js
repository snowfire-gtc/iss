// Mulberry32 — быстрый, детерминированный, 32-битный seed.
// Единственный источник случайности в домене. Math.random() запрещён.
export class Rng {
  constructor(seed = 1) {
    this.state = seed >>> 0;
  }

  // Возвращает число в [0, 1).
  next() {
    let t = (this.state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // Целое в [min, max] включительно.
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  // Вещественное в [min, max).
  float(min, max) {
    return min + this.next() * (max - min);
  }

  // Выбор из массива.
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }

  // Состояние для save/load.
  snapshot() { return this.state; }
  restore(s) { this.state = s >>> 0; }
}