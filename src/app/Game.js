// app/Game.js
import { EventBus } from '../core/EventBus.js';
import { Rng } from '../core/Rng.js';
import { Clock } from '../core/Clock.js';
import { Ids } from '../core/Ids.js';
import { createWorld } from '../domain/world.js';
import { createScheduler } from '../domain/systems.js';
import { applyCommand } from '../domain/commands.js';
import { ephemerisSystem } from '../domain/systems/ephemeris.js';
import { orbitPropagateSystem } from '../domain/systems/orbitPropagate.js';
import { powerSystem } from '../domain/systems/power.js';
import { Renderer } from '../render/Renderer.js';
import { Pick } from '../render/Pick.js';
import { ModuleCard } from '../ui/ModuleCard.js';
import { log } from '../core/log.js';

export class Game {
  constructor(container) {
    this.container = container;
    this.bus = new EventBus();
    this.rng = new Rng(1337);
    this.ids = new Ids();
    this.clock = new Clock();
    this.world = createWorld({ seed: 1337 });

    this.scheduler = createScheduler([
      orbitPropagateSystem,
      ephemerisSystem,
      powerSystem,
    ]);

    this.renderer = new Renderer(container);

    // Picking: клик по станции → событие выбора модуля.
    this.pick = new Pick(
      this.renderer.station.camera,
      this.renderer.station.scene,
      this.renderer.domElement,
      (id) => this.bus.emit('ui.moduleSelected', id)
    );

    // Карточка модуля.
    this.card = new ModuleCard(this.bus, this);

    // Аварийные события в лог.
    this.bus.on('power.blackout', () => log.warn('ЭНЕРГОСНАБЖЕНИЕ: блэкаут, нагрузка сброшена'));
    this.bus.on('power.restored', () => log.info('ЭНЕРГОСНАБЖЕНИЕ: питание восстановлено'));

    this._raf = 0;
    this._running = false;
    this._simAccum = 0;
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fpsLast = performance.now();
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
  }

  // Публичный API команд (UI, devtools, туториал).
  command(type, payload) {
    const res = applyCommand(this.world, { type, payload }, this.bus);
    if (!res.ok) log.warn('command rejected:', type, res.error);
    this.bus.flush();
    return res;
  }

  setSpeed(speed) { this.world.meta.speed = speed; this.world.meta.paused = false; }
  togglePause()  { this.world.meta.paused = !this.world.meta.paused; }

  _loop = () => {
    if (!this._running) return;
    this._raf = requestAnimationFrame(this._loop);

    const dtReal = this.clock.tick();

    if (!this.world.meta.paused) {
      this._simAccum += dtReal * this.world.meta.speed;
      const ctx = { rng: this.rng, bus: this.bus };
      let steps = 0;
      while (this._simAccum >= 1 && steps < 100) {
        this.scheduler.step(this.world, 1, ctx);
        this._simAccum -= 1;
        steps++;
      }
      this.bus.flush();
    }

    this.renderer.render(this.world, dtReal);
    this._tickFps();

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
    const set = (id, txt, cls) => {
      const el = document.getElementById(id);
      if (el) { el.textContent = txt; if (cls) el.className = cls; }
    };

    set('hud-sol', Math.floor(w.tick / 86400));
    set('hud-utc', new Date(w.epochMs + w.tick * 1000).toISOString().replace('T', ' ').slice(0, 19));
    set('hud-alt', w.station.altitude.toFixed(1));
    set('hud-vel', w.station.speed.toFixed(2));
    set('hud-illum', w.env.illum > 0.5 ? '☀' : '🌑', w.env.illum > 0.5 ? 'val' : 'warn');
    set('hud-speed', w.meta.paused ? '⏸' : `${w.meta.speed}×`);

    // Энергия.
    set('hud-gen', `${w.power.genKw.toFixed(1)}/${w.power.loadKw.toFixed(1)}`);
    const soc = (w.power.socKwh / w.power.capacityKwh) * 100;
    set('hud-soc', soc.toFixed(0), w.power.blackout ? 'bad' : soc < 30 ? 'warn' : 'val');

    // Карточка модуля.
    this.card.refresh(w);
  }
}