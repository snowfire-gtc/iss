// render/Renderer.js
import * as THREE from 'three';
import { CosmosScene } from './scenes/CosmosScene.js';
import { StationScene } from './scenes/StationScene.js';
import { CameraRig } from './CameraRig.js';
import { computeFrame, toLocal } from './frame.js';

const _sunEci = new THREE.Vector3();
const _sunLocal = new THREE.Vector3();

export class Renderer {
  constructor(container) {
    this.container = container;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setClearColor(0x000000, 1);
    this.renderer.autoClear = false; // чистим вручную между проходами
    container.appendChild(this.renderer.domElement);
	
	// в конструкторе, после создания this.renderer:
	this.domElement = this.renderer.domElement;

    // Две независимые сцены со своими камерами.
    this.cosmos = new CosmosScene();
    this.station = new StationScene();

    // Управление камерой станции.
    this.rig = new CameraRig(this.station.camera, this.renderer.domElement);

    this.frame = new THREE.Matrix4();

    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fpsLast = performance.now();

    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    for (const cam of [this.cosmos.camera, this.station.camera]) {
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
  }

  render(world, _dtReal) {
    // 1) LVLH-базис станции.
    computeFrame(world, this.frame);
    const toLocalFn = (v) => toLocal(this.frame, v, new THREE.Vector3());

    _sunEci.set(world.env.sunEci[0], world.env.sunEci[1], world.env.sunEci[2]).normalize();
    toLocal(this.frame, _sunEci, _sunLocal);

    // 2) Обновление сцен.
    this.cosmos.update(_sunLocal, world.tick, world.station.rMag, toLocalFn);
  
	this.station.update(world, _sunLocal);

    // 3) Космос-камера повторяет вращение камеры станции.
    this.cosmos.syncCameraFrom(this.station.camera);

    // 4) Проход 1: космос.
    this.renderer.clear();
    this.renderer.render(this.cosmos.scene, this.cosmos.camera);

    // 5) Проход 2: станция поверх (сброс только глубины).
    this.renderer.clearDepth();
    this.renderer.render(this.station.scene, this.station.camera);

    this.rig.update();
    this._tickFps();
  }

  _tickFps() {
    this._fpsFrames++;
    const now = performance.now();
    this._fpsAccum += now - this._fpsLast;
    this._fpsLast = now;
    if (this._fpsAccum >= 500) {
      const fps = (this._fpsFrames * 1000) / this._fpsAccum;
      const el = document.getElementById('hud-fps');
      if (el) el.textContent = fps.toFixed(0);
      this._fpsFrames = 0;
      this._fpsAccum = 0;
    }
  }

  dispose() {
    this.rig.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}