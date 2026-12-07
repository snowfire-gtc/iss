// render/bodies/Stars.js
import * as THREE from 'three';

// Равномерное распределение точек по сфере (метод Марсальи).
function randomOnSphere(rng) {
  const u = rng(), v = rng();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  return [
    Math.sin(phi) * Math.cos(theta),
    Math.sin(phi) * Math.sin(theta),
    Math.cos(phi),
  ];
}

// Псевдо-PRNG для детерминированного генератора звёзд.
function mulberry32(seed) {
  return function() {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Stars {
  constructor(count = 4000, radius = 50000) {
    const rng = mulberry32(42);
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const [x, y, z] = randomOnSphere(rng);
      positions[i*3]   = x * radius;
      positions[i*3+1] = y * radius;
      positions[i*3+2] = z * radius;

      // Размер: большинство мелкие, редкие яркие.
      const r = rng();
      sizes[i] = r < 0.95 ? rng() * 1.5 + 0.5 : rng() * 4 + 2;

      // Цвет: от голубого (горячие) до красного (холодные).
      const temp = rng();
      if (temp < 0.1)      { colors[i*3]=0.7; colors[i*3+1]=0.8; colors[i*3+2]=1.0; }
      else if (temp < 0.9) { colors[i*3]=1.0; colors[i*3+1]=1.0; colors[i*3+2]=1.0; }
      else                 { colors[i*3]=1.0; colors[i*3+1]=0.8; colors[i*3+2]=0.6; }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.5,
      vertexColors: true,
      sizeAttenuation: false,  // звёзды не уменьшаются с расстоянием
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
  }

  addTo(scene) {
    scene.add(this.points);
  }
}