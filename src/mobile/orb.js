/*
  "The core" behind the portrait: a dark, slowly turning ball with a hot red rim and scan lines, in
  a wire cage with two gyroscope rings, among drifting dust. Plain WebGL 2, no library. It leans
  back and opens up as the page scrolls on, runs only while it can be seen, and lowers its own
  resolution on a phone that cannot keep up.
*/

// Simplex noise in 3D by Ashima Arts and Stefan Gustavson (MIT licence).
const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)),x0=v-i+dot(i,C.xxx),g=step(x0.yzx,x0.xyz),l=1.-g,i1=min(g.xyz,l.zxy),i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx,x2=x0-i2+C.yyy,x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec3 ns=.142857142857*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z),x_=floor(j*ns.z),y_=floor(j-7.*x_),x=x_*ns.x+ns.yyyy,y=y_*ns.x+ns.yyyy,h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy),b1=vec4(x.zw,y.zw),s0=floor(b0)*2.+1.,s1=floor(b1)*2.+1.,sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy,a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x),p1=vec3(a0.zw,h.y),p2=vec3(a1.xy,h.z),p3=vec3(a1.zw,h.w);
  vec4 n=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=n.x;p1*=n.y;p2*=n.z;p3*=n.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const HEAD = '#version 300 es\nprecision highp float;\n'
const shaders = {
  core: [`
in vec3 at; uniform mat4 view, eye; uniform float time, amp, away; out vec3 vN, vV, vP; out float vD;
${NOISE}
float field(vec3 n){ return snoise(n*.9 + vec3(time*.14, time*.09, 0.))*amp + snoise(n*1.89 - vec3(0., time*.16, time*.07))*amp*.16; }
vec3 shape(vec3 n){ return n*(1. + field(n)); }
void main(){
  vec3 n = normalize(at), up = abs(n.y) < .99 ? vec3(0,1,0) : vec3(1,0,0), t = normalize(cross(up, n)), b = cross(n, t);
  vec3 p = shape(n), nn = normalize(cross(shape(normalize(n + t*.03)) - p, shape(normalize(n + b*.03)) - p));
  vD = length(p) - 1.; vP = p; vN = mat3(view)*(dot(nn, n) < 0. ? -nn : nn);
  vec4 q = view*vec4(p, 1.); vV = vec3(0., 0., away) - q.xyz; gl_Position = eye*q;
}`, `
in vec3 vN, vV, vP; in float vD; uniform float time; out vec4 o;
const vec3 HOT = vec3(1., .176, .275), GLOW = vec3(1., .376, .439);
void main(){
  vec3 n = normalize(vN), v = normalize(vV), l = normalize(vec3(-.4, .8, .6));
  float rim = pow(1. - max(dot(n, v), 0.), 2.6), diff = max(dot(n, l), 0.), spec = pow(max(dot(n, normalize(l + v)), 0.), 48.);
  vec3 c = mix(vec3(.039), vec3(.169, .02, .035), smoothstep(-.15, .3, vD*2.4))*(.55 + .7*diff);
  c += mix(HOT, GLOW, smoothstep(-.8, .9, n.y + sin(time*.4)*.2))*rim*1.25;
  c += HOT*smoothstep(.86, 1., sin(vP.y*38. - time*1.6))*(.07 + rim*.5);
  float sweep = (vP.y - sin(time*.45)*1.25)*7.;
  c += mix(HOT, GLOW, .5)*exp(-sweep*sweep)*(.3 + rim) + vec3(1., .93, .93)*spec*.35;
  o = vec4(c, 1.);
}`],
  line: [`
in vec3 at; uniform mat4 view, eye; uniform float size; void main(){ gl_Position = eye*view*vec4(at, 1.); gl_PointSize = size/gl_Position.w; }`, `
uniform vec4 ink; uniform float disc; out vec4 o; void main(){ if (disc > 0. && length(gl_PointCoord - .5) > .5) discard; o = ink; }`],
  dust: [`
in vec4 at; uniform mat4 view, eye; uniform float time, size; out float vA, vS;
void main(){
  float a = time*.04*(.4 + at.w), c = cos(a), s = sin(a);
  vec3 p = at.xyz; p.xz = mat2(c, -s, s, c)*p.xz;
  gl_Position = eye*view*vec4(p, 1.); gl_PointSize = size*(.6 + at.w)/gl_Position.w;
  vA = .3 + .7*abs(sin(time*.8 + at.w*20.)); vS = at.w;
}`, `
in float vA, vS; uniform vec4 ink; uniform float glow; out vec4 o;
void main(){ bool hot = vS > .86; float a = vA*ink.a*(hot ? 1. : .8); o = vec4((hot ? vec3(1., .176, .275) : ink.rgb)*a, a*(1. - glow)); }`],
}

// ---- 4 by 4 matrices, column by column
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o }
function place(x, y, z, size = 1) {
  // turned about x, then y, then z, as three.js does it
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z)
  return new Float32Array([c * e, a * f + b * e * d, b * f - a * e * d, 0, -c * f, a * e - b * f * d, b * e + a * f * d, 0, d, -b * c, a * c, 0, 0, 0, 0, 1].map((v, i) => (i < 12 ? v * size : v)))
}

// ---- shapes
function ball(n) {
  const at = [], tri = []
  for (let f = 0; f < 6; f++) {
    const base = at.length / 3, axis = f >> 1, side = f & 1 ? 1 : -1
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      // evenly spaced angles, or the corners of the cube would be crowded
      const u = Math.tan((i / n - 0.5) * Math.PI / 2), v = Math.tan((j / n - 0.5) * Math.PI / 2), p = [0, 0, 0]
      p[axis] = side; p[(axis + 1) % 3] = u * side; p[(axis + 2) % 3] = v
      const l = Math.hypot(...p)
      at.push(p[0] / l, p[1] / l, p[2] / l)
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = base + j * (n + 1) + i, b = a + n + 1; tri.push(a, a + 1, b, a + 1, b + 1, b) }
  }
  return { at: new Float32Array(at), tri: new Uint16Array(tri) }
}
// The corners and edges of a ball made of 80 triangles.
function cage(r) {
  const g = (1 + Math.sqrt(5)) / 2, p = []
  for (const a of [-1, 1]) for (const b of [-g, g]) p.push([0, a, b], [a, b, 0], [b, 0, a])
  const near = (list, d) => { const out = []; list.forEach((a, i) => list.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < d) out.push([a, b]) })); return out }
  const middle = near(p, 2.1).map(([a, b]) => a.map((v, k) => (v + b[k]) / 2))
  const all = [...p, ...middle].map((v) => { const l = Math.hypot(...v) / r; return v.map((c) => c / l) })
  return { nodes: all.flat(), edges: near(all, r * 0.63).flat(2) }
}
const spot = (r, a) => [Math.cos(a) * r, Math.sin(a) * r, 0]
function ring(r, ticks, major) {
  const out = []
  for (let i = 0; i < 180; i++) out.push(...spot(r, i / 90 * Math.PI), ...spot(r, (i + 1) / 90 * Math.PI))
  for (let k = 0; k < ticks; k++) { const a = k / ticks * 2 * Math.PI; out.push(...spot(r, a), ...spot(r + (k % major ? 0.06 : 0.16), a)) }
  return out
}
const arc = (r) => Array.from({ length: 48 }, (_, i) => [spot(r, i / 48 * Math.PI / 3.2), spot(r, (i + 1) / 48 * Math.PI / 3.2)]).flat(2)
function dust(count) {
  let seed = 46
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const out = []
  for (let i = 0; i < count; i++) {
    const a = rnd() * 2 * Math.PI
    if (i < count * 0.45) { const d = 2.2 + rnd() * 1.3; out.push(Math.cos(a) * d, (rnd() - 0.5) * 0.12, Math.sin(a) * d, rnd()) } // a thin disc
    else { const u = rnd() * 2 - 1, d = 2.8 + rnd() * 2.4, s = Math.sqrt(1 - u * u); out.push(Math.cos(a) * s * d, u * d * 0.8, Math.sin(a) * s * d, rnd()) } // and a loose shell
  }
  return out
}

const HOT = [1, 0.176, 0.275]

export function startOrb(host, { still }) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' })
  if (!gl) return () => {} // the red glow behind it stays
  const root = document.documentElement
  let alive = true, raf = 0, seen = true, last = 0, time = still ? 6 : 0
  let sharp = Math.min(window.devicePixelRatio || 1, 1.5), slow = 0, frames = 0, pale = false, tall = 1, eye, away

  // ---- programs; the browser may compile them on another thread
  const later = gl.getExtension('KHR_parallel_shader_compile')
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, HEAD + src); gl.compileShader(s); return s }
  const prog = Object.fromEntries(Object.entries(shaders).map(([name, [v, f]]) => {
    const p = gl.createProgram()
    gl.attachShader(p, make(gl.VERTEX_SHADER, v)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, f))
    gl.bindAttribLocation(p, 0, 'at'); gl.linkProgram(p)
    return [name, { p }]
  }))

  // ---- geometry
  const mesh = (data, size = 3, tri) => {
    const vao = gl.createVertexArray(), b = gl.createBuffer()
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0)
    if (tri) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tri, gl.STATIC_DRAW) }
    return { vao, n: tri ? tri.length : data.length / size }
  }
  const core = ball(22), wires = cage(1.85)
  const shape = {
    core: mesh(core.at, 3, core.tri), edges: mesh(wires.edges), nodes: mesh(wires.nodes), dust: mesh(dust(600), 4),
    rings: [
      { r: 2.3, ticks: 72, major: 6, tilt: [1.2, 0.25, 0.1], turn: 0.18, scan: 0.9 },
      { r: 2.68, ticks: 120, major: 10, tilt: [1.7, -0.5, 0], turn: -0.12, scan: -0.6 },
    ].map((k) => ({ ...k, line: mesh(ring(k.r, k.ticks, k.major)), arc: mesh(arc(k.r)), moon: mesh([k.r, 0, 0]) })),
  }

  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight
    if (!w || !h) return
    canvas.width = Math.round(w * sharp); canvas.height = Math.round(h * sharp)
    tall = host.closest('section').offsetHeight
    const f = 1 / Math.tan((35 * Math.PI) / 360), aspect = w / h
    // far enough back to keep the outer ring in the picture
    away = 3.45 * f / Math.min(1, aspect)
    const near = 0.5, far = 60
    eye = mul(new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -away, 1]))
  }

  const bind = (name, view, set = {}) => {
    const k = prog[name]
    gl.useProgram(k.p)
    k.u ??= new Proxy({}, { get: (o, u) => (o[u] ??= gl.getUniformLocation(k.p, u)) })
    gl.uniformMatrix4fv(k.u.eye, false, eye); gl.uniformMatrix4fv(k.u.view, false, view)
    for (const [u, v] of Object.entries(set)) if (v.length) gl.uniform4f(k.u[u], ...v); else gl.uniform1f(k.u[u], v)
  }
  const draw = (m, mode) => { gl.bindVertexArray(m.vao); if (mode === undefined) gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(mode, 0, m.n) }
  const ink = (rgb, a) => [rgb[0] * a, rgb[1] * a, rgb[2] * a, a]

  const paint = () => {
    const p = Math.min(1, Math.max(0, window.scrollY / tall)), t = time, half = canvas.height / 2
    const world = place(p * 0.45, 0, 0, 1 - p * 0.14)
    const line = pale ? [0.04, 0.04, 0.04] : [0.96, 0.96, 0.96], thin = ink(line, pale ? 0.24 : 0.17)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND)
    bind('core', mul(world, place(0, t * 0.12 + p * 1.4, Math.sin(t * 0.2) * 0.15, 1.12)), { time: t, amp: 0.2 + p * 0.18, away })
    draw(shape.core)
    const shell = mul(world, place(t * 0.03, -t * 0.07 - p * 0.8, 0, 1 + p * 0.35))
    bind('line', shell, { ink: [...HOT, 1], size: half * 0.08, disc: 0 })
    draw(shape.nodes, gl.POINTS)
    const turned = shape.rings.map((k, i) => ({ k, held: mul(world, place(k.tilt[0] + p * (i ? -0.5 : 0.6), k.tilt[1], k.tilt[2])) }))
    for (const { k, held } of turned) { bind('line', mul(held, place(0, 0, t * k.turn)), { size: half * 0.32, disc: 1 }); draw(k.moon, gl.POINTS) }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    bind('line', shell, { ink: thin, disc: 0 }); draw(shape.edges, gl.LINES)
    for (const { k, held } of turned) {
      bind('line', mul(held, place(0, 0, t * k.turn)), { ink: thin }); draw(k.line, gl.LINES)
      bind('line', mul(held, place(0, 0, t * k.scan)), { ink: ink(HOT, 0.95) }); draw(k.arc, gl.LINES)
    }
    bind('dust', mul(world, place(0.3, 0, 0)), { time: t, size: 20 * sharp, ink: [...line, pale ? 0.55 : 0.9], glow: pale ? 0 : 1 })
    draw(shape.dust, gl.POINTS)
  }

  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const gap = now - last
    if (gap < 10) return // sixty pictures a second are enough on a faster screen
    last = now
    time += Math.min(0.05, gap / 1000)
    paint()
    // Too slow over half a second: draw fewer pixels.
    if (gap < 200) { slow += gap; frames++ }
    if (frames === 30) { if (slow / 30 > 23 && sharp > 0.7) { sharp = Math.max(0.7, sharp * 0.72); fit() } slow = frames = 0 }
  }
  const run = () => {
    cancelAnimationFrame(raf); raf = 0
    if (!alive || !eye) return
    if (still) paint()
    else if (seen && !document.hidden) { last = performance.now(); slow = frames = 0; raf = requestAnimationFrame(tick) }
  }

  const colours = () => { pale = root.dataset.theme !== 'dark'; if (eye && !raf) paint() }
  const size = new ResizeObserver(() => { fit(); if (eye && !raf) paint() })
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() })
  const theme = new MutationObserver(colours)

  const begin = () => {
    if (!alive) return
    if (later && !Object.values(prog).every(({ p }) => gl.getProgramParameter(p, later.COMPLETION_STATUS_KHR))) { setTimeout(begin, 30); return }
    if (!Object.values(prog).every(({ p }) => gl.getProgramParameter(p, gl.LINK_STATUS))) return
    host.append(canvas)
    fit(); colours()
    size.observe(host); view.observe(host); theme.observe(root, { attributeFilter: ['data-theme'] })
    document.addEventListener('visibilitychange', run)
    requestAnimationFrame(() => canvas.classList.add('is-on'))
  }
  canvas.addEventListener('webglcontextlost', () => { alive = false; cancelAnimationFrame(raf); canvas.remove() })
  begin()

  return () => {
    alive = false
    cancelAnimationFrame(raf)
    size.disconnect(); view.disconnect(); theme.disconnect()
    document.removeEventListener('visibilitychange', run)
    canvas.remove()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
