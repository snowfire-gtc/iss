// render/shaders/clouds.js
export const cloudsVertexShader = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const cloudsFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uDrift;
  varying vec3 vNormal;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)), f.x),
                   mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x),
                   mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm4(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.07; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 sunDir = normalize(uSunDir);
    vec3 p = N * 3.0;

    // Domain warping: закрученные фронты и спирали — «объём» без raymarching.
    vec3 q = vec3(fbm4(p + vec3(0.0, uDrift, 0.0)),
                  fbm4(p + vec3(5.2, 1.3, 0.0) - uDrift * 0.5),
                  0.0);
    vec3 r = vec3(fbm4(p + 2.0 * q + vec3(1.7, 9.2, 0.0) + 0.35 * uDrift),
                  fbm4(p + 2.0 * q + vec3(8.3, 2.8, 0.0)),
                  0.0);
    float f = fbm4(p + 2.2 * r);

    float cover = smoothstep(0.38, 0.72, f);
    if (cover < 0.02) discard;

    // Толщина -> само-затенение: брюхо облака темнее.
    float thick = smoothstep(0.38, 0.85, f);
    float NdS   = dot(N, sunDir);
    float light = smoothstep(-0.12, 0.40, NdS);
    float shadow = 1.0 - 0.55 * thick * (1.0 - light * 0.6);

    vec3 lit   = vec3(1.00, 0.99, 0.97);
    vec3 shade = vec3(0.42, 0.48, 0.60);
    vec3 col = mix(shade, lit, light) * shadow;

    // «Серебряная подкладка» на тонкой кромке облака к Солнцу.
    float fringe = cover * (1.0 - smoothstep(0.45, 0.62, f));
    col += vec3(1.0, 0.95, 0.85) * fringe * light * 0.35;

    // Верхний ярус: перистые полосы.
    float cir = smoothstep(0.62, 0.80, fbm4(N * 2.1 + vec3(0.0, uDrift * 3.0, 0.0)));
    col = mix(col, vec3(1.0), cir * 0.5);

    float alpha = cover * (0.10 + 0.90 * light);
    alpha = max(alpha, cir * 0.22 * light);

    gl_FragColor = vec4(col, alpha);
  }
`;