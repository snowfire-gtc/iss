// domain/world.js
// (предыдущий код + дополнения)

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
      rMag: 0,            // расстояние от центра Земли [км]
      altitude: 400,      // высота над поверхностью [км]
      speed: 0,           // орбитальная скорость [км/с]
    },

    meta: {
      speed: 1,
      paused: false,
    },
  };
}