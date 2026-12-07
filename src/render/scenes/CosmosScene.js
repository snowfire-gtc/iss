// render/scenes/CosmosScene.js
import * as THREE from 'three';
import { Earth } from '../bodies/Earth.js';
import { Stars } from '../bodies/Stars.js';
import { Sun } from '../bodies/Sun.js';

export class CosmosScene {
  constructor() {
    this.earth = new Earth();
    this.stars = new Stars(4000, 80000);
    this.sun = new Sun();
  }

  addTo(scene) {
    this.earth.addTo(scene);
    this.stars.addTo(scene);
    this.sun.addTo(scene);
  }

  // orbitRadius — расстояние от камеры (станции) до центра Земли в км.
  update(sunDir, orbitRadius) {
    // Земля находится на расстоянии orbitRadius от камеры.
    // Камера смотрит в направлении -Z, поэтому Земля должна быть в -Z.
    this.earth.group.position.set(0, 0, -orbitRadius);
    this.earth.update(sunDir);
    
    this.sun.update(sunDir, 100000);
  }
}