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
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormal);
    float c = fbm(N * 3.6 + vec3(uDrift, uDrift * 0.3, 0.0));
    float cover = smoothstep(0.52, 0.74, c);
    if (cover < 0.01) discard;

    float NdS = dot(N, normalize(uSunDir));
    float day = smoothstep(-0.08, 0.15, NdS);

    vec3 col = vec3(1.0) * (0.06 + 0.94 * day);
    gl_FragColor = vec4(col, cover * (0.05 + 0.85 * day));
  }
`;