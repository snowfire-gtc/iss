// render/bodies/Sun.js
import * as THREE from 'three';

export class Sun {
  constructor() {
    // Визуальный маркер Солнца — большой светящийся диск.
    const geo = new THREE.SphereGeometry(200, 32, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffeeaa,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);

    // Внешнее свечение (halo) — спрайт с градиентом.
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(255, 240, 200, 1.0)');
    grad.addColorStop(0.15, 'rgba(255, 220, 150, 0.6)');
    grad.addColorStop(0.4, 'rgba(255, 180, 100, 0.15)');
    grad.addColorStop(1, 'rgba(255, 150, 50, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);

    const spriteMat = new THREE.SpriteMaterial({
      map: tex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.halo = new THREE.Sprite(spriteMat);
    this.halo.scale.set(1200, 1200, 1);
  }

  update(sunDir, distance = 100000) {
    const pos = new THREE.Vector3().copy(sunDir).multiplyScalar(distance);
    this.mesh.position.copy(pos);
    this.halo.position.copy(pos);
  }

  addTo(scene) {
    scene.add(this.mesh);
    scene.add(this.halo);
  }
}