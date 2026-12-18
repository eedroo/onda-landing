import { useEffect, useRef } from 'react'

// Partículas luminosas douradas em canvas (sem dependências).
export default function Particles({ density = 0.00009 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w, h, dpr, parts, raf

    function init() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.max(30, Math.floor(w * h * density))
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.3,
        vy: -(Math.random() * 0.25 + 0.05),
        vx: (Math.random() - 0.5) * 0.12,
        p: Math.random() * Math.PI * 2,
      }))
    }

    function frame(t) {
      ctx.clearRect(0, 0, w, h)
      for (const q of parts) {
        if (!reduce) {
          q.x += q.vx + Math.sin(t / 3000 + q.p) * 0.08
          q.y += q.vy
          if (q.y < -5) { q.y = h + 5; q.x = Math.random() * w }
        }
        const a = 0.35 + 0.45 * Math.sin(t / 900 + q.p)
        ctx.beginPath()
        ctx.fillStyle = `rgba(243, 205, 120, ${Math.max(0.05, a)})`
        ctx.shadowColor = 'rgba(255, 210, 120, 0.9)'
        ctx.shadowBlur = 6
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }

    init()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', init)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', init) }
  }, [density])

  return <canvas ref={ref} className="rx-particles" aria-hidden="true" />
}
