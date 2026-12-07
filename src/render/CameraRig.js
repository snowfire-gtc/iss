// render/CameraRig.js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class CameraRig {
  constructor(camera, domElement) {
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 50;
    this.controls.enablePan = true;
    this.controls.rotateSpeed = 0.5;

    // Пресеты камеры.
    this.presets = {
      free:    { pos: [0, 3, 8], target: [0, 0, 0] },
      closeup: { pos: [0, 1, 3], target: [0, 0, 0] },
      far:     { pos: [0, 10, 20], target: [0, 0, 0] },
    };
    this.currentPreset = 'free';
  }

  setPreset(name) {
    const p = this.presets[name];
    if (!p) return;
    this.controls.object.position.set(...p.pos);
    this.controls.target.set(...p.target);
    this.controls.update();
    this.currentPreset = name;
  }

  update() {
    this.controls.update();
  }

  dispose() {
    this.controls.dispose();
  }
}