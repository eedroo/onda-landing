// PROSPERITY.exe — autenticação por PIN, só no servidor.
//
// Mesmo modelo do RESIDENCY.exe, mas com PIN, cookie e assinatura próprios:
//   PROSPERITY_PIN            obrigatório — 4 a 12 dígitos (fail-closed).
//   SESSION_SECRET            recomendado — partilhado com o RESIDENCY; o
//                             prefixo SCOPE impede que a sessão de um terminal
//                             seja aceite no outro.
//   PROSPERITY_SESSION_HOURS  opcional — duração da sessão (omissão: 8 horas).
import { createHmac, createHash, timingSafeEqual } from 'node:crypto'

// limitação de tentativas e cabeçalhos: iguais aos do RESIDENCY
export { clientIp, isLocked, registerFailure, clearFailures, noStore } from './residencyAuth.js'

export const COOKIE_NAME = 'px_session'
const SCOPE = 'prosperity.exe:'
const COOKIE_PATH = '/api/prosperity'

const configuredPin = () => String(process.env.PROSPERITY_PIN || '').trim()

function sessionSeconds() {
  const h = Number(process.env.PROSPERITY_SESSION_HOURS)
  return Math.round((Number.isFinite(h) && h > 0 ? h : 8) * 3600)
}

function secureFlag() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL ? '; Secure' : ''
}

export function isConfigured() {
  return /^\d{4,12}$/.test(configuredPin())
}

function sign(value) {
  const key = process.env.SESSION_SECRET
    || createHash('sha256').update(SCOPE + configuredPin()).digest('hex')
  return createHmac('sha256', key).update(SCOPE + value).digest('base64url')
}

function safeEqual(a, b) {
  const ha = createHash('sha256').update(String(a)).digest()
  const hb = createHash('sha256').update(String(b)).digest()
  return timingSafeEqual(ha, hb)
}

export function checkPin(pin) {
  if (!isConfigured() || typeof pin !== 'string') return false
  return safeEqual(pin.trim(), configuredPin())
}

export function createSessionCookie() {
  const max = sessionSeconds()
  const exp = String(Math.floor(Date.now() / 1000) + max)
  return `${COOKIE_NAME}=${exp}.${sign(exp)}; Path=${COOKIE_PATH}; HttpOnly; SameSite=Lax; Max-Age=${max}${secureFlag()}`
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=${COOKIE_PATH}; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag()}`
}

export function hasValidSession(req) {
  if (!isConfigured()) return false
  const part = (req.headers?.cookie || '').split(';').map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`))
  if (!part) return false
  const [exp, sig] = part.slice(COOKIE_NAME.length + 1).split('.')
  if (!exp || !sig || !/^\d+$/.test(exp)) return false
  if (Number(exp) < Math.floor(Date.now() / 1000)) return false
  return safeEqual(sig, sign(exp))
}
