// domain/world.js
// (предыдущий код + дополнения)

// Физические константы (км, с).
export const MU = 398600.4418; // гравитационный параметр Земли, км^3/с^2
export const RE = 6371;        // средний радиус Земли, км
export const J2 = 1.0826e-3;   // второй динамический формфактор (на будущее)

export function createWorld({ seed = 1337 } = {}) {
  return {
    version: 1,
    seed,
    tick: 0,
    epochMs: Date.UTC(2031, 2, 1, 0, 0, 0),

    orbit: {
      a: RE + 400,
      e: 0.0005,
      i: 0.9013,
      raan: 1.22,
      argp: 0.4,
      M0: 0.0,
      t0: 0,
    },

    env: {
      sunEci: [1, 0, 0],
      illum: 1,
      betaAngle: 0.0,
    },

    station: {
      modules: {},
      eci: [0, 0, 0],     // позиция в ECI [км]
      rMag: RE + 400,     // расстояние от центра Земли [км]
      altitude: 400,      // высота над поверхностью [км]
      speed: 0,           // орбитальная скорость [км/с]
    },

    meta: {
      speed: 1,
      paused: false,
    },
  };
}