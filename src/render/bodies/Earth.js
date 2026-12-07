// render/bodies/Earth.js
import * as THREE from 'three';
import { earthVertexShader, earthFragmentShader } from '../shaders/earth.js';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../shaders/atmosphere.js';
import { RE } from '../../domain/world.js';

export class Earth {
  constructor() {
    this.group = new THREE.Group();

    // Земля: сфера радиусом Re (в км, т.к. 1 ед. космос-сцены = 1 км).
    const earthGeo = new THREE.SphereGeometry(RE, 128, 64);
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(1, 0, 0) },
        uTime:   { value: 0 },
      },
    });
    this.earth = new THREE.Mesh(earthGeo, earthMat);
    this.group.add(this.earth);

    // Атмосфера: сфера чуть больше Земли (Re * 1.025).
    const atmoGeo = new THREE.SphereGeometry(RE * 1.025, 64, 32);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(1, 0, 0) },
      },
      transparent: true,
      side: THREE.BackSide,   // рендерим внутреннюю поверхность — эффект "гало"
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.atmosphere = new THREE.Mesh(atmoGeo, atmoMat);
    this.group.add(this.atmosphere);
  }

  update(sunDir) {
    this.earth.material.uniforms.uSunDir.value.copy(sunDir);
    this.atmosphere.material.uniforms.uSunDir.value.copy(sunDir);
  }

  addTo(scene) {
    scene.add(this.group);
  }
}