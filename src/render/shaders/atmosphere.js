// render/shaders/atmosphere.js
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
    vec3 sunDir  = normalize(uSunDir);

    float dotNV = clamp(dot(N, viewDir), 0.0, 1.0);
    float NdS   = dot(N, sunDir);

    // Интенсивность к лимбу...
    float limb = pow(1.0 - dotNV, 2.2);
    // ...но гаснет на самом силуэте: мягкий уход в космос.
    float outerFade = smoothstep(0.0, 0.22, dotNV);
    float band = limb * outerFade;

    float day = smoothstep(-0.28, 0.25, NdS);
    vec3 dayCol   = vec3(0.30, 0.55, 1.00);
    vec3 nightCol = vec3(0.02, 0.05, 0.12);
    vec3 col = mix(nightCol, dayCol, day);

    // Оранжевый закатный сегмент.
    float sunset = exp(-pow(NdS / 0.14, 2.0));
    col = mix(col, vec3(1.0, 0.45, 0.18), sunset * 0.65);

    float alpha = band * (0.15 + 0.85 * day + sunset * 0.3);
    gl_FragColor = vec4(col * (0.4 + 0.6 * day + 0.3 * sunset), alpha);
  }
`;