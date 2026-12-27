import react from '@vitejs/plugin-react'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer, defineConfig } from 'vite'
import { INDEXNOW_KEY, PERSON, SITE_URL, SITEMAP_IMAGES } from './seo.config.js'

const today = new Date().toISOString().slice(0, 10)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const robots = `# Every crawler is welcome.
User-agent: *
Allow: /

# AI and answer engines too, so they can describe Sharon correctly.
User-agent: GPTBot
Allow: /
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${SITEMAP_IMAGES.map(([path, title]) => `    <image:image>
      <image:loc>${SITE_URL}/${path}</image:loc>
      <image:title>${esc(title)}</image:title>
    </image:image>`).join('\n')}
  </url>
</urlset>
`

const llms = `# ${PERSON.name}

> ${PERSON.role} (${PERSON.focus}) in ${PERSON.location}. Also known online as ${PERSON.aliases.slice(2).join(', ')}.

Website: ${SITE_URL}/

## About
- About 2 years of software development experience.
- Software Engineer at Quest Innovative Solutions, Kochi (Aug 2026 – Present).
- Before that: Software Engineer Trainee (Jun 2024 – Dec 2025) and Python Full-Stack Developer Intern (Mar – Jun 2024) at the same company.
- Earlier: Fire Alarm Technician at Naffco Electro Mechanical Co. (LLC), Abu Dhabi (2023 – 2024).
- Works with Python, Django, Django REST Framework, React, Angular, JavaScript, PostgreSQL, MySQL, MongoDB, Firebase, Docker and AWS S3.

## Projects
- [Deals by KEQA](https://dealsbykeqa.com): supermarket flyer and deals platform for Qatar (web and mobile app), built with React and Django REST Framework.
- [DQD Gaming](https://dqdgaming.com): booking platform for a gaming lounge, built with React, Django and PostgreSQL.
- [Loveland Holidays](https://lovelandholidays.com): Kerala and South India travel website, built with React, Vite and Tailwind CSS.

## Profiles
- GitHub: https://github.com/sh46on
- LinkedIn: https://www.linkedin.com/in/sharon-varghese-38ba58325/
- Instagram: https://www.instagram.com/sh.46.on/
- Facebook: https://www.facebook.com/sh.46.on
`

// Fills %SITE_URL% / %BUILD_DATE% in index.html and writes the crawler files into dist/.
function seo() {
  return {
    name: 'portfolio-seo',
    transformIndexHtml(html) {
      return html.replaceAll('%SITE_URL%', SITE_URL).replaceAll('%BUILD_DATE%', today)
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llms })
      this.emitFile({ type: 'asset', fileName: `${INDEXNOW_KEY}.txt`, source: INDEXNOW_KEY })
    },
  }
}

/*
  Writes both versions of the finished page into index.html, each with its styles, so the content is
  there before any JavaScript arrives, and for crawlers that never run it. React takes over from there.
  The mobile version is the page itself. The desktop version waits in a <template>, and a computer
  puts it in place before the first paint.
*/
const swap = `(function () {
  var t = document.getElementById('desktop'), html = document.documentElement, box = document.getElementById('root')
  if (html.classList.contains('swap')) {
    t.content.querySelectorAll('[data-css]').forEach(function (el) { document.head.appendChild(el) })
    box.replaceChildren(t.content)
    box.dataset.page = 'desktop'
    html.classList.remove('swap')
  }
  t.remove()
})()`
function prerender() {
  return {
    name: 'portfolio-prerender',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      async handler(html, { bundle }) {
        const chunk = (end) => Object.values(bundle).find((f) => f.type === 'chunk' && f.facadeModuleId?.endsWith(end)) ?? this.error(`prerender: ${end} is missing from the build`)
        const files = (c, seen = new Set()) => { if (!seen.has(c.fileName)) { seen.add(c.fileName); c.imports.forEach((f) => files(bundle[f], seen)) } return seen }
        const entry = files(chunk('/index.html'))
        const code = (end) => [...files(chunk(end))].filter((f) => !entry.has(f)).map((f) => `/${f}`)

        const server = await createServer({ configFile: false, appType: 'custom', logLevel: 'error', plugins: [react()], server: { middlewareMode: true, watch: null, hmr: false, ws: false } })
        const page = {}
        try {
          for (const name of ['mobile', 'desktop']) {
            const { default: App } = await server.ssrLoadModule(`/src/${name}/App.jsx`)
            const [css] = chunk(`/${name}/App.jsx`).viteMetadata.importedCss
            page[name] = {
              markup: renderToString(createElement(App)).replace(/^(<link rel="preload"[^>]*>)+/, ''),
              // The styles are in the page already. The second tag loads nothing; it tells Vite's loader that this file is taken care of.
              css: `<style data-css>${bundle[css].source}</style><link data-css rel="stylesheet" href="/${css}" disabled>`,
            }
          }
        } finally { await server.close() }

        const { mobile, desktop } = page
        return html
          .replace('{} /* %CODE% */', () => JSON.stringify({ mobile: code('/mobile/App.jsx'), desktop: code('/desktop/App.jsx'), stage: code('/building/stage.js') }))
          .replace('</head>', () => `  ${mobile.css}\n  </head>`)
          .replace('<div id="root"></div>', () => `<div id="root" data-page="mobile">${mobile.markup}</div>\n    <template id="desktop">${desktop.css}${desktop.markup}</template>\n    <script>${swap}</script>`)
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seo(), prerender()],
})
