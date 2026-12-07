// render/frame.js
import * as THREE from 'three';
import { computeFrameBasis, toLocalVec } from '../domain/orbit/frame.js';

const _x = new THREE.Vector3();
const _y = new THREE.Vector3();
const _z = new THREE.Vector3();

export function computeFrame(world, out) {
  const b = computeFrameBasis(world);
  return out.makeBasis(_x.set(...b.x), _y.set(...b.y), _z.set(...b.z));
}

export function toLocal(m4, vECI, target = new THREE.Vector3()) {
  const e = m4.elements;
  const x = vECI.x, y = vECI.y, z = vECI.z;
  return target.set(
    e[0]*x + e[1]*y + e[2]*z,
    e[4]*x + e[5]*y + e[6]*z,
    e[8]*x + e[9]*y + e[10]*z
  );
}

export { toLocalVec };