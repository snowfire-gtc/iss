// domain/orbit/propagator.js
// Решение задачи Кеплера и перевод в ECI.

import { MU } from '../world.js';

// Решение уравнения Кеплера E − e·sin(E) = M методом Ньютона.
// Возвращает эксцентрическую аномалию E (рад).
export function solveKepler(M, e, tol = 1e-12, maxIter = 10) {
  // Нормализуем M в [0, 2π).
  M = M % (2 * Math.PI);
  if (M < 0) M += 2 * Math.PI;

  // Начальное приближение.
  let E = e < 0.8 ? M : Math.PI;

  for (let k = 0; k < maxIter; k++) {
    const f = E - e * Math.sin(E) - M;
    const fp = 1 - e * Math.cos(E);
    const dE = f / fp;
    E -= dE;
    if (Math.abs(dE) < tol) break;
  }
  return E;
}

// Истинная аномалия ν из эксцентрической E и эксцентриситета e.
export function trueAnomalyFromE(E, e) {
  const halfE = E / 2;
  return 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(halfE),
    Math.sqrt(1 - e) * Math.cos(halfE)
  );
}

// Позиция в перифокальной системе (плоскость орбиты).
// Возвращает { r: [x, y, 0], rMag }.
export function perifocalPosition(a, e, nu) {
  const p = a * (1 - e * e);          // фокальный параметр
  const rMag = p / (1 + e * Math.cos(nu));
  return {
    r: [rMag * Math.cos(nu), rMag * Math.sin(nu), 0],
    rMag,
  };
}

// Матрица поворота перифокал → ECI.
// R = R_z(−Ω) · R_x(−i) · R_z(−ω)
// Возвращает массив из 3 строк (матрица 3×3).
export function perifocalToEciMatrix(i, raan, argp) {
  const si = Math.sin(i),  ci = Math.cos(i);
  const sO = Math.sin(raan), cO = Math.cos(raan);
  const sw = Math.sin(argp), cw = Math.cos(argp);

  return [
    [cO * cw - sO * sw * ci,  -cO * sw - sO * cw * ci,  sO * si],
    [sO * cw + cO * sw * ci,  -sO * sw + cO * cw * ci, -cO * si],
    [sw * si,                  cw * si,                  ci     ],
  ];
}

// Умножение матрицы 3×3 на вектор 3.
function matVec(M, v) {
  return [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
    M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
  ];
}

// Главная функция: кеплеровы элементы + время → позиция в ECI [км].
// Возвращает { eci: [x, y, z], rMag, nu, E }.
export function propagate(elements, t) {
  const { a, e, i, raan, argp, M0, t0 } = elements;
  const n = Math.sqrt(MU / (a * a * a));
  const M = M0 + n * (t - t0);

  const E = solveKepler(M, e);
  const nu = trueAnomalyFromE(E, e);
  const { r: rPeri, rMag } = perifocalPosition(a, e, nu);

  const R = perifocalToEciMatrix(i, raan, argp);
  const eci = matVec(R, rPeri);

  return { eci, rMag, nu, E };
}