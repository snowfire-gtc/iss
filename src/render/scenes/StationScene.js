// render/scenes/StationScene.js
import * as THREE from 'three';

export class StationScene {
  constructor() {
    this.scene = new THREE.Scene();

    // Камера: смотрит на станцию извне.
    this.camera = new THREE.PerspectiveCamera(55, 1, 0.01, 1000);
    this.camera.position.set(0, 3, 8);
    this.camera.lookAt(0, 0, 0);

    // Заглушка станции — куб 2×2×2 м.
    const geo = new THREE.BoxGeometry(2, 2, 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.7,
      roughness: 0.3,
    });
    this.station = new THREE.Mesh(geo, mat);
    this.scene.add(this.station);

    // Освещение внутри сцены станции.
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    this.sunLight.position.set(1, 0.3, 0.5);
    this.scene.add(this.sunLight);

    const ambient = new THREE.AmbientLight(0x223344, 0.3);
    this.scene.add(ambient);

    // Земной свет (слабый, отражённый от Земли).
    this.earthLight = new THREE.DirectionalLight(0x4466aa, 0.15);
    this.earthLight.position.set(-1, -0.5, -0.5);
    this.scene.add(this.earthLight);
  }

  update(sunDir) {
    // Направляем свет Солнца.
    this.sunLight.position.copy(sunDir).multiplyScalar(10);
    // Земной свет — с противоположной стороны.
    this.earthLight.position.copy(sunDir).multiplyScalar(-10);

    // Куб медленно вращается (заглушка ориентации).
    this.station.rotation.y += 0.001;
  }
}