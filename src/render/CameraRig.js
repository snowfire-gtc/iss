// render/CameraRig.js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class CameraRig {
  constructor(camera, domElement) {
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.005; // 5 метров
    this.controls.maxDistance = 0.1;   // 100 метров
    this.controls.enablePan = true;
    this.controls.rotateSpeed = 0.5;

    this.presets = {
      free:    { pos: [0, 0.01, 0.02], target: [0, 0, 0] },
      closeup: { pos: [0, 0.005, 0.01], target: [0, 0, 0] },
      far:     { pos: [0, 0.02, 0.05], target: [0, 0, 0] },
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