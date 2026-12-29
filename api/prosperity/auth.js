import {
  checkPin, createSessionCookie, isConfigured, noStore,
  clientIp, isLocked, registerFailure, clearFailures,
} from '../../lib/prosperityAuth.js'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Mensagens deliberadamente genéricas: nenhuma resposta indica se o PIN
// existe, se o formato está errado ou se o servidor não está configurado.
export default async function handler(req, res) {
  noStore(res)
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const ip = clientIp(req)
  if (isLocked(ip)) {
    await sleep(800)
    res.status(429).json({ error: 'ACCESS DENIED' })
    return
  }

  const pin = req.body?.pin
  const ok = isConfigured() && typeof pin === 'string' && /^\d{4,12}$/.test(pin.trim()) && checkPin(pin)

  if (!ok) {
    registerFailure(ip)
    await sleep(1200)
    res.status(401).json({ error: 'ACCESS DENIED' })
    return
  }

  clearFailures(ip)
  res.setHeader('Set-Cookie', createSessionCookie())
  res.status(200).json({ ok: true })
}
