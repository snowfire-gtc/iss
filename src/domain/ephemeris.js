// domain/systems/ephemeris.js
// Обновляет env.sunEci, env.illum, env.betaAngle.
// Упрощённая модель: Солнце вращается вокруг Земли с периодом 365.25 сут.
// Тень — цилиндрическая модель.

import { RE } from '../world.js';
import { orbitNormal } from '../orbit/elements.js';

const YEAR_S = 365.25 * 86400;
const OBLIQUITY = 23.44 * Math.PI / 180; // наклон эклиптики

// Скалярное произведение.
function dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
// Длина вектора.
function len(a) { return Math.sqrt(dot(a, a)); }
// Векторное произведение.
function cross(a, b) {
  return [
    a[1]*b[2] - a[2]*b[1],
    a[2]*b[0] - a[0]*b[2],
    a[0]*b[1] - a[1]*b[0],
  ];
}

// Обновить положение Солнца.
function updateSun(world) {
  // Средняя долгота Солнца (упрощённо).
  // В эпоху кампании (t=0) Солнце в направлении +X.
  const L = (2 * Math.PI * world.tick / YEAR_S) % (2 * Math.PI);

  // Солнце в эклиптической плоскости, наклонённой на OBLIQUITY к экватору.
  // Для простоты — вращение в плоскости XY с наклоном.
  const cosL = Math.cos(L), sinL = Math.sin(L);
  const cosE = Math.cos(OBLIQUITY), sinE = Math.sin(OBLIQUITY);

  // В ECI: X = cos(L), Y = sin(L)·cos(ε), Z = sin(L)·sin(ε)
  world.env.sunEci = [cosL, sinL * cosE, sinL * sinE];
}

// Обновить β-угол (угол между Солнцем и плоскостью орбиты).
function updateBeta(world) {
  const n = orbitNormal(world.orbit);
  const s = world.env.sunEci;
  // cos(угол между n и s) = |n·s| / (|n|·|s|)
  // β = π/2 − этот угол (угол между Солнцем и плоскостью)
  const cosAlpha = Math.abs(dot(n, s)) / (len(n) * len(s));
  const alpha = Math.acos(Math.min(1, cosAlpha));
  world.env.betaAngle = Math.PI / 2 - alpha;
}

// Обновить освещённость станции (цилиндрическая модель тени).
function updateIllum(world, stationEci) {
  const s = world.env.sunEci;
  const r = stationEci;

  // Проекция r на s.
  const proj = dot(r, s);

  if (proj > 0) {
    // Станция на дневной стороне — освещена.
    world.env.illum = 1;
    return;
  }

  // Станция на ночной стороне. Проверяем тень.
  // Вектор от станции до оси Солнце-Земля.
  // d = r − proj·s (поскольку |s| = 1)
  const dx = r[0] - proj * s[0];
  const dy = r[1] - proj * s[1];
  const dz = r[2] - proj * s[2];
  const d = Math.sqrt(dx*dx + dy*dy + dz*dz);

  if (d < RE) {
    // Станция в тени Земли.
    world.env.illum = 0;
  } else {
    // Ночная сторона, но Солнце видно (высокий β).
    world.env.illum = 1;
  }
}

export const ephemerisSystem = {
  id: 'ephemeris',
  phase: 'env',
  interval: 10, // обновляем каждые 10 игровых секунд (дешево)
  offset: 0,
  update(world, _dt, ctx) {
    updateSun(world);
    updateBeta(world);

    // Позиция станции (нужна для illum).
    // В M0 — заглушка: ctx.stationEci передаётся из orbitPropagate.
    if (ctx.stationEci) {
      updateIllum(world, ctx.stationEci);
    }
  },
};