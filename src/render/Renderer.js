// render/Renderer.js
import * as THREE from 'three';
import { CosmosScene } from './scenes/CosmosScene.js';
import { StationScene } from './scenes/StationScene.js';
import { CameraRig } from './CameraRig.js';
import { RE } from '../domain/world.js';

export class Renderer {
  constructor(container) {
    this.container = container;

    // WebGL renderer с logarithmic depth buffer — решает проблему масштаба.
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
      logarithmicDepthBuffer: true  // КЛЮЧЕВОЕ: позволяет рендерить км и м вместе
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setClearColor(0x000000, 1);
    container.appendChild(this.renderer.domElement);

    // Одна общая сцена вместо двух.
    this.scene = new THREE.Scene();

    // Земля, звёзды, Солнце.
    this.cosmos = new CosmosScene();
    this.cosmos.addTo(this.scene);

    // Станция (куб).
    this.station = new StationScene();
    this.station.addTo(this.scene);

    // Одна камера для всего.
    this.camera = new THREE.PerspectiveCamera(55, container.clientWidth / container.clientHeight, 0.01, 1e10);
    this.camera.position.set(0, 0.01, 0.02); // 20 метров от станции
    this.camera.lookAt(0, 0, 0);

    // OrbitControls.
    this.rig = new CameraRig(this.camera, this.renderer.domElement);

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render(world, dtReal) {
    // Обновляем позиции объектов по данным мира.
    const sunDir = new THREE.Vector3(...world.env.sunEci);
    
    // Земля на расстоянии орбиты от камеры (камера = позиция станции).
    const orbitRadius = world.station.rMag; // км
    this.cosmos.update(sunDir, orbitRadius);
    
    // Станция в центре, освещение по Солнцу.
    this.station.update(sunDir);

    // Рендерим всё в одной сцене.
    this.renderer.render(this.scene, this.camera);

    // OrbitControls.
    this.rig.update();
  }

  dispose() {
    this.rig.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}