// render/Renderer.js
import * as THREE from 'three';
import { CosmosScene } from './scenes/CosmosScene.js';
import { StationScene } from './scenes/StationScene.js';
import { CameraRig } from './CameraRig.js';

export class Renderer {
  constructor(container) {
    this.container = container;

    // WebGL renderer: общий для обеих сцен.
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setClearColor(0x000000, 1);
    container.appendChild(this.renderer.domElement);

    // Сцены.
    this.cosmos = new CosmosScene();
    this.station = new StationScene();

    // Камера станции + OrbitControls.
    this.rig = new CameraRig(this.station.camera, this.renderer.domElement);

    // FPS.
    this._fpsFrames = 0;
    this._fpsAccum = 0;
    this._fpsLast = performance.now();

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.cosmos.camera.aspect = w / h;
    this.cosmos.camera.updateProjectionMatrix();
    this.station.camera.aspect = w / h;
    this.station.camera.updateProjectionMatrix();
  }

  // Главный метод рендера: двухпроходная схема.
  render(world, dtReal) {
    // 1) Обновляем сцены по данным мира.
    const sunDir = new THREE.Vector3(...world.env.sunEci);
    this.cosmos.update(sunDir);
    this.station.update(sunDir);

    // 2) Синхронизируем камеру космоса с камерой станции (только вращение).
    this.cosmos.syncCameraFrom(this.station.camera);

    // 3) Рендерим космос (полная очистка).
    this.renderer.autoClear = true;
    this.renderer.render(this.cosmos.scene, this.cosmos.camera);

    // 4) Рендерим станцию (только clearDepth, чтобы станция была поверх Земли).
    this.renderer.autoClear = false;
    this.renderer.clearDepth();
    this.renderer.render(this.station.scene, this.station.camera);

    // 5) OrbitControls.
    this.rig.update();

    // 6) FPS.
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