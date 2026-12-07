// domain/systems/orbitPropagate.js
// Обновляет M0 (среднюю аномалию) и вычисляет позицию станции в ECI.
// Сохраняет позицию в world.station.eci для использования другими системами.

import { propagate } from '../orbit/propagator.js';
import { altitudeFromRadius, visVivaSpeed } from '../orbit/elements.js';

export const orbitPropagateSystem = {
  id: 'orbitPropagate',
  phase: 'orbit',
  interval: 1, // каждый тик
  offset: 0,
  update(world, _dt, ctx) {
    const { eci, rMag } = propagate(world.orbit, world.tick);

    // Сохраняем позицию станции.
    world.station.eci = eci;
    world.station.rMag = rMag;
    world.station.altitude = altitudeFromRadius(rMag);
    world.station.speed = visVivaSpeed(world.orbit.a, rMag);

    // Передаём в ctx для ephemeris.
    ctx.stationEci = eci;
  },
};