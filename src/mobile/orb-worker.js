import { makeCore } from './orb-core'

// Runs the core away from the page. The first message brings the canvas, later ones what has changed.
let core
self.onmessage = ({ data: { canvas, options, ...now } }) => {
  if (canvas) core = makeCore(canvas, { ...options, onReady: () => postMessage('ready'), onLost: () => postMessage('lost') })
  if (core) core.set(now)
  else postMessage('none')
}
