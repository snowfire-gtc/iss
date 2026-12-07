// render/bodies/Earth.js
import * as THREE from 'three';
import { earthVertexShader, earthFragmentShader } from '../shaders/earth.js';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../shaders/atmosphere.js';
import { cloudsVertexShader, cloudsFragmentShader } from '../shaders/clouds.js';
import { RE } from '../../domain/world.js';

export class Earth {
  constructor() {
    this.group = new THREE.Group();

    const earthGeo = new THREE.SphereGeometry(RE, 128, 64);
    this.earthMat = new THREE.ShaderMaterial({
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader,
      uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
    });
    this.earth = new THREE.Mesh(earthGeo, this.earthMat);
    this.group.add(this.earth);

    // Облачный слой.
    const cloudGeo = new THREE.SphereGeometry(RE * 1.012, 96, 48);
    this.cloudMat = new THREE.ShaderMaterial({
      vertexShader: cloudsVertexShader,
      fragmentShader: cloudsFragmentShader,
      uniforms: {
        uSunDir: { value: new THREE.Vector3(1, 0, 0) },
        uDrift:  { value: 0 },
      },
      transparent: true,
      depthWrite: false,
    });
    this.clouds = new THREE.Mesh(cloudGeo, this.cloudMat);
    this.clouds.renderOrder = 1;
    this.group.add(this.clouds);

    // Атмосфера.
    const atmoGeo = new THREE.SphereGeometry(RE * 1.025, 64, 32);
    this.atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.atmosphere = new THREE.Mesh(atmoGeo, this.atmoMat);
    this.atmosphere.renderOrder = 2;
    this.group.add(this.atmosphere);
  }

  // sunDir — в локальной системе космос-сцены; tick — игровые секунды.
  update(sunDir, tick) {
    this.earthMat.uniforms.uSunDir.value.copy(sunDir);
    this.cloudMat.uniforms.uSunDir.value.copy(sunDir);
    this.atmoMat.uniforms.uSunDir.value.copy(sunDir);

    // Вращение Земли: период 86400 с. Облака чуть быстрее.
    const spin = (2 * Math.PI * tick) / 86400;
    this.earth.rotation.y = spin;
    this.clouds.rotation.y = spin * 1.04;
    this.cloudMat.uniforms.uDrift.value = tick * 0.00001;
  }

  addTo(scene) { scene.add(this.group); }
}