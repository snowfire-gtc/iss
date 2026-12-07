// render/bodies/Earth.js
import * as THREE from 'three';
import { earthVertexShader, earthFragmentShader } from '../shaders/earth.js';
import { atmosphereVertexShader, atmosphereFragmentShader } from '../shaders/atmosphere.js';
import { cloudsVertexShader, cloudsFragmentShader } from '../shaders/clouds.js';
import { RE } from '../../domain/world.js';

export class Earth {
  constructor() {
    this.group = new THREE.Group();

    // Поверхность.
    this.earthMat = new THREE.ShaderMaterial({
      vertexShader: earthVertexShader,
      fragmentShader: earthFragmentShader,
      uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
    });
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(RE, 128, 64), this.earthMat);
    this.earth.renderOrder = 0;
    this.group.add(this.earth);

    // Облака — выше поверхности.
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
    this.clouds = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.012, 96, 48), this.cloudMat);
    this.clouds.renderOrder = 1;
    this.group.add(this.clouds);

    // Атмосфера — FrontSide, радиус больше: полоса свечения над лимбом.
    this.atmoMat = new THREE.ShaderMaterial({
      vertexShader: atmosphereVertexShader,
      fragmentShader: atmosphereFragmentShader,
      uniforms: { uSunDir: { value: new THREE.Vector3(1, 0, 0) } },
      transparent: true,
      side: THREE.FrontSide,      // было BackSide — причина молочной пелены
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.atmosphere = new THREE.Mesh(new THREE.SphereGeometry(RE * 1.045, 96, 48), this.atmoMat);
    this.atmosphere.renderOrder = 2;
    this.group.add(this.atmosphere);
  }

  update(sunDir, tick) {
    this.earthMat.uniforms.uSunDir.value.copy(sunDir);
    this.cloudMat.uniforms.uSunDir.value.copy(sunDir);
    this.atmoMat.uniforms.uSunDir.value.copy(sunDir);

    const spin = (2 * Math.PI * tick) / 86400;
    this.earth.rotation.y = spin;
    this.clouds.rotation.y = spin * 1.04;
    this.cloudMat.uniforms.uDrift.value = tick * 0.00002;
  }
}