// render/Renderer.js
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

    // Куб — заглушка станции.
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshBasicMaterial({ color: 0x7ee0c2, wireframe: true });
    this.cube = new THREE.Mesh(geo, mat);
    this.scene.add(this.cube);

    // Маркер Солнца (маленькая сфера).
    const sunGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
    this.sunMarker = new THREE.Mesh(sunGeo, sunMat);
    this.scene.add(this.sunMarker);

    window.addEventListener('resize', () => this.resize(container));
  }

  resize(container) {
    const w = container.clientWidth, h = container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render(world, dt) {
    // Куб медленно вращается.
    this.cube.rotation.x += dt * 0.3;
    this.cube.rotation.y += dt * 0.5;

    // Маркер Солнца — на расстоянии 5 единиц в направлении sunEci.
    const s = world.env.sunEci;
    this.sunMarker.position.set(s[0] * 5, s[1] * 5, s[2] * 5);

    // Цвет куба зависит от освещённости.
    const illum = world.env.illum;
    this.cube.material.color.setRGB(
      0.49 * illum + 0.2 * (1 - illum),
      0.88 * illum + 0.2 * (1 - illum),
      0.76 * illum + 0.3 * (1 - illum)
    );

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}