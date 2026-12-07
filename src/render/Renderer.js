// В Шаге 1 — просто чёрный canvas, чтобы убедиться, что Vite и three.js работают.
// Полноценный рендер появится в Шаге 3.
import * as THREE from 'three';

export class Renderer {
  constructor(container) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setClearColor(0x000000, 1);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      55, container.clientWidth / container.clientHeight, 0.1, 1e9
    );
    this.camera.position.set(0, 2, 6);
    this.camera.lookAt(0, 0, 0);

    // Тестовый куб — чтобы видеть, что рендер жив.
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0x7ee0c2, wireframe: true });
    this.cube = new THREE.Mesh(geo, mat);
    this.scene.add(this.cube);

    window.addEventListener('resize', () => this.resize(container));
  }

  resize(container) {
    const w = container.clientWidth, h = container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render(_world, dt) {
    this.cube.rotation.x += dt * 0.3;
    this.cube.rotation.y += dt * 0.5;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}