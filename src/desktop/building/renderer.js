// A small WebGL2 renderer made for this building. No library.
import * as S from './shaders.js'
import { MAP } from './facade.js'
import { finish, hour, lamps, measure, openings } from './light.js'
import { mul, projection, view } from './math.js'
import { bays, buildMesh, cells, DEPTH, ROOM, spots } from './world.js'

const { X, Y, STAIR_Z } = spots
const BOX = [
  [[X.left, Y.hall, -DEPTH], [X.wall, Y.top, 0]],
  [[X.stair, 0, -DEPTH], [X.end, 21.5, 0]],
  [[X.shop0, 0, -DEPTH], [X.shop1, Y.low, 0]],
  [[X.left, 0, -DEPTH], [X.gal1, Y.low, 0]],
  null,
  [[-26, 0, -DEPTH], [X.left - 0.5, 9, 0]],
  null,
]
// Rectangles of the facade, as seen from inside each room.
const INSIDE = [
  [ROOM.hall, X.left, Y.hall, X.wall, Y.top],
  [ROOM.stair, X.stair, 0, X.end, 21.5],
  [ROOM.shop, X.gal1, 0, X.shop1, Y.low],
  [ROOM.gallery, X.left, 0, X.gal1, Y.low],
]

export async function loadBitmap(src, opts) {
  const blob = await (await fetch(src)).blob()
  return createImageBitmap(blob, { colorSpaceConversion: 'none', ...opts })
}

export async function createRenderer(canvas, { antialias = true } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias, powerPreference: 'high-performance' })
  if (!gl) return null
  const hdr = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const later = gl.getExtension('KHR_parallel_shader_compile')
  const gone = []

  // ---- programs: start them all, then wait without blocking the page
  const build = ([vs, fs]) => {
    const p = gl.createProgram()
    const shaders = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s)
      return s
    })
    gl.linkProgram(p)
    return { p, shaders }
  }
  const prog = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, build(v)]))
  for (const [name, it] of Object.entries(prog)) {
    while (later && !gl.isContextLost() && !gl.getProgramParameter(it.p, later.COMPLETION_STATUS_KHR)) await new Promise((r) => { setTimeout(r, 8) })
    if (!gl.getProgramParameter(it.p, gl.LINK_STATUS)) throw new Error(`${name}: ${it.shaders.map((s) => gl.getShaderInfoLog(s)).join(' ')} ${gl.getProgramInfoLog(it.p)}`)
    it.u = {}
    const n = gl.getProgramParameter(it.p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(it.p, i).name.replace('[0]', ''); it.u[a] = gl.getUniformLocation(it.p, a) }
    it.shaders.forEach((s) => gl.deleteShader(s))
  }

  // ---- geometry
  const buffer = (target, data) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); gone.push(() => gl.deleteBuffer(b)); return b }
  const mesh = buildMesh()
  const meshVao = gl.createVertexArray()
  gl.bindVertexArray(meshVao)
  buffer(gl.ARRAY_BUFFER, mesh.pos); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
  buffer(gl.ARRAY_BUFFER, mesh.nor); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, 0, 0)
  buffer(gl.ARRAY_BUFFER, mesh.tag); gl.enableVertexAttribArray(2); gl.vertexAttribIPointer(2, 4, gl.UNSIGNED_BYTE, 0, 0)
  buffer(gl.ELEMENT_ARRAY_BUFFER, mesh.idx)
  // A plain square, and a finer one for walls whose soft light is worked out per vertex.
  const GRID = 24
  const gridVao = gl.createVertexArray()
  gl.bindVertexArray(gridVao)
  {
    const p = [], ix = [], n = GRID + 1
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) p.push(i / GRID, j / GRID)
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { const k = j * n + i; ix.push(k, k + 1, k + n, k + 1, k + n + 1, k + n) }
    buffer(gl.ARRAY_BUFFER, new Float32Array(p)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix))
  }
  const quadVao = gl.createVertexArray()
  gl.bindVertexArray(quadVao)
  buffer(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  // ---- textures. Units: 0 facade, 1 cover, 2 cast, 3 grain, 4 dust, 5 raw dust
  const texture = (unit, { repeat, mips = true, sharp } = {}) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t)
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    if (sharp && aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, sharp)
    gone.push(() => gl.deleteTexture(t))
    return t
  }
  const fbo = gl.createFramebuffer()
  const paint = (name, tex, w, h) => { // draw a start-up texture on the GPU
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.viewport(0, 0, w, h); gl.useProgram(prog[name].p); gl.bindVertexArray(quadVao)
    if (prog[name].u.uFacade) gl.uniform1i(prog[name].u.uFacade, 0)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  const plan = await loadBitmap('/building/facade.webp', { imageOrientation: 'flipY' })
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND)
  texture(0, { mips: false })
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, plan)
  const grain = texture(3, { repeat: true, sharp: 4 }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  paint('grain', grain, 512, 512); gl.activeTexture(gl.TEXTURE3); gl.generateMipmap(gl.TEXTURE_2D)
  const cast = texture(2, { repeat: true, sharp: 8 }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  paint('cast', cast, 1024, 1024); gl.activeTexture(gl.TEXTURE2); gl.generateMipmap(gl.TEXTURE_2D)
  const cover = texture(1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, plan.width / 2, plan.height / 2, 0, gl.RED, gl.UNSIGNED_BYTE, null)
  paint('cover', cover, plan.width / 2, plan.height / 2); gl.activeTexture(gl.TEXTURE1); gl.generateMipmap(gl.TEXTURE_2D)
  const dustTex = [texture(4, { mips: false }), texture(5, { mips: false })]
  const dustFbo = [gl.createFramebuffer(), gl.createFramebuffer()]

  // the bitmap was flipped for WebGL; measuring wants it upright
  const upright = document.createElement('canvas'); upright.width = plan.width / 4; upright.height = plan.height / 4
  { const g = upright.getContext('2d'); g.scale(1, -1); g.drawImage(plan, 0, -upright.height, upright.width, upright.height) }
  const holes = openings(measure(upright))
  plan.close()

  const lampPos = new Float32Array(56 * 4), lampCol = new Float32Array(56 * 4)
  const cellArr = new Float32Array(cells.flat())
  const b0 = bays()
  let panels = []
  let size = [0, 0, 0, 0]

  function resize(w, h) {
    if (canvas.width === w && canvas.height === h) return
    canvas.width = w; canvas.height = h
    const dw = Math.ceil(w / 4), dh = Math.ceil(h / 4)
    size = [w, h, dw, dh]
    if (!hdr) return
    dustTex.forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE4 + i)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, dw, dh, 0, gl.RGBA, gl.HALF_FLOAT, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, dustFbo[i])
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    })
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /*
    state: cam {x, y, z, yaw, pitch, fov, dx, dy, pin}, slope, leaf [sway x, sway y, strength, scale], tod, night, pale (0 dark, 1 light finish),
    see (rooms in view, nearest first), room (whose beams to draw), dust, open[7], shut[5], power[7], outdoors (is any sky in view), face (draw the street wall), lift (how far it still has to rise), street (0 section, 1 wet ground)
  */
  function render(s) {
    const [w, h, dw, dh] = size
    if (!w || gl.isContextLost()) return
    const fin = finish(s.pale), day = hour(s.tod)
    const sun = day.sun.map((v) => v * fin.sun * (s.shine ?? 1)), sky = day.sky.map((v) => v * fin.sky)
    lamps({ pos: lampPos, col: lampCol }, { cells: holes, slope: s.slope, sun, sky, fin, night: s.night, power: s.power, shut: s.shut, camX: s.cam.x })

    const { cam } = s, aspect = w / h
    const P = projection(cam.fov, aspect)
    const eye = { ...cam, x: cam.x + (cam.dx ?? 0), y: cam.y + (cam.dy ?? 0) }
    // Moving your head without moving the wall you are looking at.
    P[8] = (-P[0] * (cam.dx ?? 0)) / (cam.pin ?? DEPTH); P[9] = (-P[5] * (cam.dy ?? 0)) / (cam.pin ?? DEPTH)
    const V = view(eye), M = mul(P, V)
    const right = [V[0], V[4], V[8]], up = [V[1], V[5], V[9]], back = [V[2], V[6], V[10]]
    const U = new Float32Array(16)
    for (let i = 0; i < 3; i++) { U[i] = right[i] / P[0]; U[4 + i] = up[i] / P[5]; U[12 + i] = -back[i] + (right[i] * P[8]) / P[0] + (up[i] * P[9]) / P[5] }

    const pick = (name, target = size) => {
      const { p, u } = prog[name]
      gl.useProgram(p)
      const f3 = (k, v) => u[k] && gl.uniform3f(u[k], v[0], v[1], v[2])
      const i1 = (k, v) => u[k] && gl.uniform1i(u[k], v)
      i1('uFacade', 0); i1('uCover', 1); i1('uCast', 2); i1('uGrain', 3); i1('uDust', 4)
      if (u.uMap) gl.uniform4f(u.uMap, MAP.x, MAP.y, 1 / MAP.w, 1 / MAP.h)
      if (u.uSlope) gl.uniform2f(u.uSlope, s.slope[0], s.slope[1])
      if (u.uLeaf) gl.uniform4fv(u.uLeaf, s.leaf)
      if (u.uCell) gl.uniform4fv(u.uCell, cellArr)
      if (u.uOpen) gl.uniform1fv(u.uOpen, s.open)
      f3('uSun', sun); f3('uSky', sky); f3('uWall', fin.wall); f3('uFloor', fin.floor); f3('uEye', [eye.x, eye.y, eye.z])
      if (u.uLampPos) gl.uniform4fv(u.uLampPos, lampPos)
      if (u.uLampCol) gl.uniform4fv(u.uLampCol, lampCol)
      if (u.uExpo) gl.uniform1f(u.uExpo, fin.expo * (s.expo ?? 1))
      if (u.uNight) gl.uniform1f(u.uNight, s.night)
      if (u.uRes) gl.uniform2f(u.uRes, target[0], target[1])
      if (u.uCam) gl.uniformMatrix4fv(u.uCam, false, M)
      if (u.uUnproject) gl.uniformMatrix4fv(u.uUnproject, false, U)
      return u
    }

    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE)
    if (hdr) {
      gl.viewport(0, 0, dw, dh)
      gl.bindVertexArray(quadVao)
      if (s.dust > 0 && BOX[s.room]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, dustFbo[1])
        let u = pick('dust', [dw, dh])
        gl.uniform1i(u.uRoom, s.room); gl.uniform3fv(u.uBoxA, BOX[s.room][0]); gl.uniform3fv(u.uBoxB, BOX[s.room][1]); gl.uniform1f(u.uDense, s.dust)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        gl.bindFramebuffer(gl.FRAMEBUFFER, dustFbo[0])
        u = pick('soften'); gl.uniform1i(u.uSrc, 5); gl.uniform2f(u.uPx, 1 / dw, 1 / dh)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      } else { gl.bindFramebuffer(gl.FRAMEBUFFER, dustFbo[0]); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT) }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    gl.viewport(0, 0, w, h)
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL)

    gl.enable(gl.CULL_FACE)
    {
      const u = pick('mesh')
      gl.uniform1fv(u.uShut, s.shut)
      gl.uniform4f(u.uBay, b0[0][0], b0[0][1] - b0[0][0], b0[1][0] - b0[0][0], 0.7)
      gl.uniform1f(u.uCutTone, fin.cut)
      gl.uniform3fv(u.uLow, day.low.map((v) => v * (0.55 + 0.45 * s.pale)))
      gl.bindVertexArray(meshVao)
      for (const room of s.see) { const [at, n] = mesh.ranges[room]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_INT, at * 4) }
    }
    gl.disable(gl.CULL_FACE)
    gl.bindVertexArray(quadVao)
    { // whatever is still empty is sky or street; indoors it is only hairline gaps, which stay dark
      const u = pick('street'), k = s.outdoors ? 0.55 + 0.45 * s.pale : 0.03 + 0.2 * s.pale
      gl.uniform3fv(u.uTop, day.top.map((v) => v * k)); gl.uniform3fv(u.uLow, day.low.map((v) => v * k))
      gl.uniform1f(u.uFace, s.street ?? 0); gl.uniform1f(u.uLift, s.lift ?? -30); gl.uniform1f(u.uCutTone, fin.cut)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    if (eye.z < -0.25) {
      const u = pick('facade')
      gl.uniform1f(u.uLift, 0); gl.uniform1f(u.uZ, 0); gl.uniform1f(u.uOut, 0)
      gl.bindVertexArray(gridVao)
      for (const [room, ...rect] of INSIDE) { if (!s.see.includes(room)) continue; gl.uniform1i(u.uRoom, room); gl.uniform4f(u.uRect, ...rect); gl.drawElements(gl.TRIANGLES, GRID * GRID * 6, gl.UNSIGNED_SHORT, 0) }
      gl.bindVertexArray(quadVao)
    }

    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false)
    if (panels.length) {
      const u = pick('panel')
      for (const p of panels) {
        if (!s.see.includes(p.room) || !(p.show > 0)) continue
        gl.uniform4f(u.uRect, ...p.rect); gl.uniform1f(u.uZ, p.z); gl.uniform1i(u.uRoom, p.room); gl.uniform1f(u.uShow, p.show)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
    }
    if (s.face > 0) {
      const u = pick('facade')
      gl.depthMask(true); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.uniform1f(u.uLift, s.lift ?? 0); gl.uniform1f(u.uZ, 0.42); gl.uniform1f(u.uOut, 1); gl.uniform1i(u.uRoom, ROOM.street)
      gl.uniform4f(u.uRect, X.left - 0.5, 0, X.end + 0.5, Y.top + 0.6)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.depthMask(true)
    return { M, P, V }
  }

  return {
    gl, resize, render,
    hang: (list) => { panels = list }, // [{ rect: [x, y, w, h], z, room, show }]
    dispose() { gone.forEach((f) => f()); Object.values(prog).forEach(({ p }) => gl.deleteProgram(p)); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

export { STAIR_Z }
