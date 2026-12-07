// render/shaders/atmosphere.js
// Атмосферное свечение по краю диска (rim scattering).

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 sunDir = normalize(uSunDir);

    // Rim intensity: максимум по краю диска.
    float rim = 1.0 - max(dot(N, viewDir), 0.0);
    rim = pow(rim, 2.5);

    // Цвет зависит от того, смотрим ли мы на дневную или ночную сторону.
    float NdS = dot(N, sunDir);
    vec3 dayGlow = vec3(0.35, 0.65, 1.0);   // голубой на дневной стороне
    vec3 nightGlow = vec3(0.05, 0.1, 0.3);  // тёмно-синий на ночной
    vec3 glow = mix(nightGlow, dayGlow, smoothstep(-0.2, 0.3, NdS));

    // На закате/рассвете — оранжевый оттенок.
    float sunset = smoothstep(-0.1, 0.1, NdS) * smoothstep(0.3, 0.1, NdS);
    glow = mix(glow, vec3(1.0, 0.5, 0.2), sunset * 0.6);

    float alpha = rim * 0.9;
    gl_FragColor = vec4(glow, alpha);
  }
`;