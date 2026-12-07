// domain/orbit/frame.js
import { orbitNormal } from './elements.js';

function dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function cross(a, b) {
  return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
}
function norm(a) {
  const l = Math.sqrt(dot(a, a)) || 1;
  return [a[0]/l, a[1]/l, a[2]/l];
}

// Базис LVLH: +Y = от центра Земли, +X = по скорости, +Z = правая тройка.
// Возвращает { x, y, z } — массивы [3], столбцы матрицы local→ECI.
export function computeFrameBasis(world) {
  const eci = world.station.eci;
  const y = norm(eci);
  const n = orbitNormal(world.orbit);
  const x0 = norm(cross(n, eci));
  const z = norm(cross(x0, y));
  const x = cross(y, z);
  return { x, y, z };
}

// Перевод вектора из ECI в локальную систему: local = Mᵀ·v.
export function toLocalVec(b, v) {
  return [dot(b.x, v), dot(b.y, v), dot(b.z, v)];
}