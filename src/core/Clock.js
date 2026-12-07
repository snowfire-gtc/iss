// Часы реального времени с контролем dt (защита от «спирали смерти» при вкладке в фоне).
export class Clock {
  constructor({ maxDt = 0.25 } = {}) {
    this.maxDt = maxDt;
    this.last = 0;
  }

  start() {
    this.last = performance.now() / 1000;
  }

  // Возвращает dt в секундах реального времени, ограниченный maxDt.
  tick() {
    const now = performance.now() / 1000;
    let dt = now - this.last;
    if (dt > this.maxDt) dt = this.maxDt;
    this.last = now;
    return dt;
  }
}