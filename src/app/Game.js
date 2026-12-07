// app/Game.js
import { EventBus } from '../core/EventBus.js';
import { Rng } from '../core/Rng.js';
import { Clock } from '../core/Clock.js';
import { Ids } from '../core/Ids.js';
import { createWorld } from '../domain/world.js';
import { createScheduler } from '../domain/systems.js';
import { ephemerisSystem } from '../domain/systems/ephemeris.js';
import { orbitPropagateSystem } from '../domain/systems/orbitPropagate.js';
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

    // Создаём планировщик систем.
    this.scheduler = createScheduler([
      orbitPropagateSystem,
      ephemerisSystem,
    ]);

    this.renderer = new Renderer(container);
    this._raf = 0;
    this._running = false;

    // Accumulator для шагов симуляции.
    this._simAccum = 0;

    // FPS-счётчик.
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fpsLast = performance.now();

    // HUD throttle (обновляем ~10 раз в секунду).
    this._hudLast = 0;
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

    const dtReal = this.clock.tick();

    // Шаг симуляции.
    if (!this.world.meta.paused) {
      this._simAccum += dtReal * this.world.meta.speed;
      const ctx = { rng: this.rng, bus: this.bus };
      // Шагаем по 1 секунде, но ограничим бюджет (защита от спирали).
      let steps = 0;
      while (this._simAccum >= 1 && steps < 100) {
        this.scheduler.step(this.world, 1, ctx);
        this._simAccum -= 1;
        steps++;
      }
      this.bus.flush();
    }

    // Рендер.
    this.renderer.render(this.world, dtReal);

    // FPS.
    this._tickFps();

    // HUD (throttle).
    const now = performance.now();
    if (now - this._hudLast > 100) {
      this._tickHud();
      this._hudLast = now;
    }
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
    const w = this.world;

    // Sol.
    const sol = Math.floor(w.tick / 86400);
    const solEl = document.getElementById('hud-sol');
    if (solEl) solEl.textContent = sol;

    // UTC.
    const ms = w.epochMs + w.tick * 1000;
    const date = new Date(ms);
    const utc = date.toISOString().replace('T', ' ').slice(0, 19);
    const utcEl = document.getElementById('hud-utc');
    if (utcEl) utcEl.textContent = utc;

    // Высота.
    const altEl = document.getElementById('hud-alt');
    if (altEl) altEl.textContent = w.station.altitude.toFixed(1);

    // Скорость.
    const velEl = document.getElementById('hud-vel');
    if (velEl) velEl.textContent = w.station.speed.toFixed(2);

    // Освещённость.
    const illumEl = document.getElementById('hud-illum');
    if (illumEl) {
      illumEl.textContent = w.env.illum > 0.5 ? '☀' : '🌑';
      illumEl.className = w.env.illum > 0.5 ? 'val' : 'warn';
    }

    // Скорость симуляции.
    const speedEl = document.getElementById('hud-speed');
    if (speedEl) {
      speedEl.textContent = w.meta.paused ? '⏸' : `${w.meta.speed}×`;
    }
  }

  // Публичные методы для управления (используются в devtools или UI).
  setSpeed(speed) {
    this.world.meta.speed = speed;
    this.world.meta.paused = false;
  }

  togglePause() {
    this.world.meta.paused = !this.world.meta.paused;
  }
}