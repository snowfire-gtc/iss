// render/CameraRig.js
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class CameraRig {
  constructor(camera, domElement) {
    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 120;
    this.controls.rotateSpeed = 0.5;

    this.presets = {
      free:    { pos: [8, 4, 12],  target: [0, 0, 0] },
      closeup: { pos: [4, 1.5, 6], target: [0, 0, 0] },
      far:     { pos: [20, 10, 30], target: [0, 0, 0] },
      earth:   { pos: [0, -2, 14], target: [0, -6, 0] },  // взгляд «на Землю»
    };
  }

  setPreset(name) {
    const p = this.presets[name];
    if (!p) return;
    this.controls.object.position.set(...p.pos);
    this.controls.target.set(...p.target);
    this.controls.update();
  }

  update() { this.controls.update(); }
  dispose() { this.controls.dispose(); }
}