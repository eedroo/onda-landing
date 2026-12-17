import { checkPin, createSessionCookie, isConfigured, noStore } from '../../lib/residencyAuth.js'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default async function handler(req, res) {
  noStore(res)
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }
  if (!isConfigured()) {
    res.status(503).json({ error: 'TERMINAL NOT CONFIGURED' })
    return
  }

  const pin = req.body?.pin
  if (typeof pin !== 'string' || !/^\d{4,12}$/.test(pin.trim())) {
    await sleep(700)
    res.status(400).json({ error: 'INVALID PIN FORMAT' })
    return
  }

  if (!checkPin(pin)) {
    // atraso fixo: torna tentativas em série lentas (sem estado entre pedidos)
    await sleep(1200)
    res.status(401).json({ error: 'ACCESS DENIED' })
    return
  }

  res.setHeader('Set-Cookie', createSessionCookie())
  res.status(200).json({ ok: true })
}
