export function winterSky(canvas, state, reduced) {
  const ctx = canvas.getContext('2d')
  const random = Math.random
  const snow = Array.from({ length: 220 }, () => ({
    x: random(),
    y: random(),
    speed: 8 + random() * 15,
    phase: random() * 6,
  }))
  const sparks = []
  let w, h, portrait, scale
  function resize() {
    scale = innerWidth > 1000 ? 3 : 2
    w = canvas.width = Math.ceil(innerWidth / scale)
    h = canvas.height = Math.ceil(innerHeight / scale)
    portrait = w <= h
  }
  window.addEventListener('resize', resize)
  resize()

  function dot(x, y, c, size = 1, opacity = 1) {
    ctx.globalAlpha = opacity
    ctx.fillStyle = c
    ctx.fillRect(Math.floor(x), Math.floor(y), size, size)
  }
  function sparkle(x, y, c, a) {
    dot(x, y, c, 1, a)
    for (const n of [-1, 1]) {
      dot(x + n, y, c, 1, a * 0.64)
      dot(x, y + n, c, 1, a * 0.64)
      dot(x, y + 2 * n, c, 1, a * 0.21)
    }
  }
  function burst(x, y) {
    const c = ['#ffdc6b', '#ff698e', '#63fff2', '#f492ff'][Math.floor(random() * 4)]
    for (let i = 0; i < 38; i++) {
      const a = (i / 19) * Math.PI
      const speed = (i % 2 ? 34 : 52) + random() * 8
      sparks.push({ x, y, c, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, t: 0 })
    }
  }
  function fireworks() {
    if (reduced) return
    burst(w * 0.24, h * 0.28)
    setTimeout(() => burst(w * 0.7, h * 0.23), 340)
    setTimeout(() => burst(w * 0.54, h * 0.18), 720)
  }
  let last = 0
  function paint(now) {
    requestAnimationFrame(paint)
    if (now - last < 40) return
    const dt = Math.min(0.09, (now - last) / 1000)
    last = now
    const t = reduced ? 0 : now / 1000
    ctx.clearRect(0, 0, w, h)
    // Sparkles blink in phase along the tree and in the distant sky.
    const stars = portrait
      ? [
          [0.09, 0.405],
          [0.075, 0.46],
          [0.14, 0.52],
          [0.04, 0.55],
          [0.815, 0.528],
        ]
      : [
          [0.162, 0.272],
          [0.137, 0.417],
          [0.196, 0.454],
          [0.12, 0.51],
          [0.17, 0.54],
          [0.803, 0.535],
        ]
    stars.forEach(([x, y], i) => sparkle(x * w, y * h, '#ffec92', 0.48 + 0.45 * Math.sin(t * 3 + i * 8)))
    for (let i = 1; i <= 16; i++)
      sparkle(
        w * ((i * 0.618) % 1),
        h * (0.025 + ((i * 0.113) % 0.31)),
        '#ecfcff',
        Math.max(0, Math.sin(t * 1.6 + i * 7.7)) ** 8 * 0.8,
      )
    if (!reduced) {
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.21 + i / 8) % 1
        const x = (portrait ? 0.945 : 0.85) * w + f * 10 + Math.sin(f * 9 - t) * 2
        const y = (portrait ? 0.46 : 0.361) * h - 29 * f
        dot(x, y, '#b5beff', 2 + Math.floor(f * 5), 0.23 * (1 - f))
        dot(x - 1, y + 1, '#c7daff', 2 + Math.floor(f * 3), 0.19 * (1 - f))
      }
      const k = (t + 3) % 14
      if (k < 1) {
        for (let i = 0; i < 22; i++)
          dot(
            0.74 * w - k * 65 + i,
            0.16 * h + 30 * k - i * 0.45,
            '#f8fcff',
            1,
            (1 - i / 22) * Math.sin(k * Math.PI),
          )
      }
    }
    if (state.snow)
      for (let i = 0; i < Math.min(snow.length, innerWidth / 7 + 26); i++) {
        const f = snow[i]
        if (!reduced) f.y = (f.y + (dt * f.speed) / h) % 1
        const x = w * f.x + Math.sin(f.phase + t * 0.85) * 6
        const y = f.y * h
        dot(x, y, '#fff', f.speed > 20 ? 2 : 1, f.speed / 36)
        if (i % 11 === 0) sparkle(x, y, '#fff', 0.65)
      }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.t += dt
      p.x += dt * p.vx
      p.y += dt * p.vy
      p.vx *= 0.93
      p.vy = p.vy * 0.93 + dt * 21
      const a = Math.max(0, 1 - p.t)
      dot(p.x, p.y, p.c, 2, a)
      dot(p.x - p.vx * 0.12, p.y - p.vy * 0.12, p.c, 1, a * 0.75)
      if (i % 4 === 0) sparkle(p.x, p.y, 'white', a)
      if (a <= 0) sparks.splice(i, 1)
    }
  }
  requestAnimationFrame(paint)
  return fireworks
}
