// GLSL for the building. Everything is lit in one pass; only the dust in the sunbeams is drawn
// first, at a quarter of the resolution.

const HEAD = '#version 300 es\nprecision highp float;\nprecision highp int;\n'

const COMMON = `
uniform sampler2D uGrain;
uniform sampler2D uFacade, uCover, uCast;
uniform vec4 uMap;            // facade map: origin and 1 / size
uniform vec4 uLeaf;           // the tree's shadow: sway right and up, strength, scale
uniform vec2 uSlope;          // how far sunlight travels right and up per metre towards the street
uniform vec4 uCell[7];
uniform float uOpen[7];
uniform vec3 uSun, uSky, uWall, uFloor;
uniform float uExpo, uNight;
uniform vec2 uRes;
uniform vec3 uEye;

vec2 mapUv(vec2 h) { return (h - uMap.xy) * uMap.zw; }
// Signed distance to the nearest edge of an opening, in metres. Positive inside the opening.
float cut(vec2 h) { return (texture(uFacade, mapUv(h)).r - .5) * .64; }

// On its way to the hall the morning sun comes through the crown of the courtyard's tree.
float leaves(vec2 h) { return 1. - uLeaf.z * (1. - textureLod(uCover, mapUv((h - vec2(1.1, 20.)) * uLeaf.w + vec2(-15.2, 9.6) + uLeaf.xy), 1.7).r); }
// Sunlight arriving at P: follow the ray back to the facade and see whether it left through an opening.
float sunAt(vec3 P, int room, float extra) {
  vec2 h = P.xy - P.z * uSlope;
  vec4 c = uCell[room];
  if (h.x < c.x || h.x > c.z || h.y < c.y || h.y > c.w) return 0.;
  float pen = .010 - P.z * .0050 + extra;
  float s = smoothstep(-pen, pen, cut(h) + uOpen[room]);
  if (room == 0 && s > 0.) s *= leaves(h);
  return s;
}

// Fair-faced concrete: tone, normal and tie holes from a tile generated at start-up.
vec3 concrete(vec2 p, float tone, out vec3 n) {
  vec4 t = texture(uCast, p / 7.2);
  n = vec3((t.gb - .5) * 1.5, 1.);
  return uWall * (t.r * 2. + tone);
}
vec3 oxide(vec2 p) {
  float t = .84 + .50 * (texture(uGrain, p * .047).r - .5) + .26 * (texture(uGrain, p * .21).g - .5) + .08 * (texture(uGrain, p * 1.3).b - .5);
  return uFloor * t;
}
vec3 film(vec3 c) {
  c *= uExpo;
  c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  return c + (g - .5) * .016;
}
float vignette() { vec2 q = gl_FragCoord.xy / uRes - vec2(.5, .52); return 1. - .34 * pow(length(q * vec2(1.05, .98)) * 1.42, 2.6); }
`

// Light coming back off the sunlit patches (by day) or from the lamps (by night). It changes slowly
// across a room, so it is worked out per vertex.
const BOUNCE = `
uniform sampler2D uGrain;
// Slow drift in tone from one end of a wall to the other.
float weather(vec2 p) { return (textureLod(uGrain, p * .031, 0.).r - .5) * .5; }
uniform vec4 uLampPos[56], uLampCol[56];
vec3 bounce(vec3 P, vec3 N, int room) {
  vec3 s = vec3(0.);
  for (int i = room * 8; i < room * 8 + 8; i++) {
    vec4 a = uLampPos[i];
    vec3 L = a.xyz - P;
    float d2 = dot(L, L) + .5;
    vec3 l = L * inversesqrt(d2);
    float leave = a.w > 1.5 ? 1. : max(-mix(l.z, l.y, a.w), 0.);
    s += uLampCol[i].rgb * (max(dot(N, l) * .88 + .12, 0.) * leave / d2);
  }
  return s;
}
`

const VERT = `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNor; layout(location=2) in uvec4 aTag;
uniform mat4 uCam; uniform vec3 uEye; uniform vec4 uCell[7];
${BOUNCE}
out vec3 vP, vGlow, vBack; flat out vec3 vN; flat out ivec2 vId; out vec2 vShade, vUv;
void main() {
  vP = aPos; vN = aNor.xyz; vId = ivec2(aTag.xy);
  float base = uCell[vId.x].y;
  vUv = abs(vN.z) > .5 ? vec2(aPos.x, aPos.y - base) : abs(vN.x) > .5 ? vec2(aPos.z + 3.3, aPos.y - base) : aPos.xz;
  vShade = vec2(float(aTag.z) / 255., weather(vUv));
  vGlow = vId.y == 2 ? vec3(0.) : bounce(aPos, vN, vId.x);
  vBack = vec3(0.);
  if (vId.y == 1) { // what the polished floor mirrors: the back wall behind it
    vec3 R = reflect(aPos - uEye, vec3(0., 1., 0.));
    float back = vId.x == 1 && aPos.z > -3.6 ? -3.6 : -8.;
    if (R.z < 0.) vBack = bounce(vec3((aPos + R * ((back - aPos.z) / R.z)).xy, back), vec3(0., 0., 1.), vId.x);
  }
  gl_Position = uCam * vec4(aPos, 1.);
}`

// Walls, floors, ceilings and stairs.
export const mesh = [VERT, `${HEAD}${COMMON}
in vec3 vP, vGlow, vBack; flat in vec3 vN; flat in ivec2 vId; in vec2 vShade, vUv;
uniform sampler2D uDust;
uniform float uShut[5];       // the workshop's five roof shutters
uniform vec4 uBay;            // first bay: left edge, width, pitch, depth of the roof slot
uniform float uCutTone;
uniform vec3 uLow;
out vec4 o;

// Noon light sliding down each bay through a slot in the roof, one shutter per bay.
float roofLight(vec3 P, vec3 N) {
  float b = (P.x - uBay.x) / uBay.z; int i = int(clamp(floor(b), 0., 4.));
  float within = fract(b) * uBay.z; if (within > uBay.y || P.z > -8. + uBay.w) return 0.;
  float fall = N.y > .5 ? .74 : 1. - (5.4 - P.y) / 6.;
  float graze = N.z > .5 ? smoothstep(0., .5, within) * smoothstep(0., .5, uBay.y - within) : N.y > .5 ? 1.7 : .5;
  return uShut[i] * uShut[i] * graze * (.06 + .94 * fall * fall * fall * fall);
}

void main() {
  vec3 P = vP, N = vN; int room = vId.x, mat = vId.y; float ao = vShade.x;
  vec3 V = normalize(P - uEye);
  if (mat == 2) { o = vec4(film(vec3(uCutTone)), 1.); return; }
  vec3 S = normalize(vec3(uSlope, 1.));
  vec3 n = N, alb, c;
  if (mat == 1) alb = oxide(P.xz);
  else if (mat == 3) alb = vec3(.62, .40, .17);
  else {
    vec3 b; alb = concrete(vUv, vShade.y, b);
    n = normalize(abs(N.z) > .5 ? vec3(b.xy, N.z) : abs(N.x) > .5 ? vec3(N.x, b.y, b.x) : vec3(b.x, N.y, b.y));
  }
  float ndl = max(dot(n, S), 0.);
  float sun = 0.;
  if (ndl > 0. && uNight < 1.) sun = sunAt(P, room, 0.) * ndl;
  float facing = .72 + .28 * N.z + .16 * N.y;
  float lean = 1. + dot(n.xy - N.xy, vec2(-.35, .55));
  c = alb * (uSun * sun + ao * lean * (uSky * facing + vGlow));
  if (mat == 3) { // the handrail: polished on top, where hands go
    float shine = pow(max(dot(reflect(V, n), S), 0.), 24.);
    c = alb * (uSky * 2.4 + vGlow * 2.2 + uSun * (sun + shine * .4) + N.y * uSky * 2.);
  }
  if (room == 2) c += alb * uSun * roofLight(P, N) * .24;
  if (mat == 1) {
    // polished floor: a soft mirror of the back wall, or of the bright openings in the facade
    vec3 R = reflect(V, vec3(0., 1., 0.));
    vec2 wob = (texture(uGrain, P.xz * .045).rg - .5) * .03;
    R.xz += wob;
    float F = .03 + .60 * pow(1. - max(-V.y, 0.), 5.);
    float back = room == 1 && P.z > -3.6 ? -3.6 : -8.;
    float t = R.z < 0. ? (back - P.z) / R.z : -P.z / R.z;
    vec3 W = P + R * t;
    float rough = .035 + .022 * t;
    vec3 r;
    if (room == 5) {
      float s = sunAt(vec3(W.xy, -8.), 5, rough) * S.z;
      float wall = R.z < 0. ? smoothstep(rough, -rough, W.y - 5.2) * smoothstep(-26. - rough, -26. + rough, W.x) * smoothstep(-3.5 + rough, -3.5 - rough, W.x) : 0.;
      r = mix(uLow, uWall * (uSun * s + uSky * .8 + vBack), wall);
    } else if (R.z < 0.) {
      float s = 0.;
      for (int k = -1; k <= 1; k++) s += sunAt(vec3(W.x, W.y + float(k) * rough * 1.6, back), room, rough) / 3.;
      r = uWall * (uSun * s * S.z + uSky * .8 + vBack);
    } else {
      vec4 cell = uCell[room];
      float open = W.x > cell.x && W.x < cell.z && W.y > cell.y && W.y < cell.w ? smoothstep(-rough, rough, cut(W.xy)) : 0.;
      r = mix(uWall * uSky, uSky * 9. + uSun * .2, open);
    }
    // looking along the wall there is no single surface to mirror, so it settles to plain shade
    if (room != 5) r = mix(uWall * uSky, r, smoothstep(.04, .30, abs(R.z)));
    c += r * F * 1.5 * mix(.6, 1., ao);
  }
  c += texture(uDust, gl_FragCoord.xy / uRes).rgb;
  o = vec4(film(c * vignette()), 1.);
}`]

// The street wall. From inside it glows where it is cut; from outside at night the rooms show through.
export const facade = [`${HEAD}
layout(location=0) in vec2 aQ; uniform mat4 uCam; uniform vec4 uRect; uniform float uLift, uZ, uOut; uniform int uRoom; out vec3 vP, vGlow; out float vTone;
${BOUNCE}
void main() { vP = vec3(mix(uRect.xy, uRect.zw, aQ), uZ); vTone = weather(vP.xy + .45); vGlow = uOut > .5 ? vec3(0.) : bounce(vP, vec3(0., 0., -1.), uRoom); gl_Position = uCam * vec4(vP + vec3(0., uLift, 0.), 1.); }`, `${HEAD}${COMMON}
in vec3 vP, vGlow; in float vTone; uniform sampler2D uDust; uniform int uRoom; uniform float uLift, uOut; out vec4 o;
const float THICK = .42;
void main() {
  vec3 P = vP; if (P.y + uLift < 0.) discard; // still below the street
  vec3 V = normalize(P + vec3(0., uLift, 0.) - uEye);
  vec3 b; vec3 alb = concrete(vec2(P.x, P.y - uCell[uRoom].y) + .45, vTone, b);
  vec3 c = alb * (uSky * (uOut > .5 ? 1.5 : .55) + vGlow);
  float w = fwidth(P.x) + fwidth(P.y);
  float d = cut(P.xy) + (uOut > .5 ? 0. : uOpen[uRoom]);
  vec2 through = V.xy / max(abs(V.z), .02) * THICK;
  float d2 = cut(P.xy + clamp(through, -1.2, 1.2)) + (uOut > .5 ? 0. : uOpen[uRoom]);
  float near = smoothstep(-w, w, d), far = smoothstep(-w - .01, w + .01, d2);
  if (uOut > .5) {
    vec3 lamp = vec3(1., .60, .29);
    vec3 reveal = alb * lamp * 3.4 * uNight + alb * uSky;
    c += alb * lamp * uNight * .55 * exp(min(d, 0.) * 13.); // light spilling round the edges
    c = mix(c, reveal, near * (1. - far));
    // the room behind stays visible, but the air in it glows
    vec3 glow = lamp * (1.05 + .5 * (texture(uGrain, P.xy * .06).r - .5)) * uNight;
    float through = near * far;
    o = vec4(mix(film(c), film(glow), through), 1. - through * (1. - .80 * uNight)); return;
  }
  vec3 sky = uSky * 16. + uSun * .55;
  c = mix(c, mix(alb * (uSky * 7. + uSun * .55), sky, far), near);
  c += texture(uDust, gl_FragCoord.xy / uRes).rgb;
  o = vec4(film(c * vignette()), 1.);
}`]

// Dust in the sunbeams.
export const dust = [`${HEAD}
layout(location=0) in vec2 aQ; uniform mat4 uUnproject; out vec3 vRay;
void main() { vec2 p = aQ * 2. - 1.; vec4 a = uUnproject * vec4(p, 1., 1.); vRay = a.xyz; gl_Position = vec4(p, 0., 1.); }`, `${HEAD}${COMMON}
in vec3 vRay; uniform int uRoom; uniform vec3 uBoxA, uBoxB; uniform float uDense; out vec4 o;
void main() {
  vec3 V = normalize(vRay);
  vec3 a = (uBoxA - uEye) / V, b = (uBoxB - uEye) / V;
  vec3 lo = min(a, b), hi = max(a, b);
  float t0 = max(max(lo.x, lo.y), max(lo.z, 0.)), t1 = min(hi.x, min(hi.y, hi.z));
  if (t1 <= t0) { o = vec4(0.); return; }
  t1 = min(t1, t0 + 26.);
  // 4 x 4 ordered start offsets; the blur that follows averages exactly one such block
  ivec2 q = ivec2(gl_FragCoord.xy) & 3; int k = (((q.x ^ q.y) & 1) << 3) | ((q.y & 1) << 2) | ((q.x ^ q.y) & 2) | ((q.y & 2) >> 1);
  float j = (float(k) + .5) / 16.;
  float s = 0.; const int N = 16; float dt = (t1 - t0) / float(N);
  for (int i = 0; i < N; i++) {
    vec3 P = uEye + V * (t0 + dt * (float(i) + j));
    vec2 h = P.xy - P.z * uSlope; vec4 c = uCell[uRoom];
    if (h.x < c.x || h.x > c.z || h.y < c.y || h.y > c.w) continue;
    if (uRoom == 1 && P.y < 11.7 - .436 * (P.x - 18.) && P.z < -3.6) continue;
    s += textureLod(uCover, mapUv(h), 2.6).r * (uRoom == 0 ? leaves(h) : 1.);
  }
  float toSun = max(dot(V, normalize(vec3(uSlope, 1.))), 0.);
  o = vec4(uSun * s * dt * uDense * (1. + 3. * pow(toSun, 5.)), 1.);
}`]

export const soften = [`${HEAD}layout(location=0) in vec2 aQ; out vec2 vQ; void main() { vQ = aQ; gl_Position = vec4(aQ * 2. - 1., 0., 1.); }`, `${HEAD}
in vec2 vQ; uniform sampler2D uSrc; uniform vec2 uPx; out vec4 o;
void main() { o = (texture(uSrc, vQ + uPx * vec2(-.5, -.5)) + texture(uSrc, vQ + uPx * vec2(1.5, -.5)) + texture(uSrc, vQ + uPx * vec2(-.5, 1.5)) + texture(uSrc, vQ + uPx * vec2(1.5, 1.5))) * .25; }`]

// The panels that pictures are mounted on, with the shadow they leave on the concrete.
// The pictures themselves are page images, laid exactly on top.
export const panel = [`${HEAD}
layout(location=0) in vec2 aQ; uniform mat4 uCam; uniform vec4 uRect; uniform float uZ; uniform int uRoom; out vec2 vQ; out vec3 vGlow;
${BOUNCE}
void main() { vQ = (aQ - .5) * (uRect.zw + .9); vec3 P = vec3(uRect.xy + uRect.zw * .5 + vQ, uZ); vGlow = bounce(P, vec3(0., .3, .95), uRoom); gl_Position = uCam * vec4(P, 1.); }`, `${HEAD}${COMMON}
in vec2 vQ; in vec3 vGlow; uniform vec4 uRect; uniform float uShow; out vec4 o;
float box(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
void main() {
  vec2 h = uRect.zw * .5 + .022;
  float d = box(vQ, h), w = fwidth(vQ.x) + 1e-4, inside = smoothstep(w, -w, d);
  float near = 1. - smoothstep(-.02, .09, box(vQ + vec2(uSlope.x, max(uSlope.y, .5)) * .05, h));
  float wide = 1. - smoothstep(-.05, .34, box(vQ + vec2(uSlope.x, max(uSlope.y, .5)) * .12, h));
  vec3 c = vec3(.010, .010, .011) + uWall * (uSky * .5 + vGlow * .4);
  o = vec4(film(c * vignette()) * inside, max(inside, (near * .34 + wide * .26) * (1. - inside))) * uShow;
}`]

// Sky, ground and the wet street outside.
export const street = [`${HEAD}
layout(location=0) in vec2 aQ; uniform mat4 uUnproject; out vec3 vRay;
void main() { vec2 p = aQ * 2. - 1.; vRay = (uUnproject * vec4(p, 1., 1.)).xyz; gl_Position = vec4(p, .9999, 1.); }`, `${HEAD}${COMMON}
in vec3 vRay; uniform vec3 uTop, uLow; uniform float uFace, uLift, uCutTone; out vec4 o; // uFace: 0 = section drawing, 1 = street
vec3 skyAt(vec3 V) { float h = clamp(V.y * 1.6 + .06, 0., 1.); return mix(uLow, uTop, pow(h, .55)); }
void main() {
  vec3 V = normalize(vRay); vec3 c = skyAt(V);
  if (uEye.z > 0. && uEye.y - V.y / V.z * uEye.z < 0. && V.z < 0.) c = vec3(uCutTone); // the earth, cut through
  float t = -uEye.y / V.y;
  if (V.y < 0. && uEye.z + V.z * t > 0.) {
    vec3 P = uEye + V * t;
    vec2 g = texture(uGrain, P.xz * .023).rg; float far = smoothstep(4., 60., t), wet = smoothstep(.36, .60, g.r) * uNight * (1. - far * .6);
    vec3 R = reflect(V, vec3(0., 1., 0.)); R.xz += (texture(uGrain, P.xz * .17).gr - .5) * mix(.10, .018, wet);
    vec3 r = skyAt(R);
    float tw = -P.z / R.z;
    if (R.z < 0.) {
      vec3 W = P + R * tw;
      if (W.y < 24.6 + uLift && W.x > -3.5 && W.x < 49.) {
        float lit = 0.; for (int i = -2; i <= 2; i++) { vec2 q = W.xy + vec2(0., float(i) * (.16 + .02 * tw)); q.y -= uLift; lit += q.y < -uLift ? 0. : texture(uCover, mapUv(q), 1.6).r * .2; }
        r = mix(uWall * uSky, vec3(1., .60, .30) * 2.6 * uNight, lit);
      }
    }
    float F = .04 + .7 * pow(1. - max(-V.y, 0.), 4.);
    vec3 dry = uWall * (uSky * 1.6 + uSun * uSlope.y * .5 + uLow * .12) * (.62 + .3 * g.g * (1. - far));
    float show = uEye.z > 0. ? uFace : 1.;
    c = mix(c, dry * mix(1., .35, wet) + r * F * (.12 + 1.1 * wet), smoothstep(170., 40., t) * show);
  }
  o = vec4(film(c), 1.);
}`]

// Start-up only: draws the concrete tile and the noise it is weathered with.
const NOISE = `
float h1(vec2 p, float per) { p = mod(p, per); p = fract(p * vec2(.1031, .1130) + .117); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13 + p.y); }
float vn(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(h1(i, per), h1(i + vec2(1, 0), per), f.x), mix(h1(i + vec2(0, 1), per), h1(i + vec2(1, 1), per), f.x), f.y); }
float fbm(vec2 p, float per) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p, per); p = p * 2. + 17.; per *= 2.; a *= .5; } return s; }`
const FULL = `${HEAD}layout(location=0) in vec2 aQ; out vec2 vQ; void main() { vQ = aQ; gl_Position = vec4(aQ * 2. - 1., 0., 1.); }`

export const grain = [FULL, `${HEAD}${NOISE} in vec2 vQ; out vec4 o;
void main() { o = vec4(fbm(vQ * 6., 6.), fbm(vQ * 24. + 5., 24.), vn(vQ * 256., 256.), 1.); }`]

export const cast = [FULL, `${HEAD}${NOISE} in vec2 vQ; out vec4 o;
void main() {
  vec2 p = vQ * 7.2, pan = vec2(1.8, .9), c = p / pan, id = floor(c), f = (fract(c) - .5) * pan, e = pan * .5 - abs(f);
  float joint = min(e.x, e.y), px = 7.2 / 1024.;
  vec2 u = vQ * 6.;
  float tone = .93 + .12 * (h1(id * 1.7 + 3., 64.) - .5) + .30 * (fbm(vQ * 6. + 2., 6.) - .5) + .18 * (fbm(vQ * 28. + 9., 28.) - .5) + .10 * (vn(vQ * 512., 512.) - .5);
  tone *= 1. - .13 * smoothstep(.52, .80, fbm(vec2(vQ.x * 40., vQ.y * 3.), 120.));
  // small air pockets
  float pit = smoothstep(.93, .985, vn(vQ * 170. + 3., 170.)); tone *= 1. - .2 * pit;
  tone *= 1. - .42 * smoothstep(.011, .002, joint);
  vec2 g = vec2(abs(f.x) - .45, abs(f.y) - .225); float r = length(g);
  tone *= 1. - .42 * smoothstep(.030, .023, r); tone *= 1. - .08 * smoothstep(.062, .030, r);
  vec2 n = vec2(vn(vQ * 190., 190.) - .5, vn(vQ * 190. + 40., 190.) - .5) * .13 + vec2(vn(vQ * 44., 44.) - .5, vn(vQ * 44. + 21., 44.) - .5) * .11;
  if (joint < .014) n += (e.x < e.y ? vec2(sign(f.x), 0.) : vec2(0., sign(f.y))) * .30 * smoothstep(.014, .004, joint);
  if (r < .036) n += g / max(r, .001) * .34 * smoothstep(.018, .030, r);
  o = vec4(clamp(tone * .5, 0., 1.), n / 1.5 + .5, 1.);
}`]

export const cover = [FULL, `${HEAD} in vec2 vQ; uniform sampler2D uFacade; out vec4 o; void main() { float d = (texture(uFacade, vQ).r - .5) * .64; o = vec4(smoothstep(-.02, .02, d)); }`]
