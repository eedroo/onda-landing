import { useEffect, useRef } from 'react'

// Partículas douradas e esmeralda. Decorativas: não indicam resultados.
// Com prefers-reduced-motion desenha-se um único fotograma, parado.
export default function Particles({ density = 0.00007 }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let w, h, parts, raf

    function init() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = Math.min(140, Math.max(30, Math.floor(w * h * density)))
      parts = Array.from({ length: n }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.4,
        vy: -(Math.random() * 0.18 + 0.04),
        p: Math.random() * Math.PI * 2,
        rgb: i % 3 === 0 ? '88, 220, 150' : '243, 205, 120',
      }))
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h)
      for (const q of parts) {
        const a = Math.max(0.05, 0.3 + 0.35 * Math.sin(t / 1400 + q.p))
        // halo barato em vez de shadowBlur
        ctx.fillStyle = `rgba(${q.rgb}, ${a * 0.18})`
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r * 3.4, 0, 7); ctx.fill()
        ctx.fillStyle = `rgba(${q.rgb}, ${a})`
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill()
      }
    }

    function frame(t) {
      for (const q of parts) {
        q.x += Math.sin(t / 3600 + q.p) * 0.1
        q.y += q.vy
        if (q.y < -5) { q.y = h + 5; q.x = Math.random() * w }
      }
      draw(t)
      raf = requestAnimationFrame(frame)
    }

    function start() {
      cancelAnimationFrame(raf)
      init()
      if (motion.matches) draw(0)
      else raf = requestAnimationFrame(frame)
    }

    start()
    window.addEventListener('resize', start)
    motion.addEventListener('change', start)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', start)
      motion.removeEventListener('change', start)
    }
  }, [density])

  return <canvas ref={ref} className="rx-particles" aria-hidden="true" />
}
