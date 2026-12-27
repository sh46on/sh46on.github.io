export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const lerp = (a, b, t) => a + (b - a) * t
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t) }
export const rad = Math.PI / 180

// 4x4 matrices, column-major like WebGL and CSS matrix3d().
export function mul(a, b) {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  return o
}

// World to camera. yaw < 0 turns right, pitch > 0 looks up.
export function view({ x, y, z, yaw, pitch }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  const right = [cy, 0, -sy]
  const up = [sy * sp, cp, cy * sp]
  const back = [sy * cp, -sp, cy * cp]
  const dot = (v) => -(v[0] * x + v[1] * y + v[2] * z)
  return new Float32Array([right[0], up[0], back[0], 0, right[1], up[1], back[1], 0, right[2], up[2], back[2], 0, dot(right), dot(up), dot(back), 1])
}

// Camera to world.
export function pose({ x, y, z, yaw, pitch }) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
  return new Float32Array([cy, 0, -sy, 0, sy * sp, cp, cy * sp, 0, sy * cp, -sp, cy * cp, 0, x, y, z, 1])
}

export function projection(fov, aspect, near = 0.12, far = 160) {
  const f = 1 / Math.tan(fov / 2)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0])
}
