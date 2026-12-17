// Ambiente sonoro alquímico/tecnológico com Web Audio API (sem ficheiros).
// Drone contemplativo (fundamental, quinta, oitava, sub-oitava) com
// respiração lenta + "pings" tecnológicos esparsos. Só arranca a partir de
// um clique do utilizador (nunca autoplay).
// As frequências são elementos contemplativos — sem efeito comprovado.

export function createAudio() {
  let ctx = null
  let master, bus, pingTimer
  let volume = 0.6
  let silent = false
  const nodes = []

  const now = () => ctx.currentTime
  const level = () => volume * 0.45

  function ping(tone) {
    if (!ctx || silent || ctx.state !== 'running') return
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = tone * (Math.random() < 0.5 ? 6 : 8)
    g.gain.setValueAtTime(0, now())
    g.gain.linearRampToValueAtTime(0.05, now() + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now() + 2.8)
    o.connect(g).connect(master)
    o.start()
    o.stop(now() + 3)
  }

  return {
    start(tone, fadeSeconds = 8) {
      if (ctx) return
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1100
      lp.Q.value = 0.4
      lp.connect(master)

      bus = ctx.createGain()
      bus.gain.value = 0.85
      bus.connect(lp)

      for (const [mult, gain, detune] of [[0.5, 0.22, 0], [1, 0.32, 0], [1, 0.18, 6], [1.5, 0.12, -3], [2, 0.06, 4]]) {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.type = mult === 1.5 ? 'triangle' : 'sine'
        o.frequency.value = tone * mult
        o.detune.value = detune
        g.gain.value = gain
        o.connect(g).connect(bus)
        o.start()
        nodes.push(o)
      }
      // respiração lenta do drone
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.06
      lfoGain.gain.value = 0.18
      lfo.connect(lfoGain).connect(bus.gain)
      lfo.start()
      nodes.push(lfo)

      master.gain.linearRampToValueAtTime(level(), now() + fadeSeconds)
      const schedule = () => { pingTimer = setTimeout(() => { ping(tone); schedule() }, 6000 + Math.random() * 7000) }
      schedule()
    },
    setVolume(v) {
      volume = v
      if (ctx && !silent) master.gain.setTargetAtTime(level(), now(), 0.2)
    },
    // momentos de silêncio: o drone recolhe-se suavemente
    setSilence(on) {
      silent = on
      if (!ctx) return
      master.gain.cancelScheduledValues(now())
      master.gain.setTargetAtTime(on ? 0 : level(), now(), 1.2)
    },
    pause() { ctx?.suspend() },
    resume() { ctx?.resume() },
    stop(fadeSeconds = 6) {
      if (!ctx) return
      clearTimeout(pingTimer)
      const c = ctx
      master.gain.cancelScheduledValues(now())
      master.gain.setTargetAtTime(0, now(), fadeSeconds / 4)
      setTimeout(() => { nodes.forEach((n) => { try { n.stop() } catch { /* já parado */ } }); c.close() }, fadeSeconds * 1000)
      ctx = null
    },
  }
}
