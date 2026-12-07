// render/scenes/CosmosScene.js
import * as THREE from 'three';
import { Earth } from '../bodies/Earth.js';
import { Stars } from '../bodies/Stars.js';
import { Sun } from '../bodies/Sun.js';

export class CosmosScene {
  constructor() {
    this.scene = new THREE.Scene();

    // Камера: только вращение, позиция всегда в центре.
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1e10);
    this.camera.position.set(0, 0, 0);

    this.earth = new Earth();
    this.earth.addTo(this.scene);

    this.stars = new Stars(4000, 80000);
    this.stars.addTo(this.scene);

    this.sun = new Sun();
    this.sun.addTo(this.scene);
  }

  // Вызывается каждый кадр: обновляет положение Солнца и направление.
  update(sunDir) {
    this.earth.update(sunDir);
    this.sun.update(sunDir, 100000);
  }

  // Синхронизация камеры с камерой станции (только вращение).
  syncCameraFrom(otherCamera) {
    this.camera.quaternion.copy(otherCamera.quaternion);
    this.camera.fov = otherCamera.fov;
    this.camera.updateProjectionMatrix();
  }
}