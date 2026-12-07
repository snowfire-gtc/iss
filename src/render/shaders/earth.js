// render/shaders/earth.js
// Процедурная Земля: day/night/терминатор/specular — всё в одном шейдере.

export const earthVertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;

  void main() {
    vNormal = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const earthFragmentShader = /* glsl */ `
  uniform vec3 uSunDir;        // направление на Солнце (нормализованное, в world space)
  uniform float uTime;         // для анимации облаков (опционально)

  varying vec3 vNormal;
  varying vec3 vWorldPos;

  // --- FBM шум (простой, 5 октав) ---
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)), f.x),
                   mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x),
                   mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 sunDir = normalize(uSunDir);

    // Скалярное произведение: 1 = полдень, 0 = терминатор, -1 = полночь.
    float NdS = dot(N, sunDir);

    // Плавный терминатор (ширина ~0.08).
    float dayFactor = smoothstep(-0.08, 0.15, NdS);

    // Континенты: FBM с порогом.
    float continent = fbm(N * 2.5);
    float landMask = smoothstep(0.45, 0.55, continent);

    // Цвета дня.
    vec3 oceanDay = vec3(0.05, 0.18, 0.35);
    vec3 landDay  = mix(vec3(0.15, 0.35, 0.15), vec3(0.55, 0.45, 0.25), continent);
    vec3 iceDay   = vec3(0.9, 0.95, 1.0);
    float iceMask = smoothstep(0.75, 0.85, abs(N.y));
    vec3 dayColor = mix(oceanDay, landDay, landMask);
    dayColor = mix(dayColor, iceDay, iceMask);

    // Цвета ночи: огни городов только на суше.
    vec3 oceanNight = vec3(0.01, 0.02, 0.05);
    float cityLights = smoothstep(0.55, 0.75, fbm(N * 8.0 + 1.7)) * landMask;
    vec3 nightColor = mix(oceanNight, vec3(1.0, 0.85, 0.5) * 1.5, cityLights);

    // Смешивание день/ночь.
    vec3 color = mix(nightColor, dayColor, dayFactor);

    // Specular на океане (Blinn-Phong).
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 halfDir = normalize(sunDir + viewDir);
    float spec = pow(max(dot(N, halfDir), 0.0), 60.0) * (1.0 - landMask) * dayFactor;
    color += vec3(1.0, 0.95, 0.8) * spec * 0.6;

    // Лёгкое затемнение по краям (атмосферный эффект на самой Земле).
    float rim = 1.0 - max(dot(N, viewDir), 0.0);
    color *= 1.0 - rim * 0.15;

    gl_FragColor = vec4(color, 1.0);
  }
`;