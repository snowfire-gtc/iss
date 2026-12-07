// render/scenes/StationScene.js
import * as THREE from 'three';
import { buildCoreModule } from '../station/CoreModule.js';

export class StationScene {
  constructor() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.05, 500);
    this.camera.position.set(8, 4, 12);
    this.camera.lookAt(0, 0, 0);

    this.station = buildCoreModule();
    this.scene.add(this.station);

    this.sunLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.scene.add(this.sunLight);

    this.earthLight = new THREE.DirectionalLight(0x3355aa, 0.35);
    this.earthLight.position.set(0, -1, 0);
    this.scene.add(this.earthLight);

    this.scene.add(new THREE.AmbientLight(0x0a0f18, 0.6));
  }

  update(world, sunLocal) {
    this.sunLight.position.copy(sunLocal).multiplyScalar(50);

    // Приводы СБ: угол берём из симуляции (там же считается мощность).
    const saw = world.station.modules.saw_1;
    const pivots = this.station.userData.panels;
    if (saw && pivots) {
      const a = saw.drive === 'auto' ? (saw.driveAngle ?? 0) : (saw.fixedAngle ?? 0);
      for (const pv of pivots) pv.rotation.z = a;
    }

    this.station.rotation.y = Math.sin(performance.now() * 0.00005) * 0.05;
  }
}