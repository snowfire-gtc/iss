// ui/ModuleCard.js
export class ModuleCard {
  constructor(bus, game) {
    this.game = game;
    this.current = null;
    this.structKey = '';

    this.el = document.createElement('div');
    this.el.id = 'modcard';
    document.body.appendChild(this.el);

    // Делегирование кликов (innerHTML пересоздаётся).
    this.el.addEventListener('click', (e) => {
      const act = e.target.dataset?.act;
      if (act === 'close') { this.hide(); return; }
      if (act === 'drive') {
        this.game.command('saw/setDrive', { moduleId: this.current, drive: e.target.dataset.val });
        this.structKey = '';
        return;
      }
      if (act === 'status') {
        const m = this._mod();
        this.game.command('module/setStatus', {
          moduleId: this.current,
          status: m.status === 'offline' ? 'nominal' : 'offline',
        });
        this.structKey = '';
      }
    });

    this.el.addEventListener('input', (e) => {
      if (e.target.dataset?.act === 'angle') {
        this.game.command('saw/setDrive', {
          moduleId: this.current,
          drive: 'fixed',
          angle: parseFloat(e.target.value) * Math.PI / 180,
        });
      }
    });

    bus.on('ui.moduleSelected', (id) => {
      this.current = id;
      this.structKey = '';
      this.el.style.display = id ? 'block' : 'none';
    });
  }

  _mod() { return this.game.world.station.modules[this.current]; }

  refresh(world) {
    if (!this.current) return;
    const m = world.station.modules[this.current];
    if (!m) { this.hide(); return; }
    const key = this.current + '|' + (m.drive ?? '') + '|' + m.status;
    if (key !== this.structKey) { this.structKey = key; this._build(m); }
    this._update(m);
  }

  _build(m) {
    const isSaw = m.defId === 'saw_30';
    this.el.innerHTML = `
      <span class="close" data-act="close">✕</span>
      <h3>${m.name}</h3>
      <div class="row"><span>Статус</span><span id="mc-status"></span></div>
      <div class="row"><span>Целостность</span><span id="mc-int"></span></div>
      ${isSaw ? `
        <div class="row"><span>Выработка</span><span id="mc-out"></span></div>
        <div class="row"><span>Привод</span><span>
          <button data-act="drive" data-val="auto"  class="${m.drive === 'auto'  ? 'on' : ''}">Авто</button>
          <button data-act="drive" data-val="fixed" class="${m.drive === 'fixed' ? 'on' : ''}">Фикс</button>
        </span></div>
        ${m.drive === 'fixed'
          ? `<input type="range" min="-180" max="180"
               value="${Math.round((m.fixedAngle ?? 0) * 180 / Math.PI)}" data-act="angle">`
          : ''}
      ` : ''}
      <div class="row"><button data-act="status">${m.status === 'offline' ? 'Включить' : 'Отключить'}</button></div>
    `;
  }

  _update(m) {
    const set = (sel, txt, cls) => {
      const el = this.el.querySelector(sel);
      if (el) { el.textContent = txt; if (cls) el.className = cls; }
    };
    set('#mc-status', m.status === 'offline' ? 'ОТКЛЮЧЁН' : 'НОМИНАЛ',
        m.status === 'offline' ? 'bad' : 'val');
    set('#mc-int', (m.integrity ?? 100).toFixed(0) + '%');
    if (m.defId === 'saw_30') set('#mc-out', (m.outputKw ?? 0).toFixed(2) + ' кВт');
  }

  hide() { this.current = null; this.el.style.display = 'none'; }
}