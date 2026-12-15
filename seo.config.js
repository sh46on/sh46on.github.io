// SEO settings shared by the build (vite.config.js) and the IndexNow ping script.

// Primary address of the site. Every build uses it for the canonical link, sitemap
// and share image, including the Netlify copy, so search engines treat the two
// hosts as one site. Set SITE_URL to override it (for a custom domain, say).
export const SITE_URL = (
  process.env.SITE_URL ||
  'https://sh46on.github.io'
).replace(/\/+$/, '')

// IndexNow lets Bing, Yandex, Seznam, Naver and Yep learn about updates instantly.
// The same key is published at /<key>.txt so they can verify the site owns it.
export const INDEXNOW_KEY = 'dd3a0828d96cf90034d22633cc5ee43d'

export const PERSON = {
  name: 'Sharon K Varghese',
  aliases: ['Sharon', 'Sharon Varghese', 'sh46on', 'sh.46.on', 'SV'],
  role: 'Full-Stack Developer',
  focus: 'Python, Django, React & Angular',
  location: 'Kochi, Kerala, India',
}

// Images listed in the sitemap so they can appear in image search for the name.
export const SITEMAP_IMAGES = [
  ['og-image.jpg', 'Sharon K Varghese — Full-Stack Developer, Kochi'],
  ['img/forest.webp', 'Sharon K Varghese'],
  ['img/studio.webp', 'Sharon Varghese — studio portrait'],
  ['img/park-2.webp', 'Sharon Varghese (sh46on)'],
  ['img/street.webp', 'Sharon K Varghese'],
  ['img/mural.webp', 'Sharon Varghese'],
]
