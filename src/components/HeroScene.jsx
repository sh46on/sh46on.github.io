import { useEffect, useRef } from 'react'
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, EdgesGeometry, Group, IcosahedronGeometry, LineBasicMaterial,
  LineLoop, LineSegments, Mesh, MeshBasicMaterial, NormalBlending, PerspectiveCamera, Points, PointsMaterial, Scene,
  ShaderMaterial, SphereGeometry, WebGLRenderer,
} from 'three'

/*
  Hero 3D scene — "the core". A dark, slowly morphing reactor core with a hot
  ignition-orange rim and scan lines sweeping across it, caged in a wireframe
  shell and two gyroscope rings with tick marks, inside a field of dust.
  It leans toward the pointer, opens up as you scroll, renders only while it
  is on screen, and draws a single still frame for people who prefer reduced
  motion. Loaded lazily, so three.js never blocks the first paint.
*/

// Ashima / Stefan Gustavson 3D simplex noise.
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const coreVert = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
varying vec3 vN;
varying vec3 vV;
varying vec3 vP;
varying float vD;
${NOISE}
float field(vec3 n){
  return snoise(n*uFreq + vec3(uTime*.14, uTime*.09, 0.)) * uAmp
       + snoise(n*uFreq*2.1 - vec3(0., uTime*.16, uTime*.07)) * uAmp * .16;
}
vec3 shape(vec3 n){ return n * (1. + field(n)); }
void main(){
  vec3 n = normalize(position);
  vec3 up = abs(n.y) < .99 ? vec3(0., 1., 0.) : vec3(1., 0., 0.);
  vec3 t = normalize(cross(up, n));
  vec3 b = normalize(cross(n, t));
  float e = .015;
  vec3 p0 = shape(n);
  vec3 p1 = shape(normalize(n + t*e));
  vec3 p2 = shape(normalize(n + b*e));
  vec3 nn = normalize(cross(p1 - p0, p2 - p0));
  if (dot(nn, n) < 0.) nn = -nn;
  vD = length(p0) - 1.;
  vP = p0;
  vec4 mv = modelViewMatrix * vec4(p0, 1.);
  vV = -mv.xyz;
  vN = normalize(normalMatrix * nn);
  gl_Position = projectionMatrix * mv;
}`

const coreFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uHot;
uniform vec3 uGlow;
varying vec3 vN;
varying vec3 vV;
varying vec3 vP;
varying float vD;
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(vV);
  float ndv = max(dot(n, v), 0.);
  float fres = pow(1. - ndv, 2.6);
  vec3 l = normalize(vec3(-.4, .8, .6));
  float diff = max(dot(n, l), 0.);
  vec3 h = normalize(l + v);
  float spec = pow(max(dot(n, h), 0.), 48.);

  // carbon body, warming up where the surface bulges out
  vec3 body = mix(uDeep, uMid, smoothstep(-.15, .3, vD * 2.4));
  vec3 c = body * (.55 + .7 * diff);

  // hot rim, drifting between ignition orange and amber with height
  vec3 rim = mix(uHot, uGlow, smoothstep(-.8, .9, n.y + sin(uTime * .4) * .2));
  c += rim * fres * 1.25;

  // fine scan lines in object space, crawling upward
  float lines = smoothstep(.86, 1., sin(vP.y * 38. - uTime * 1.6));
  c += uHot * lines * (.07 + fres * .5);

  // one bright sweep travelling up and down the core
  float sweep = exp(-pow((vP.y - sin(uTime * .45) * 1.25) * 7., 2.));
  c += mix(uHot, uGlow, .5) * sweep * (.3 + fres);

  c += vec3(1., .93, .93) * spec * .35;
  gl_FragColor = vec4(c, 1.);
}`

const dustVert = /* glsl */ `
attribute float aSeed;
uniform float uTime;
uniform float uSize;
varying float vA;
varying float vS;
void main(){
  vec3 p = position;
  float a = uTime * .04 * (.4 + aSeed);
  float c = cos(a), s = sin(a);
  p.xz = mat2(c, -s, s, c) * p.xz;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_PointSize = uSize * (.6 + aSeed) / -mv.z;
  vA = .3 + .7 * abs(sin(uTime * .8 + aSeed * 20.));
  vS = aSeed;
  gl_Position = projectionMatrix * mv;
}`

const dustFrag = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uHot;
uniform float uAlpha;
varying float vA;
varying float vS;
void main(){
  vec2 d = abs(gl_PointCoord - .5);
  // square "pixels" read more like instrument data than soft bokeh
  if (max(d.x, d.y) > .5) discard;
  bool hot = vS > .86;
  vec3 col = hot ? uHot : uColor;
  gl_FragColor = vec4(col, vA * uAlpha * (hot ? 1. : .8));
}`

// sRGB hex → [r, g, b] in 0..1, passed to the shaders as-is (no colour management).
const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]
}

const HOT = '#ff2d46'
const GLOW = '#ff6070'

function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function dust(count) {
  const r = rng(46)
  const pos = new Float32Array(count * 3)
  const seed = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    let x, y, z
    if (i < count * 0.45) {
      // a thin disc around the core
      const a = r() * Math.PI * 2
      const d = 2.2 + r() * 1.3
      x = Math.cos(a) * d
      z = Math.sin(a) * d
      y = (r() - 0.5) * 0.12
    } else {
      // a loose shell further out
      const u = r() * 2 - 1
      const a = r() * Math.PI * 2
      const d = 2.8 + r() * 2.4
      const s = Math.sqrt(1 - u * u)
      x = Math.cos(a) * s * d
      y = u * d * 0.8
      z = Math.sin(a) * s * d
    }
    pos.set([x, y, z], i * 3)
    seed[i] = r()
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('aSeed', new BufferAttribute(seed, 1))
  return g
}

// A circle plus tick marks (long every `major` ticks), like a gyroscope bezel.
function bezel(radius, ticks, major) {
  const N = 240
  const circle = new Float32Array(N * 3)
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2
    circle.set([Math.cos(a) * radius, Math.sin(a) * radius, 0], i * 3)
  }
  const tick = new Float32Array(ticks * 6)
  for (let k = 0; k < ticks; k++) {
    const a = (k / ticks) * Math.PI * 2
    const len = k % major === 0 ? 0.16 : 0.06
    const c = Math.cos(a)
    const s = Math.sin(a)
    tick.set([c * radius, s * radius, 0, c * (radius + len), s * (radius + len), 0], k * 6)
  }
  const cg = new BufferGeometry()
  cg.setAttribute('position', new BufferAttribute(circle, 3))
  const tg = new BufferGeometry()
  tg.setAttribute('position', new BufferAttribute(tick, 3))
  return [cg, tg]
}

// A short arc of a circle: the bright "scanner" that runs around a bezel.
function arc(radius, sweep) {
  const N = 48
  const pts = new Float32Array((N - 1) * 6)
  for (let i = 0; i < N - 1; i++) {
    const a = (sweep * i) / (N - 1)
    const b = (sweep * (i + 1)) / (N - 1)
    pts.set([Math.cos(a) * radius, Math.sin(a) * radius, 0, Math.cos(b) * radius, Math.sin(b) * radius, 0], i * 6)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pts, 3))
  return g
}

// Unique vertices of a geometry, for the small square nodes on the shell.
function nodes(geo) {
  const src = geo.getAttribute('position')
  const seen = new Set()
  const out = []
  for (let i = 0; i < src.count; i++) {
    const x = src.getX(i)
    const y = src.getY(i)
    const z = src.getZ(i)
    const k = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`
    if (seen.has(k)) continue
    seen.add(k)
    out.push(x, y, z)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3))
  return g
}

export default function HeroScene({ progress, bp }) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    if (!el) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = bp === 'mobile'

    let renderer
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: !small, powerPreference: 'high-performance' })
    } catch {
      return // no WebGL: the CSS glow behind the canvas stays as the fallback
    }
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)
    renderer.setPixelRatio(dpr)
    renderer.setClearColor(0x000000, 0)
    const canvas = renderer.domElement
    canvas.setAttribute('aria-hidden', 'true')
    el.appendChild(canvas)

    const scene = new Scene()
    const camera = new PerspectiveCamera(35, 1, 0.1, 100)
    const world = new Group()
    scene.add(world)
    // Everything with GPU memory goes in here, so unmounting frees it all.
    const owned = []
    const own = (thing) => { owned.push(thing); return thing }

    // Core
    const coreMat = own(new ShaderMaterial({
      vertexShader: coreVert,
      fragmentShader: coreFrag,
      uniforms: {
        uTime: { value: 0 },
        uAmp: { value: 0.2 },
        uFreq: { value: 0.9 },
        uDeep: { value: rgb('#0a0a0a') },
        uMid: { value: rgb('#2b0509') },
        uHot: { value: rgb(HOT) },
        uGlow: { value: rgb(GLOW) },
      },
    }))
    const core = new Mesh(own(new IcosahedronGeometry(1, small ? 28 : 44)), coreMat)
    core.scale.setScalar(1.12)
    world.add(core)

    // Wireframe shell, with square nodes on its vertices
    const shellSrc = own(new IcosahedronGeometry(1.85, 1))
    const lineMat = own(new LineBasicMaterial({ transparent: true, opacity: 0.16, depthWrite: false }))
    const shell = new Group()
    shell.add(new LineSegments(own(new EdgesGeometry(shellSrc)), lineMat))
    const nodeMat = own(new PointsMaterial({ color: HOT, size: small ? 0.07 : 0.055, sizeAttenuation: true }))
    shell.add(new Points(own(nodes(shellSrc)), nodeMat))
    world.add(shell)

    // Gyroscope bezels, each with a bright scanner arc and a satellite
    const hotLine = own(new LineBasicMaterial({ color: HOT, transparent: true, opacity: 0.95, depthWrite: false }))
    const satGeo = own(new SphereGeometry(0.05, 16, 16))
    const satMats = [own(new MeshBasicMaterial({ color: HOT })), own(new MeshBasicMaterial({ color: GLOW }))]
    const bezels = [
      { r: 2.3, ticks: 72, major: 6, tilt: [1.2, 0.25, 0.1], speed: 0.18, arcSpeed: 0.9 },
      { r: 2.68, ticks: 120, major: 10, tilt: [1.7, -0.5, 0], speed: -0.12, arcSpeed: -0.6 },
    ].map(({ r, ticks, major, tilt, speed, arcSpeed }, i) => {
      const holder = new Group()
      holder.rotation.set(...tilt)
      const spin = new Group()
      const [circle, marks] = bezel(r, ticks, major)
      spin.add(new LineLoop(own(circle), lineMat), new LineSegments(own(marks), lineMat))
      const sat = new Mesh(satGeo, satMats[i])
      sat.position.set(r, 0, 0)
      spin.add(sat)
      const scan = new LineSegments(own(arc(r, Math.PI / 3.2)), hotLine)
      holder.add(spin, scan)
      world.add(holder)
      return { holder, spin, scan, speed, arcSpeed, base: tilt[0] }
    })

    // Dust
    const dustMat = own(new ShaderMaterial({
      vertexShader: dustVert,
      fragmentShader: dustFrag,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 20 * dpr },
        uColor: { value: [1, 1, 1] },
        uHot: { value: rgb(HOT) },
        uAlpha: { value: 1 },
      },
    }))
    const motes = new Points(own(dust(small ? 600 : 1200)), dustMat)
    motes.rotation.x = 0.3
    world.add(motes)

    const applyTheme = () => {
      const light = document.documentElement.getAttribute('data-theme') !== 'dark'
      dustMat.uniforms.uColor.value = rgb(light ? '#0a0a0a' : '#f5f5f5')
      dustMat.uniforms.uAlpha.value = light ? 0.55 : 0.9
      dustMat.blending = light ? NormalBlending : AdditiveBlending
      dustMat.needsUpdate = true
      lineMat.color.set(light ? 0x0a0a0a : 0xf5f5f5)
      lineMat.opacity = light ? 0.24 : 0.17
    }
    applyTheme()

    // Pointer: tilt the whole scene a little toward the cursor.
    const target = { x: 0, y: 0 }
    const cur = { x: 0, y: 0 }
    const onPointer = (e) => {
      if (e.pointerType !== 'mouse') return
      target.x = e.clientX / window.innerWidth - 0.5
      target.y = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      const aspect = w / h
      camera.aspect = aspect
      // keep the outer bezel inside the frame whatever the shape of the box
      camera.position.z = 3.45 / (Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, aspect))
      camera.updateProjectionMatrix()
    }

    let t = reduce ? 6 : 0
    const update = (dt) => {
      const p = progress ? Math.min(1, Math.max(0, progress.get())) : 0
      t += dt
      cur.x += (target.x - cur.x) * Math.min(1, dt * 3)
      cur.y += (target.y - cur.y) * Math.min(1, dt * 3)
      coreMat.uniforms.uTime.value = t
      coreMat.uniforms.uAmp.value = 0.2 + p * 0.18
      dustMat.uniforms.uTime.value = t
      core.rotation.y = t * 0.12 + p * 1.4
      core.rotation.z = Math.sin(t * 0.2) * 0.15
      shell.rotation.y = -t * 0.07 - p * 0.8
      shell.rotation.x = t * 0.03
      shell.scale.setScalar(1 + p * 0.35)
      bezels.forEach((b, i) => {
        b.spin.rotation.z = t * b.speed
        b.scan.rotation.z = t * b.arcSpeed
        b.holder.rotation.x = b.base + p * (i ? -0.5 : 0.6)
      })
      world.rotation.y = cur.x * 0.7
      world.rotation.x = cur.y * 0.45 + p * 0.45
      world.scale.setScalar(1 - p * 0.14)
    }
    const render = () => renderer.render(scene, camera)

    let raf = 0
    let running = false
    let inView = true
    let last = 0
    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      update(dt)
      render()
    }
    const start = () => {
      if (running || reduce || !inView || document.hidden) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
    const stop = () => { running = false; cancelAnimationFrame(raf) }
    const still = () => { update(0); render() }

    fit()
    still()
    start()

    const ro = new ResizeObserver(() => { fit(); if (!running) still() })
    ro.observe(el)
    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting
      if (inView) start()
      else stop()
    })
    io.observe(el)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)
    const mo = new MutationObserver(() => { applyTheme(); if (!running) still() })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointermove', onPointer)
      owned.forEach((o) => o.dispose())
      renderer.dispose()
      canvas.remove()
    }
  }, [bp, progress])

  return <div className="hero__canvas" ref={host} />
}
