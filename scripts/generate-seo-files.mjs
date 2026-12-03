// Gera dist/robots.txt e dist/sitemap.xml a partir de src/routes.js —
// nunca à mão, para que só páginas com enabled:true possam lá entrar.
// Corre depois do `vite build` (ver package.json).
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { allPublishedRoutes } from '../src/routes.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, '..', 'dist')
const SITE_URL = 'https://onda.work'

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

const urls = allPublishedRoutes()
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
  </url>`).join('\n')}
</urlset>
`

writeFileSync(path.join(DIST, 'robots.txt'), robots)
writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap)

console.log(`✓ robots.txt e sitemap.xml gerados (${urls.length} URLs publicados)`)
