// RESIDENCY.exe — autenticação por PIN, só no servidor.
//
// O PIN NUNCA está no código (o repositório é público): vem da variável de
// ambiente RESIDENCY_PIN, definida no painel da Vercel. Sem ela, o terminal
// fica fechado (fail-closed) — a página pública continua a funcionar.
//
// Sessão: cookie HttpOnly assinado com HMAC-SHA256 (`<expiração>.<assinatura>`),
// limitado a /api/residency. A chave é RESIDENCY_SECRET, se existir; senão é
// derivada do próprio PIN — mudar o PIN invalida todas as sessões abertas.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto'

export const COOKIE_NAME = 'rx_session'
const SESSION_SECONDS = 8 * 60 * 60

export function isConfigured() {
  return Boolean(process.env.RESIDENCY_PIN && String(process.env.RESIDENCY_PIN).trim().length >= 4)
}

function signingKey() {
  if (process.env.RESIDENCY_SECRET) return process.env.RESIDENCY_SECRET
  return createHash('sha256').update('residency.exe:' + String(process.env.RESIDENCY_PIN).trim()).digest('hex')
}

function sign(value) {
  return createHmac('sha256', signingKey()).update(value).digest('base64url')
}

function safeEqual(a, b) {
  const ha = createHash('sha256').update(String(a)).digest()
  const hb = createHash('sha256').update(String(b)).digest()
  return timingSafeEqual(ha, hb)
}

export function checkPin(pin) {
  if (!isConfigured() || typeof pin !== 'string') return false
  return safeEqual(pin.trim(), String(process.env.RESIDENCY_PIN).trim())
}

export function createSessionCookie() {
  const exp = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS)
  const token = `${exp}.${sign(exp)}`
  return `${COOKIE_NAME}=${token}; Path=/api/residency; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/api/residency; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
}

function readCookie(req, name) {
  const header = req.headers?.cookie || ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return v.join('=')
  }
  return null
}

export function hasValidSession(req) {
  if (!isConfigured()) return false
  const token = readCookie(req, COOKIE_NAME)
  if (!token) return false
  const [exp, sig] = token.split('.')
  if (!exp || !sig || !/^\d+$/.test(exp)) return false
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false
  return safeEqual(sig, sign(exp))
}

export function noStore(res) {
  res.setHeader('Cache-Control', 'no-store, private')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
}
