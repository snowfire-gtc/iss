// render/scenes/StationScene.js
import * as THREE from 'three';

export class StationScene {
  constructor() {
    // Заглушка станции — куб 2×2×2 м.
    const geo = new THREE.BoxGeometry(2, 2, 2);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xcccccc,
      metalness: 0.7,
      roughness: 0.3,
    });
    this.station = new THREE.Mesh(geo, mat);

    // Освещение.
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    this.sunLight.position.set(1, 0.3, 0.5);

    const ambient = new THREE.AmbientLight(0x223344, 0.3);

    this.earthLight = new THREE.DirectionalLight(0x4466aa, 0.15);
    this.earthLight.position.set(-1, -0.5, -0.5);
  }

  addTo(scene) {
    scene.add(this.station);
    scene.add(this.sunLight);
    scene.add(ambient);
    scene.add(this.earthLight);
  }

  update(sunDir) {
    // Направляем свет Солнца.
    this.sunLight.position.copy(sunDir).multiplyScalar(10);
    // Земной свет — с противоположной стороны.
    this.earthLight.position.copy(sunDir).multiplyScalar(-10);

    // Куб медленно вращается.
    this.station.rotation.y += 0.001;
  }
}