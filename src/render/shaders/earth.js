// render/shaders/earth.js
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
  uniform vec3 uSunDir;
  varying vec3 vNormal;
  varying vec3 vWorldPos;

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
    vec3 sunDir  = normalize(uSunDir);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    float NdS = dot(N, sunDir);
    float day = smoothstep(-0.10, 0.18, NdS);
    float lat = abs(N.y);

    // --- Рельеф и влажность ---
    float e      = fbm(N * 2.6);            // высота: континенты
    float detail = fbm(N * 8.0 + 11.0);     // мелкая фактура
    float m      = fbm(N * 3.4 + 31.0);     // влажность

    float land  = smoothstep(0.500, 0.535, e + 0.04 * detail);
    float beach = smoothstep(0.475, 0.500, e) * (1.0 - land);

    // --- Океан: бирюза у берегов -> глубокий синий ---
    float depth  = clamp((0.50 - e) * 6.0, 0.0, 1.0);
    vec3 shallow = vec3(0.04, 0.42, 0.48);
    vec3 deep    = vec3(0.01, 0.09, 0.30);
    vec3 ocean   = mix(shallow, deep, smoothstep(0.0, 1.0, depth));

    // --- Биомы суши ---
    vec3 grass  = vec3(0.16, 0.40, 0.14);   // зелёные равнины
    vec3 forest = vec3(0.04, 0.20, 0.07);   // тёмно-зелёные леса
    vec3 desert = vec3(0.72, 0.58, 0.33);
    vec3 tundra = vec3(0.45, 0.45, 0.38);

    vec3 landCol = mix(grass, forest, smoothstep(0.45, 0.65, m));
    landCol = mix(landCol, desert,
              (1.0 - smoothstep(0.30, 0.42, m)) * (1.0 - smoothstep(0.35, 0.50, lat)));
    landCol = mix(landCol, tundra, smoothstep(0.62, 0.75, lat));
    landCol *= 0.85 + 0.30 * detail;

    // --- Горные цепи со снежными шапками ---
    float h     = fbm(N * 5.2 + 13.0);
    float mount = smoothstep(0.60, 0.75, h) * land;
    vec3 rock   = vec3(0.35, 0.30, 0.26);
    landCol = mix(landCol, rock, mount * 0.8);
    float snowCap = mount * smoothstep(0.66, 0.74, h + 0.15 * detail);
    landCol = mix(landCol, vec3(0.95, 0.96, 1.00), snowCap);

    // --- Реки: извилистые тонкие линии по влажной суше ---
    vec3 q  = N * 6.5 + vec3(fbm(N * 4.0 + 3.0) * 1.5);
    float rv = abs(fbm(q) - 0.5);
    float river = (1.0 - smoothstep(0.0, 0.035, rv))
                * land * smoothstep(0.45, 0.60, m) * (1.0 - mount);
    vec3 riverCol = vec3(0.10, 0.35, 0.45);

    // --- Снежные полюса с рваной кромкой ---
    float ice = smoothstep(0.80, 0.86, lat + 0.06 * (detail - 0.5));

    vec3 dayColor = mix(ocean, landCol, land);
    dayColor = mix(dayColor, vec3(0.85, 0.78, 0.55), beach);
    dayColor = mix(dayColor, riverCol, river);
    dayColor = mix(dayColor, vec3(0.92, 0.95, 1.00), ice);

    // --- Ночь: огни городов (умеренные широты, суша, не горы) ---
    float city = smoothstep(0.62, 0.80, fbm(N * 9.0 + 1.7))
               * land * (1.0 - ice) * (1.0 - mount)
               * (1.0 - smoothstep(0.55, 0.75, lat));
    vec3 nightColor = vec3(0.005, 0.010, 0.020) + vec3(1.0, 0.75, 0.35) * city * 1.6;

    vec3 color = mix(nightColor, dayColor, day);

    // Тёплая кайма заката на терминаторе.
    float sunset = exp(-pow((NdS - 0.02) / 0.10, 2.0));
    color += vec3(0.55, 0.22, 0.08) * sunset * 0.25 * (0.3 + 0.7 * land);

    // Блик Солнца на воде.
    float water = max((1.0 - land) * (1.0 - beach), river);
    vec3 halfDir = normalize(sunDir + viewDir);
    float spec = pow(max(dot(N, halfDir), 0.0), 80.0) * water * day;
    color += vec3(1.0, 0.95, 0.85) * spec * 0.8;

    // Синеватый край диска — стык с атмосферой без шва.
    float dotNV = max(dot(N, viewDir), 0.0);
    color += vec3(0.20, 0.40, 0.85) * pow(1.0 - dotNV, 3.0) * (0.15 + 0.85 * day) * 0.7;

    gl_FragColor = vec4(color, 1.0);
  }
`;