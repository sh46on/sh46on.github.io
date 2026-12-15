import { createHash } from 'node:crypto'
import { getStore } from '@netlify/blobs'

/*
  Unique-visitor counter, one per IP address.

  POST /api/visits  → registers this visitor (if new) and returns { count }
  GET  /api/visits  → returns { count } without registering anyone

  Raw IP addresses are never stored: each one is reduced to a salted SHA-256
  hash, and only that hash is kept (as a key in the "visitors" blob store).
  Set VISITOR_SALT in Netlify → Site configuration → Environment variables
  to your own random string; changing it later starts a fresh count.
  Obvious bots and link-preview crawlers are not counted.
*/

const BOTS = /bot|crawl|spider|slurp|preview|lighthouse|headless|pagespeed|facebookexternalhit|embedly|whatsapp|telegram|discord|monitor|curl|wget|python-requests/i
const TOTAL = 'meta/total'

// The GitHub Pages copy has no functions, so it reads this counter cross-origin.
const PAGES_ORIGIN = 'https://sh46on.github.io'

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': PAGES_ORIGIN },
  })

async function readTotal(store) {
  const v = await store.get(TOTAL)
  return v ? Number(v) || 0 : 0
}

// Atomic +1 on the running total (compare-and-swap on the entry's ETag).
async function bump(store) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const cur = await store.getWithMetadata(TOTAL, { type: 'text' })
    if (!cur) {
      const res = await store.set(TOTAL, '1', { onlyIfNew: true })
      if (res.modified) return 1
      continue
    }
    const next = (Number(cur.data) || 0) + 1
    const res = await store.set(TOTAL, String(next), { onlyIfMatch: cur.etag })
    if (res.modified) return next
  }
  // Under heavy contention, recount from the visitor keys themselves.
  const { blobs } = await store.list({ prefix: 'ip/' })
  await store.set(TOTAL, String(blobs.length))
  return blobs.length
}

export default async (req, context) => {
  if (req.method !== 'GET' && req.method !== 'POST') return json({ error: 'method not allowed' }, 405)
  const store = getStore({ name: 'visitors', consistency: 'strong' })

  try {
    if (req.method === 'POST') {
      const ua = req.headers.get('user-agent') || ''
      const ip = context.ip
      if (ip && ua && !BOTS.test(ua)) {
        const salt = process.env.VISITOR_SALT || 'sv-portfolio-visitors'
        const id = createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 40)
        const first = await store.set(`ip/${id}`, new Date().toISOString().slice(0, 10), { onlyIfNew: true })
        if (first.modified) return json({ count: await bump(store) })
      }
    }
    return json({ count: await readTotal(store) })
  } catch {
    return json({ error: 'unavailable' }, 503)
  }
}

export const config = { path: '/api/visits' }
