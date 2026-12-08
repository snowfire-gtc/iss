// domain/world.js
import { seedStation } from './station/seed.js';

export const MU  = 398600.4418;
export const RE  = 6371.0;
export const J2  = 1.08263e-3;
export const DAY_S = 86400;

export function createWorld({ seed = 1337 } = {}) {
  const world = {
    version: 2,
    seed,
    tick: 0,
    epochMs: Date.UTC(2031, 2, 1, 0, 0, 0),

    orbit: { a: RE + 400, e: 0.0005, i: 0.9013, raan: 1.22, argp: 0.4, M0: 0.0, t0: 0 },

    env: { sunEci: [1, 0, 0], illum: 1, betaAngle: 0.0 },

    station: {
      modules: {},
      eci: [0, 0, 0],
      rMag: 0,
      altitude: 400,
      speed: 0,
    },

    power: null, // заполняет seedStation

    meta: { speed: 1, paused: false },
  };

  seedStation(world);
  return world;
}