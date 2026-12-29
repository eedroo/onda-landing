import { hasValidSession, clearSessionCookie, isConfigured, noStore } from '../../lib/prosperityAuth.js'
import { privateContent } from '../../lib/prosperityContent.js'

// GET    -> conteúdo privado do terminal, só com sessão válida
// DELETE -> encerra a sessão (apaga o cookie)
export default function handler(req, res) {
  noStore(res)
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearSessionCookie())
    res.status(200).json({ ok: true })
    return
  }
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  if (!isConfigured() || !hasValidSession(req)) {
    res.status(401).json({ error: 'SESSION REQUIRED' })
    return
  }
  res.status(200).json(privateContent)
}
