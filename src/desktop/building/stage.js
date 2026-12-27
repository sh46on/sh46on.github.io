/*
  Runs the 3D version of the page (desktop only).
  The page itself is ordinary HTML. Each block marked `data-stop` is laid out like a normal
  screen, then painted on to its wall with one matrix, so it moves with the camera. Scrolling is
  the browser's own; nothing here blocks it or snaps it.
*/
import { clamp, lerp, mul, pose, projection, smooth, view } from './math.js'
import { LENGTH, marks, sections } from './plan.js'
import { createRenderer } from './renderer.js'
import { restAt, sceneAt } from './route.js'
import { DEPTH, ROOM, bays } from './world.js'

// When each block of text can be seen: [starts to show, fully there, starts to go, gone].
const near = (id, before, after, fade = 0.12) => [marks[id][0] - before - fade, marks[id][0] - before, marks[id][1] + after, marks[id][1] + after + fade]
const seen = {
  home: [-2, -1, 0.1, 0.34],
  steps: near('job0', 0.62, 0.3), job0: near('job0', 0.62, 0.38, 0.18), job1: near('job1', 0.5, 0.38, 0.18), job2: near('job2', 0.5, 0.38, 0.18), job3: near('job3', 0.5, 0.16, 0.2),
  skills: near('skills', 0.34, 0.24, 0.2), habits: near('skills', 0.34, 0.24, 0.2),
  work: near('work', 0.42, 0.34, 0.16), earlier: near('earlier', 0.6, 0.2, 0.2),
  // these two share a stretch of the wall, so the first is gone before the second comes
  about: near('about', 0.4, 0.04, 0.22), papers: near('papers', 0.1, 0.3, 0.22),
  system: near('system', 0.06, 0, 0.16), contact: near('contact', 0.14, 9, 0.24),
}

const step = (a, b, x) => smooth((x - a) / (b - a))

export async function startStage({ pale = 0, onSection, onStop, onReady } = {}) {
  const root = document.documentElement
  const canvas = document.createElement('canvas')
  canvas.className = 'stage__canvas'
  canvas.setAttribute('aria-hidden', 'true')
  const gpu = await createRenderer(canvas)
  if (!gpu) return null
  document.body.prepend(canvas)

  const undo = []
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); undo.push(() => target.removeEventListener(type, fn, opts)) }

  let w = 0, h = 0, quality = 1
  let now = 0, frameId = 0, lastTime = 0, idle = false, alive = true
  let wind = 0, still = 0 // seconds: how far the wind has blown, and how long nobody has touched anything
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const light = { pale, target: pale }
  const lamps = { now: [1, 1, 1, 1, 1, 1, 1], to: [1, 1, 1, 1, 1, 1, 1] }
  let bayPick = -1, bayEase = [0, 0, 0, 0, 0]
  let rise = 0 // the dust settles into the light when the page opens
  let sectionId = null, stopId = null, flight = null

  const frames = [...document.querySelectorAll('[data-stop]')].map((el) => {
    const id = el.dataset.stop
    return { el, id, stop: el.dataset.at ?? id, depth: +el.dataset.depth || 0, range: seen[id], alpha: -1, matrix: null, still: false }
  })
  let hung = []

  // ---- layout: tell the page's CSS where the walls are, and the renderer where the pictures hang
  function measure() {
    w = root.clientWidth; h = window.innerHeight
    gpu.resize(Math.round(w * quality), Math.round(h * quality))
    hung = []
    for (const f of frames) {
      f.rest = restAt(f.stop, w / h)
      const d = f.depth || f.rest.d, focal = h / 2 / Math.tan(f.rest.fov / 2), m = focal / d
      f.d = d; f.focal = focal
      const s = f.el.style
      s.setProperty('--m', `${m.toFixed(3)}px`) // one metre on this wall
      s.setProperty('--x0', `${(w / 2 - f.rest.x * m).toFixed(1)}px`) // where x = 0 and y = 0 would be
      s.setProperty('--y0', `${(h / 2 + f.rest.y * m).toFixed(1)}px`)
      f.plane = plane(f)
      f.still = false; f.matrix = null
      for (const el of f.el.querySelectorAll('[data-hang]')) {
        let x = 0, y = 0
        for (let n = el; n && n !== f.el; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop }
        const pw = el.offsetWidth / m, ph = el.offsetHeight / m
        hung.push({ f, rect: [f.rest.x + (x - w / 2) / m, f.rest.y - (y - h / 2) / m - ph, pw, ph], z: -DEPTH + 0.05, room: ROOM[el.dataset.hang], show: 0 })
      }
    }
    gpu.hang(hung)
    wake()
  }

  // Screen pixels at the stop -> points on the wall.
  function plane({ rest, d, focal }) {
    const k = d / focal
    return mul(pose(rest), new Float32Array([k, 0, 0, 0, 0, -k, 0, 0, 0, 0, 1, 0, (-w / 2) * k, (h / 2) * k, -d, 1]))
  }
  const toScreen = () => new Float32Array([w / 2, 0, 0, 0, 0, -h / 2, 0, 0, 0, 0, 1, 0, w / 2, h / 2, 0, 1])

  function placeFrames(s, scene) {
    const PV = mul(toScreen(), mul(projection(scene.cam.fov, w / h), view(scene.cam)))
    for (const f of frames) {
      const [a, b, c, d] = f.range
      let alpha = Math.min(a === b ? 1 : step(a, b, s), 1 - step(c, d, s))
      const still = scene.stay === f.stop
      if (alpha > 0 && !still) {
        const M = mul(PV, f.plane)
        // hide it once the wall is seen edge-on or from behind
        const cx = M[3] * (w / 2) + M[7] * (h / 2) + M[15]
        const l = M[7] * (h / 2) + M[15], r = M[3] * w + l
        if (cx <= 0 || (l <= 0.05 && r <= 0.05)) alpha = 0
        else {
          M[2] = M[6] = M[14] = 0; M[10] = 1; M[8] = M[9] = M[11] = 0
          const css = `matrix3d(${Array.from(M, (v) => +(v / cx).toFixed(7)).join(',')})`
          if (css !== f.matrix) { f.el.style.transform = css; f.matrix = css }
        }
      } else if (still && f.matrix !== 'none') { f.el.style.transform = 'none'; f.matrix = 'none' }
      alpha = Math.round(alpha * 100) / 100
      if (alpha !== f.alpha) {
        f.el.style.opacity = alpha
        f.el.style.visibility = ''
        f.el.classList.toggle('is-here', alpha > 0.6 && Math.abs(s - clamp(s, marks[f.stop][0], marks[f.stop][1])) < 0.35)
        f.alpha = alpha
      } else if (alpha) f.el.classList.toggle('is-here', alpha > 0.6 && Math.abs(s - clamp(s, marks[f.stop][0], marks[f.stop][1])) < 0.35)
    }
    for (const p of hung) p.show = p.f.alpha
  }

  function tell(s) {
    let id = 'home', stop = 'home'
    for (const [key, [first]] of Object.entries(sections)) if (s >= marks[first][0] - 0.45) id = key
    for (const key of Object.keys(marks)) if (s >= marks[key][0] - 0.35) stop = key
    if (id !== sectionId) { sectionId = id; onSection?.(id) }
    if (stop !== stopId) { stopId = stop; onStop?.(stop) }
  }

  // ---- one frame
  function draw(time) {
    frameId = 0
    if (!alive) return
    // nothing but leaves moving: half the frames are plenty
    if (idle && time - lastTime < 30) { wake(true); return }
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016); lastTime = time
    if (flight) fly(time)
    const target = clamp(window.scrollY / h, 0, LENGTH)
    if (Math.abs(target - now) > 4) { cut(); now = target } // a jump (anchor, End key): cut, don't race through the building
    const ease = (tau) => 1 - Math.exp(-dt / tau)
    now += (target - now) * ease(0.085)
    if (Math.abs(target - now) < 0.0004) now = target
    mouse.x += (mouse.tx - mouse.x) * ease(0.22); mouse.y += (mouse.ty - mouse.y) * ease(0.22)
    const dp = light.target - light.pale
    light.pale = Math.abs(dp) < 0.003 ? light.target : light.pale + clamp(dp * ease(0.3), -0.05, 0.05)
    if (rise < 1) rise = Math.min(1, rise + dt / 1.5)
    let busy = rise < 1 || !!flight || now !== target || light.pale !== light.target || Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.002
    for (let i = 0; i < 7; i++) {
      const d = lamps.to[i] - lamps.now[i]
      if (Math.abs(d) > 0.004) { lamps.now[i] += d * ease(0.16); busy = true } else lamps.now[i] = lamps.to[i]
    }
    for (let i = 0; i < 5; i++) {
      const to = bayPick < 0 ? 0 : 1, d = to - bayEase[i]
      if (Math.abs(d) > 0.01) { bayEase[i] += d * ease(0.14); busy = true } else bayEase[i] = to
    }

    const scene = sceneAt(now, w / h)
    scene.pale = light.pale
    scene.expo = lerp(1, scene.adapt, light.pale)
    wind += dt // a light wind in the tree outside the hall
    scene.leaf[0] += Math.sin(wind * 0.53) * 0.2 + Math.sin(wind * 1.61 + 1) * 0.06
    scene.leaf[1] += Math.sin(wind * 0.71 + 2) * 0.1
    scene.power = lamps.now
    scene.shut = scene.shut.map((v, i) => lerp(v, i === bayPick ? 1 : 0.2, bayEase[i]))
    // the sun follows the pointer a little, and so does your head
    const calm = 1 - scene.night
    scene.slope[0] -= mouse.x * 0.014 * calm; scene.slope[1] += mouse.y * 0.012 * calm
    const reach = scene.cam.z > 1 ? 0.6 : lerp(0.4, 0.13, smooth(now / marks.home[1])) // most in the hall, which is the deepest view
    scene.cam.dx = mouse.x * reach; scene.cam.dy = -mouse.y * reach * 0.5
    scene.shine = 1; scene.dust *= smooth(rise)
    placeFrames(now, scene)
    gpu.render(scene)
    tell(now)
    api.onFrame?.(now)
    // the wind drops after a while without anyone here, to save the battery
    still = busy ? 0 : still + dt
    if (busy || (now < marks.home[1] + 0.2 && still < 45)) wake(!busy)
  }
  function wake(gently) {
    idle = gently === true
    if (!frameId && alive && !document.hidden) frameId = requestAnimationFrame(draw)
  }

  // ---- moving about
  const veil = document.createElement('div')
  veil.className = 'stage__veil'
  document.body.append(veil)
  function cut() { veil.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' }) }
  function fly(time) {
    const u = clamp((time - flight.t0) / flight.ms)
    const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
    window.scrollTo({ top: lerp(flight.from, flight.to, e), behavior: 'instant' })
    if (u >= 1) flight = null
    else wake()
  }
  // Go to a stop or a section. Short trips are walked, long ones are cut.
  function to(id, { instant } = {}) {
    const stop = sections[id]?.[0] ?? id
    const [a, b] = marks[stop]
    const y = (id === 'home' ? 0 : a + Math.min(0.06, (b - a) / 4)) * h, dist = Math.abs(y - window.scrollY) / h
    flight = null
    if (instant || dist > 3.2) { cut(); now = clamp(y / h, 0, LENGTH); window.scrollTo({ top: y, behavior: 'instant' }) }
    else flight = { from: window.scrollY, to: y, t0: performance.now(), ms: 500 + 420 * dist }
    wake()
  }
  const stopFlight = () => { flight = null }
  on(window, 'scroll', wake, { passive: true })
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) on(window, type, stopFlight, { passive: true })
  on(window, 'pointermove', (e) => { mouse.tx = (e.clientX / w) * 2 - 1; mouse.ty = (e.clientY / h) * 2 - 1; wake() }, { passive: true })
  on(document, 'visibilitychange', () => { lastTime = performance.now(); wake() })
  on(window, 'resize', measure)
  // Tabbing to something that is painted on another wall takes you there.
  on(document, 'focusin', (e) => {
    const el = e.target.closest?.('[data-stop]')
    const f = el && frames.find((x) => x.el === el)
    if (f && e.target.matches(':focus-visible') && !el.classList.contains('is-here')) to(f.stop)
  })
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); api.stop() })

  const api = {
    to, measure, wake,
    setPale(v) { light.target = v; wake() },
    setLamps(list) { lamps.to = list; wake() },
    pickBay(i) { bayPick = i; wake() },
    bays: bays(),
    stop() {
      if (!alive) return
      alive = false
      cancelAnimationFrame(frameId)
      undo.forEach((f) => f())
      gpu.dispose(); canvas.remove(); veil.remove()
      for (const f of frames) { f.el.removeAttribute('style'); f.el.classList.remove('is-here') }
      root.classList.remove('stage', 'stage-on')
      window.__stage = undefined
      api.onStop?.()
    },
  }

  now = clamp(window.scrollY / window.innerHeight, 0, LENGTH)
  quality = 1
  measure()
  quality = await tune()
  if (!alive) return null
  measure()
  draw(performance.now())
  root.classList.add('stage-on')
  onReady?.()
  document.fonts?.ready.then(() => alive && measure())
  return api

  // Draw a few frames flat out and pick the sharpest picture this graphics chip can keep smooth.
  async function tune() {
    const { gl } = gpu, scene = sceneAt(1.9, w / h)
    scene.pale = 0
    const run = async (n) => {
      const t = performance.now()
      for (let i = 0; i < n; i++) gpu.render(scene)
      const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      gl.flush()
      for (;;) {
        const state = gl.clientWaitSync(done, 0, 0)
        if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED || state === gl.WAIT_FAILED || performance.now() - t > 900) break
        await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0) })
      }
      gl.deleteSync(done)
      return (performance.now() - t) / n
    }
    await run(2) // the first frames also finish compiling
    const ms = await run(8)
    const most = Math.min(window.devicePixelRatio || 1, 2)
    // aim for 9 ms a frame, which leaves room for the page itself at 60 frames a second
    return Math.round(clamp(Math.sqrt(9 / Math.max(ms, 0.5)), 0.6, most) * 20) / 20
  }
}
