// Оркестратор. В M0 — создаёт renderer, крутит пустой цикл.
import { EventBus } from '../core/EventBus.js';
import { Rng } from '../core/Rng.js';
import { Clock } from '../core/Clock.js';
import { Ids } from '../core/Ids.js';
import { createWorld } from '../domain/world.js';
import { Renderer } from '../render/Renderer.js';
import { log } from '../core/log.js';

export class Game {
  constructor(container) {
    this.container = container;
    this.bus = new EventBus();
    this.rng = new Rng(1337);
    this.ids = new Ids();
    this.clock = new Clock();
    this.world = createWorld({ seed: 1337 });

    this.renderer = new Renderer(container);
    this._raf = 0;
    this._running = false;

    // FPS-счётчик.
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fpsLast = performance.now();
  }

  start() {
    log.info('Game.start');
    this.clock.start();
    this._running = true;
    this._loop();
  }

  stop() {
    this._running = false;
    cancelAnimationFrame(this._raf);
    this.renderer.dispose();
    log.info('Game.stop');
  }

  _loop = () => {
    if (!this._running) return;
    this._raf = requestAnimationFrame(this._loop);

    const dt = this.clock.tick();
    // В M0 симуляция не шагает — просто рендерим.
    this.renderer.render(this.world, dt);
    this._tickFps();
    this._tickHud();
  };

  _tickFps() {
    this._fpsFrames++;
    const now = performance.now();
    this._fpsAccum += now - this._fpsLast;
    this._fpsLast = now;
    if (this._fpsAccum >= 500) {
      const fps = (this._fpsFrames * 1000) / this._fpsAccum;
      const el = document.getElementById('hud-fps');
      if (el) el.textContent = fps.toFixed(0);
      this._fpsFrames = 0;
      this._fpsAccum = 0;
    }
  }

  _tickHud() {
    // В M0 — только заглушки. Заполним в Шаге 6.
  }
}