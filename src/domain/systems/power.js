// domain/systems/power.js
import { computeFrameBasis, toLocalVec } from '../orbit/frame.js';

function computeLoad(world) {
  let load = 0;
  for (const m of Object.values(world.station.modules)) {
    if (m.status === 'offline') continue;
    load += m.drawKw ?? 0;
  }
  return load + world.power.payloadKw;
}

export const powerSystem = {
  id: 'power',
  phase: 'station',
  interval: 1,
  offset: 0,

  update(world, dt, ctx) {
    const p = world.power;
    const basis = computeFrameBasis(world);
    const sunLocal = toLocalVec(basis, world.env.sunEci);

    // Генерация: P = Pmax · cosθ · illum · (1 − деградация).
    let gen = 0;
    for (const m of Object.values(world.station.modules)) {
      if (m.defId !== 'saw_30' || m.status === 'offline') { m.outputKw = 0; continue; }

      let cosT;
      if (m.drive === 'auto') {
        // Одноосный привод вокруг Z: максимум cosθ = |проекция на XY|.
        cosT = Math.hypot(sunLocal[0], sunLocal[1]);
        m.driveAngle = Math.atan2(-sunLocal[0], sunLocal[1]);
      } else {
        // Фиксированный угол: нормаль панели (−sinφ, cosφ, 0).
        cosT = -Math.sin(m.fixedAngle) * sunLocal[0] + Math.cos(m.fixedAngle) * sunLocal[1];
      }
      cosT = Math.max(0, cosT);
      m.outputKw = m.maxKw * cosT * world.env.illum * (1 - m.degrade);
      gen += m.outputKw;
    }

    // Нагрузка и блэкаут.
    const load = computeLoad(world);
    let served = load;
    if (p.socKwh <= 0.01 && gen < load) {
      if (!p.blackout) { p.blackout = true; ctx.bus.emit('power.blackout', { gen, load }); }
      served = gen; // запитано только то, что тянет генерация
    } else if (p.blackout && gen >= load && p.socKwh > 5) {
      p.blackout = false;
      ctx.bus.emit('power.restored', {});
    }

    // Батарея.
    const net = gen - served;
    if (net >= 0) {
      p.socKwh = Math.min(p.capacityKwh, p.socKwh + (net * dt / 3600) * p.chargeEff);
    } else {
      p.socKwh = Math.max(0, p.socKwh + net * dt / 3600);
    }

    p.genKw = gen;
    p.loadKw = served;
  },
};