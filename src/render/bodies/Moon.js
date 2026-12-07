// render/bodies/Moon.js
import * as THREE from 'three';
import { Rng } from '../../core/Rng.js';

const MOON_RADIUS = 1737;      // км
const MOON_DIST = 384400;      // км
const MOON_PERIOD = 27.32 * 86400;

// Детерминированная текстура: серая база + моря + кратеры.
function makeMoonTexture() {
  const rng = new Rng(777);
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');

  g.fillStyle = '#9a9a9a';
  g.fillRect(0, 0, 512, 256);

  // Моря — тёмные пятна.
  for (let i = 0; i < 24; i++) {
    const x = rng.float(0, 512), y = rng.float(0, 256), r = rng.float(15, 55);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(70,70,75,0.85)');
    grad.addColorStop(1, 'rgba(70,70,75,0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  // Кратеры — тёмный круг + светлый ободок.
  for (let i = 0; i < 320; i++) {
    const x = rng.float(0, 512), y = rng.float(0, 256), r = rng.float(1, 7);
    g.fillStyle = 'rgba(60,60,60,0.5)';
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(200,200,200,0.35)';
    g.lineWidth = 0.8;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Moon {
  constructor() {
    const geo = new THREE.SphereGeometry(MOON_RADIUS, 48, 24);
    const mat = new THREE.MeshStandardMaterial({
      map: makeMoonTexture(),
      roughness: 1.0,
      metalness: 0.0,
    });
    this.mesh = new THREE.Mesh(geo, mat);
  }

  // Простейшая эфемерида: Луна движется по эклиптике с периодом 27.32 сут.
  update(tick, toLocalFn) {
    const lambda = (2 * Math.PI * tick) / MOON_PERIOD;
    const eps = 5.14 * Math.PI / 180;
    const eci = new THREE.Vector3(
      Math.cos(lambda),
      Math.sin(lambda) * Math.cos(eps),
      Math.sin(lambda) * Math.sin(eps)
    );
    const local = toLocalFn(eci);
    this.mesh.position.copy(local).multiplyScalar(MOON_DIST);
  }

  addTo(scene) { scene.add(this.mesh); }
}