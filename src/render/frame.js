// render/frame.js
import * as THREE from 'three';
import { orbitNormal } from '../domain/orbit/elements.js';

const _eci = new THREE.Vector3();
const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();
const _n = new THREE.Vector3();
const _v = new THREE.Vector3();

// Строит матрицу local→ECI (базис LVLH).
export function computeFrame(world, out = new THREE.Matrix4()) {
  _eci.set(world.station.eci[0], world.station.eci[1], world.station.eci[2]);
  _y.copy(_eci).normalize();                       // +Y = up
  _n.set(...orbitNormal(world.orbit));
  _v.crossVectors(_n, _eci).normalize();           // направление скорости (круг. орбита)
  _z.crossVectors(_v, _y).normalize();
  _x.crossVectors(_y, _z).normalize();
  out.makeBasis(_x, _y, _z);
  return out;
}

// Перевод направления из ECI в локальную систему (local = Mᵀ · eci).
export function toLocal(m4, vECI, target = new THREE.Vector3()) {
  const e = m4.elements;
  const x = vECI.x, y = vECI.y, z = vECI.z;
  return target.set(
    e[0] * x + e[1] * y + e[2] * z,
    e[4] * x + e[5] * y + e[6] * z,
    e[8] * x + e[9] * y + e[10] * z
  );
}