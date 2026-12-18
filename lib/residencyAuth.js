// RESIDENCY.exe — autenticação por PIN, só no servidor.
//
// Variáveis de ambiente (ver .env.example):
//   RESIDENCY_PIN            obrigatório — PIN de 4 a 12 dígitos. Sem ele, o
//                            terminal fica fechado (fail-closed).
//   SESSION_SECRET           recomendado — chave HMAC das sessões. Se faltar,
//                            é derivada do PIN (mudar o PIN fecha as sessões).
//   RESIDENCY_SESSION_HOURS  opcional — duração da sessão (omissão: 8 horas).
//
// O PIN nunca chega ao frontend: o repositório é público e o PIN só existe
// no servidor. A sessão é um cookie HttpOnly `<expiração>.<assinatura>`.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto'

export const COOKIE_NAME = 'rx_session'

function sessionSeconds() {
  const h = Number(process.env.RESIDENCY_SESSION_HOURS)
  return Math.round((Number.isFinite(h) && h > 0 ? h : 8) * 3600)
}

// Secure em produção (e em qualquer deploy Vercel, sempre HTTPS).
function secureFlag() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : ''
}

export function isConfigured() {
  return Boolean(process.env.RESIDENCY_PIN && String(process.env.RESIDENCY_PIN).trim().length >= 4)
}

function signingKey() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET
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
  const max = sessionSeconds()
  const exp = String(Math.floor(Date.now() / 1000) + max)
  return `${COOKIE_NAME}=${exp}.${sign(exp)}; Path=/api/residency; HttpOnly; SameSite=Lax; Max-Age=${max}${secureFlag()}`
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/api/residency; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag()}`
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

// ── Limitação de tentativas ───────────────────────────────────────────────
// Em memória, por IP: 5 falhas em 15 min bloqueiam esse IP durante 15 min.
// Numa plataforma serverless cada instância tem a sua memória, por isso é
// um travão de melhor esforço (somado ao atraso fixo em cada falha), não
// uma garantia global. Uma garantia global exigiria um armazenamento
// partilhado (ex.: Redis/KV), que o projeto não tem.
const MAX_FAILS = 5
const WINDOW_MS = 15 * 60 * 1000
const attempts = new Map()

export function clientIp(req) {
  const fwd = req.headers?.['x-forwarded-for']
  return (Array.isArray(fwd) ? fwd[0] : fwd || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown'
}

export function isLocked(ip) {
  const a = attempts.get(ip)
  if (!a) return false
  if (Date.now() - a.first > WINDOW_MS) { attempts.delete(ip); return false }
  return a.count >= MAX_FAILS
}

export function registerFailure(ip) {
  const now = Date.now()
  const a = attempts.get(ip)
  if (!a || now - a.first > WINDOW_MS) attempts.set(ip, { count: 1, first: now })
  else a.count += 1
}

export function clearFailures(ip) {
  attempts.delete(ip)
}

export function noStore(res) {
  res.setHeader('Cache-Control', 'no-store, private')
  res.setHeader('X-Robots-Tag', 'noindex, nofollow')
}
