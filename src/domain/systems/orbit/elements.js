// domain/orbit/elements.js
// Базовые константы и функции для кеплеровой орбиты.
// Все расстояния — в км, углы — в радианах, время — в секундах.

import { MU, RE } from '../world.js';

// Средняя аномалия на момент t (рад).
export function meanAnomaly(elements, t) {
  const n = meanMotion(elements.a);
  return elements.M0 + n * (t - elements.t0);
}

// Среднее движение n = sqrt(μ / a³) [рад/с].
export function meanMotion(a) {
  return Math.sqrt(MU / (a * a * a));
}

// Период обращения [с].
export function period(a) {
  return 2 * Math.PI / meanMotion(a);
}

// Высота над поверхностью [км] из большой полуоси и эксцентриситета.
// Для круговой орбиты e ≈ 0, h ≈ a − Re.
export function altitudeFromRadius(r) {
  return r - RE;
}

// Вис-вива: скорость на расстоянии r от центра.
export function visVivaSpeed(a, r) {
  return Math.sqrt(MU * (2 / r - 1 / a));
}

// Нормаль к орбитальной плоскости в ECI.
// n = (sin(i)·sin(Ω), −sin(i)·cos(Ω), cos(i))
export function orbitNormal(elements) {
  const { i, raan } = elements;
  const si = Math.sin(i), ci = Math.cos(i);
  const sO = Math.sin(raan), cO = Math.cos(raan);
  return [si * sO, -si * cO, ci];
}