// lib/shaders/index.ts
// All custom GLSL shader programs stored as tagged template literals.
// Keeping shaders here (vs inline in components) allows IDE syntax highlighting
// and makes the shader code easy to find, diff, and tune.

// ═══════════════════════════════════════════════════════════════
//  SHARED GLSL UTILITIES
//  Included via string interpolation into shaders that need them
// ═══════════════════════════════════════════════════════════════

// Simplex 3D Noise — Ian McEwan / Ashima Arts (MIT License)
// Produces smooth organic noise — used for vertex displacement
export const GLSL_NOISE = /* glsl */`
vec3 mod289v3(vec3 x) { return x - floor(x*(1./289.))*289.; }
vec4 mod289v4(vec4 x) { return x - floor(x*(1./289.))*289.; }
vec4 permute4(vec4 x) { return mod289v4(((x*34.)+1.)*x); }
vec4 taylorInvSqrt4(vec4 r){ return 1.7928429 - 0.8537347*r; }

float snoise(vec3 v){
  const vec2 C = vec2(1./6., 1./3.);
  const vec4 D = vec4(0., 0.5, 1., 2.);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g  = step(x0.yzx, x0.xyz);
  vec3 l  = 1. - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289v3(i);
  vec4 p = permute4(permute4(permute4(
    i.z+vec4(0.,i1.z,i2.z,1.))+
    i.y+vec4(0.,i1.y,i2.y,1.))+
    i.x+vec4(0.,i1.x,i2.x,1.));
  float n_ = 0.142857142857;
  vec3  ns = n_*D.wyz - D.xzx;
  vec4 j = p - 49.*floor(p*ns.z*ns.z);
  vec4 x_= floor(j*ns.z);
  vec4 y_= floor(j-7.*x_);
  vec4 x = x_*ns.x+ns.yyyy;
  vec4 y = y_*ns.x+ns.yyyy;
  vec4 h = 1.-abs(x)-abs(y);
  vec4 b0 = vec4(x.xy,y.xy);
  vec4 b1 = vec4(x.zw,y.zw);
  vec4 s0 = floor(b0)*2.+1.;
  vec4 s1 = floor(b1)*2.+1.;
  vec4 sh = -step(h, vec4(0.));
  vec4 a0 = b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt4(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

// ═══════════════════════════════════════════════════════════════
//  DISTORTION OBJECT SHADERS
//  Used by DistortionObject.tsx for the hero crystal
// ═══════════════════════════════════════════════════════════════

export const DISTORTION_VERTEX = /* glsl */`
${GLSL_NOISE}

uniform float uTime;
uniform float uAmplitude;   // 0.0 → 0.5 — displacement magnitude
uniform float uFrequency;   // ~1.5 — noise spatial scale
uniform float uHover;       // 0→1 on hover — extra distortion

varying vec3  vNormal;
varying vec3  vWorldPos;
varying vec2  vUv;
varying float vDisplacement;
varying float vFresnel;

void main() {
  vUv = uv;

  // ─── Noise displacement along the surface normal ───────────────────────
  // Two octaves of noise for richer detail
  float n1 = snoise(position * uFrequency + uTime * 0.25);
  float n2 = snoise(position * uFrequency * 2.3 + uTime * 0.4 + 47.3) * 0.4;
  float noise = n1 + n2;

  // Displacement scales with base amplitude + hover boost
  float displacement = noise * uAmplitude * (1.0 + uHover * 1.2);
  vDisplacement = displacement;

  vec3 displacedPos = position + normal * displacement;

  // Recompute smooth normal after displacement for correct lighting
  // (finite-difference approximation)
  float eps = 0.01;
  float nx = snoise((position + vec3(eps,0,0)) * uFrequency + uTime * 0.25);
  float ny = snoise((position + vec3(0,eps,0)) * uFrequency + uTime * 0.25);
  float nz = snoise((position + vec3(0,0,eps)) * uFrequency + uTime * 0.25);
  vec3 displacedNormal = normalize(normal + vec3(nx - noise, ny - noise, nz - noise) * uAmplitude * 2.0);
  vNormal = normalize(normalMatrix * displacedNormal);

  // World position for fresnel in fragment
  vec4 worldPos = modelMatrix * vec4(displacedPos, 1.0);
  vWorldPos = worldPos.xyz;

  // Fresnel computed in vertex (cheaper — good enough at this detail level)
  vec3 viewDir = normalize(cameraPosition - worldPos.xyz);
  vFresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.5);

  gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

export const DISTORTION_FRAGMENT = /* glsl */`
uniform vec3  uColorA;     // Primary surface color
uniform vec3  uColorB;     // Emissive/rim color
uniform float uTime;
uniform float uHover;      // 0→1 hover intensity

varying vec3  vNormal;
varying vec3  vWorldPos;
varying vec2  vUv;
varying float vDisplacement;
varying float vFresnel;

void main() {
  // ─── Fresnel rim glow ────────────────────────────────────────────────────
  // Bright at silhouette edges, dark in the middle → crystal / glass look
  float rim = vFresnel;

  // ─── Displacement-driven inner color ─────────────────────────────────────
  // Peaks of displaced geometry glow brighter
  float dispNorm = (vDisplacement + 0.3) * 1.2;  // Remap to ~0..1

  // ─── Base color mix ──────────────────────────────────────────────────────
  // Center: dark emissive core → Edge: bright primary color
  vec3 col = mix(uColorB * 0.4, uColorA, rim);

  // Add rim bloom
  col += uColorA * rim * 2.5;

  // Inner displacement glow (cracks of light)
  col += uColorB * max(dispNorm, 0.0) * 0.9;

  // ─── Pulse on hover ──────────────────────────────────────────────────────
  float pulse = sin(uTime * 2.8) * 0.5 + 0.5;
  col += uColorA * pulse * uHover * 0.8;

  // ─── Scan-line detail (subtle) ───────────────────────────────────────────
  float scanline = sin(vUv.y * 180.0 + uTime * 3.0) * 0.5 + 0.5;
  col += uColorB * scanline * 0.04 * rim;

  // ─── Alpha — transparent at edges for ghost-crystal look ─────────────────
  float alpha = mix(0.55, 0.98, rim * 0.6 + max(dispNorm, 0.0) * 0.4);
  alpha += uHover * 0.1;

  gl_FragColor = vec4(col, alpha);
}
`;

// ═══════════════════════════════════════════════════════════════
//  GPU PARTICLE SHADERS
//  Used by GPUParticles.tsx for the nebula + star field
// ═══════════════════════════════════════════════════════════════

export const PARTICLE_VERTEX = /* glsl */`
attribute float aSize;       // Base point size per particle
attribute float aPhase;      // Unique time offset for twinkle
attribute float aType;       // 0 = nebula particle, 1 = star
attribute vec3  aVelocity;   // Drift velocity

uniform float uTime;
uniform float uPixelRatio;
uniform float uScroll;       // Normalized scroll 0→1 (subtle drift on scroll)

varying float vAlpha;
varying vec3  vColor;
varying float vType;

void main() {
  vType = aType;

  // ─── Drift position ────────────────────────────────────────────────────
  vec3 driftPos = position + aVelocity * uTime * 0.08;

  // Wrap particles that drift too far (keep them in view)
  // Simple modulo-based wrapping in a [-50, 50] box
  driftPos = mod(driftPos + 50.0, 100.0) - 50.0;

  // ─── Scroll parallax ──────────────────────────────────────────────────
  // Distant nebula particles shift slightly up as user scrolls
  driftPos.y -= uScroll * 4.0 * (aType < 0.5 ? 0.8 : 0.2);

  vec4 mvPos = modelViewMatrix * vec4(driftPos, 1.0);

  // ─── Size attenuation ──────────────────────────────────────────────────
  // Size inversely proportional to distance from camera (perspective)
  float dist = -mvPos.z;
  float finalSize = aSize * uPixelRatio * (250.0 / dist);
  finalSize = clamp(finalSize, 1.0, aType < 0.5 ? 40.0 : 8.0);

  gl_PointSize = finalSize;
  gl_Position  = projectionMatrix * mvPos;

  // ─── Twinkle alpha ─────────────────────────────────────────────────────
  float twinkle = sin(uTime * 1.2 + aPhase * 6.28) * 0.5 + 0.5;
  // Stars twinkle more; nebula particles barely
  vAlpha = mix(0.3, 1.0, twinkle) * (aType < 0.5 ? 0.35 : 0.85);

  vColor = color;
}
`;

export const PARTICLE_FRAGMENT = /* glsl */`
varying float vAlpha;
varying vec3  vColor;
varying float vType;

void main() {
  // ─── Circular billboard ────────────────────────────────────────────────
  // gl_PointCoord is 0→1 across the point sprite square
  vec2  uv = gl_PointCoord - 0.5;
  float r  = length(uv);

  // Hard discard outside the circle
  if (r > 0.5) discard;

  // ─── Radial glow falloff ───────────────────────────────────────────────
  // Nebula: soft gaussian blob
  // Stars:  sharp core + faint halo
  float glow;
  if (vType < 0.5) {
    // Nebula particle — very soft, diffuse
    glow = exp(-r * r * 8.0);
  } else {
    // Star — bright centre, quick falloff
    float core = exp(-r * r * 80.0);
    float halo = exp(-r * r * 12.0) * 0.3;
    glow = core + halo;
  }

  vec3  col   = vColor * glow;
  float alpha = vAlpha * glow;

  // Boost bright stars slightly for HDR bloom pickup
  if (vType > 0.5) col *= 1.8;

  gl_FragColor = vec4(col, alpha);
}
`;

// ═══════════════════════════════════════════════════════════════
//  FRESNEL MATERIAL UNIFORMS HELPER
//  Returns the uniforms object for any mesh using the fresnel look
// ═══════════════════════════════════════════════════════════════
export function makeDistortionUniforms(colorA: number, colorB: number) {
  const c = (hex: number) => {
    const r = (hex >> 16 & 255) / 255;
    const g = (hex >> 8  & 255) / 255;
    const b = (hex        & 255) / 255;
    return [r, g, b];
  };
  const [ar, ag, ab] = c(colorA);
  const [br, bg, bb] = c(colorB);
  return {
    uTime:      { value: 0 },
    uAmplitude: { value: 0.18 },
    uFrequency: { value: 1.6 },
    uHover:     { value: 0 },
    uColorA:    { value: [ar, ag, ab] },
    uColorB:    { value: [br, bg, bb] },
  };
}