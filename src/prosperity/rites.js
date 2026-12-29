import { FORCES, DAY_FORCE } from './data.js'

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m)

// Constrói a sequência de um ritual a partir do guião servido com a sessão.
// ctx: { stream } na Stream Activation, { obstacle } na Transmutation.
export function buildRite(type, content, ctx = {}, now = new Date()) {
  const r = content.rites[type]
  const day = FORCES.find((f) => f.id === DAY_FORCE[now.getDay()])
  const vars = {
    stream: ctx.stream?.name,
    obstacle: ctx.obstacle,
    force: day.name,
    quality: day.quality,
    question: content.questions[day.id],
  }
  const steps = type === 'transmutation'
    ? [
      r.opening,
      ...FORCES.map((f, i) => ({ label: `${f.name} · ${f.quality}`, seconds: r.forceSeconds, force: i, text: content.questions[f.id] })),
      r.closing,
    ]
    : r.steps
  return {
    type,
    name: r.name,
    focus: r.focus,
    tone: r.tone,
    streamId: ctx.stream?.id || null,
    subject: ctx.stream?.name || ctx.obstacle || (type === 'daily' ? day.name : ''),
    steps: steps.map((s) => ({ ...s, text: fill(s.text, vars) })),
  }
}

export const riteMinutes = (rite) => Math.max(1, Math.round(rite.steps.reduce((n, s) => n + s.seconds, 0) / 60))
