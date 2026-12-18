// Registo das sessões — guardado no dispositivo (localStorage).
// O projeto não tem base de dados; ver docs/RESIDENCY.md.
const KEY = 'rx.ritual.v1'

export function loadLog() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v?.log) ? v.log : []
  } catch {
    return []
  }
}

export function saveSession(entry) {
  const log = [...loadLog(), entry]
  localStorage.setItem(KEY, JSON.stringify({ log }))
  return log
}

// Semana atual = a seguinte à última concluída (máx. 7).
export function currentWeek(log) {
  const done = new Set(log.map((e) => e.week))
  for (let w = 1; w <= 7; w++) if (!done.has(w)) return w
  return 7
}

export function lastFor(log, week) {
  return [...log].reverse().find((e) => e.week === week) || null
}

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return iso
  }
}
