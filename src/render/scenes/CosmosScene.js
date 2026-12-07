// render/scenes/CosmosScene.js
import * as THREE from 'three';
import { Earth } from '../bodies/Earth.js';
import { Moon } from '../bodies/Moon.js';
import { Stars } from '../bodies/Stars.js';
import { Sun } from '../bodies/Sun.js';

export class CosmosScene {
  constructor() {
    this.scene = new THREE.Scene();

    // Камера космос-прохода: позиция = точка станции, только вращение.
    this.camera = new THREE.PerspectiveCamera(55, 1, 10, 3e6);
    this.camera.position.set(0, 0, 0);

    this.earth = new Earth();
    this.earth.addTo(this.scene);

    this.moon = new Moon();
    this.moon.addTo(this.scene);

    this.stars = new Stars(4000, 900000);
    this.stars.addTo(this.scene);

    this.sun = new Sun();
    this.sun.addTo(this.scene);

    // Свет для Луны (фазы возникают геометрически).
    this.sunLight = new THREE.DirectionalLight(0xffffff, 2.0);
    this.scene.add(this.sunLight);
    this.scene.add(new THREE.AmbientLight(0x111111, 0.4));
  }

  // sunLocal, moonCalc — в локальной системе; rMag — расстояние до центра Земли.
  update(sunLocal, tick, rMag, toLocalFn) {
    // Земля строго «под» станцией.
    this.earth.group.position.set(0, -rMag, 0);
    this.earth.update(sunLocal, tick);

    this.moon.update(tick, toLocalFn);
    this.sun.update(sunLocal, 1.2e6);

    this.sunLight.position.copy(sunLocal).multiplyScalar(1e6);
  }

  syncCameraFrom(otherCamera) {
    this.camera.quaternion.copy(otherCamera.quaternion);
    this.camera.fov = otherCamera.fov;
    this.camera.updateProjectionMatrix();
  }
}