// Servidor estático sem fallback de SPA — imita exatamente o comportamento
// da Vercel em produção (ficheiro exato ou 404.html), para validar que o
// build final funciona como vai funcionar a sério. Só para testes locais,
// não faz parte do pipeline de build.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(__dirname, '..', 'dist')
const PORT = Number(process.argv[2] || 5050)

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain',
}

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0])
  let filePath = path.join(DIST, urlPath)

  try {
    const s = await stat(filePath)
    if (s.isDirectory()) filePath = path.join(filePath, 'index.html')
  } catch {
    // ficheiro exato não existe — tenta <path>.html (como o cleanUrls da Vercel), senão 404.html real
    if (!path.extname(filePath)) {
      try {
        await stat(filePath + '.html')
        filePath += '.html'
      } catch {
        filePath = path.join(DIST, '404.html')
        res.statusCode = 404
      }
    } else {
      filePath = path.join(DIST, '404.html')
      res.statusCode = 404
    }
  }

  try {
    const body = await readFile(filePath)
    res.setHeader('Content-Type', MIME[path.extname(filePath)] || 'application/octet-stream')
    res.end(body)
  } catch {
    res.statusCode = 404
    res.end('not found')
  }
})

server.listen(PORT, () => console.log(`static-serve-test em http://localhost:${PORT}`))
