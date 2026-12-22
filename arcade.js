// These coordinates match the CRT, keyboard and portal in the 1920×820 artwork.
export function arcade() {
  return `<div class="arcade">
    <img fetchpriority="high" alt="" src="/arcade.webp" width="1920" height="820">
    <canvas aria-hidden="true"></canvas>
    <svg viewBox="0 0 1920 820" aria-hidden="true">
      <defs>
        <pattern id="phosphor" width="4" height="5" patternUnits="userSpaceOnUse">
          <path stroke="#0b0733" stroke-opacity=".26" stroke-width="1.5" d="M0 0H4"/>
        </pattern>
        <path id="heart" d="M0 9h9V0h19v9h9V0h19v9h9v19h-9v9h-9v9H37v9h-9v-9H18v-9H9v-9H0z"/>
      </defs>
      <ellipse class="energy" cx="1307" cy="753" rx="216" ry="24" stroke="#f9b8ff" stroke-width="3" fill="none"/>
      <g transform="matrix(1 -.08 -.16 1 1336 216)">
        <g class="phosphor">
          <g class="expression">
            <g class="eyes">
              <path d="M-78-44h29v55h-29zM49-44h29v55H49z"/>
            </g>
            <g class="lovely"><use href="#heart" x="-96" y="-49"/><use href="#heart" x="31" y="-49"/></g>
            <path class="smile" d="M-46 22h15v13h62V22h15v15H34v13h-68V37h-12z"/>
            <path fill="#ff89c4" d="M-103 17h28v10h-28zM75 17h28v10H75z"/>
          </g>
        </g>
        <path d="M-122-78H122V82H-122Z" fill="url(#phosphor)"/>
      </g>
      <g class="keylights" transform="matrix(1 .048 -.83 .95 1140 526)">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<rect x="${((n * 5) % 11) * 30}" y="${(n % 3) * 22}" width="24" height="13" style="animation-delay:-${n * 0.24}s" />`).join('')}
      </g>
      <circle class="lamp" cx="1404" cy="392" r="7"/>
    </svg>
    <button class="screen-hit" aria-label="Play with the computer" title="Tap to power up"></button>
  </div>`
}

export function startArcade(root) {
  const query = (s) => root.querySelector(s)
  const stage = query('.arcade')
  const canvas = query('canvas')
  const ctx = canvas.getContext('2d')
  const character = query('.expression')
  const hit = query('.screen-hit')
  const toggle = query('#motion')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = media.matches
  try {
    paused = paused || localStorage.getItem('sz-motion') === 'off'
  } catch {}
  let frame,
    visible = false,
    last = 0,
    time = 0,
    release,
    changed = false
  let watchX = 0,
    watchY = 0,
    lastSpark = 0
  const particles = []
  const colors = ['#cdb5ff', '#9afcf0', '#fff298', '#ff81c2', '#9a62ff']
  const stars = Array.from({ length: 74 }, () => ({
    x: Math.random() * 1920,
    y: Math.random() * 680,
    size: Math.random() < 0.82 ? 2 : 4,
    phase: Math.random() * 8,
  }))
  function resize() {
    const width = Math.min(
      2400,
      Math.round(stage.clientWidth * devicePixelRatio),
    )
    canvas.width = width
    canvas.height = Math.round((width * 820) / 1920)
    ctx.setTransform(width / 1920, 0, 0, width / 1920, 0, 0)
    draw(0)
  }
  function shoot(x, y, vx, vy, color, size, life, gravity) {
    particles.push({ x, y, vx, vy, color, size, life, max: life, gravity })
  }
  function draw(dt) {
    ctx.clearRect(0, 0, 1920, 820)
    ctx.fillStyle = '#bcafff'
    for (const star of stars) {
      ctx.globalAlpha = 0.42 + 0.38 * Math.sin(time * 1.7 + star.phase)
      ctx.fillRect(star.x, star.y, star.size, star.size)
    }
    // Occasional luminous streaks behind the lettering.
    for (const [x, y, delay] of [
      [1050, 24, 0],
      [860, 110, 4],
      [1810, 70, 2.5],
    ]) {
      const age = (time + delay) % 7
      if (age > 1.4) continue
      for (let i = 0; i < 24; i++) {
        ctx.globalAlpha = (1 - i / 24) * Math.sin((age / 1.4) * Math.PI)
        ctx.fillRect(
          x - age * 350 + i * 6,
          y + age * 144 - i * 2.5,
          7,
          i === 0 ? 5 : 2,
        )
      }
    }
    if (dt && Math.random() < 0.42)
      shoot(
        1290 + (Math.random() - 0.5) * 420,
        746,
        0,
        -60 - Math.random() * 110,
        colors[Math.floor(Math.random() * 5)],
        4,
        1.2,
        0,
      )
    for (let n = particles.length - 1; n >= 0; n--) {
      const p = particles[n]
      p.life -= dt
      if (p.life <= 0) {
        particles.splice(n, 1)
        continue
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += p.gravity * dt
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.8)
      ctx.fillStyle = p.color
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size)
    }
    ctx.globalAlpha = 1
  }
  function tick(now) {
    frame = requestAnimationFrame(tick)
    if (now - last < 1000 / 32) return
    const dt = Math.min((now - last) / 1000, 0.06)
    last = now
    time += dt
    draw(dt)
  }
  function update() {
    cancelAnimationFrame(frame)
    root.classList.toggle('still', paused)
    if (!paused && visible && !document.hidden)
      frame = requestAnimationFrame(tick)
    else {
      particles.length = 0
      draw(0)
      character.style.transform = ''
    }
    const label = paused ? 'Play animations' : 'Pause animations'
    toggle.title = label
    toggle.setAttribute('aria-label', label)
    toggle.innerHTML = paused
      ? '<span class="play-icon"></span>'
      : '<span class="pause-icon"></span>'
  }
  function look(event) {
    if (paused || event.pointerType === 'touch') return
    const rect = stage.getBoundingClientRect()
    if (time - lastSpark > 0.045 && particles.length < 70) {
      const x = ((event.clientX - rect.left) * 1920) / rect.width
      const y = ((event.clientY - rect.top) * 820) / rect.height
      if (x > 910 && y > 0)
        shoot(
          x,
          y,
          Math.random() * 70 - 35,
          -50,
          colors[Math.floor(Math.random() * 5)],
          5,
          0.52,
          180,
        )
      lastSpark = time
    }
    watchX = Math.max(
      -1,
      Math.min(1, ((event.clientX - rect.left) / rect.width - 0.696) * 3),
    )
    watchY = Math.max(
      -1,
      Math.min(1, ((event.clientY - rect.top) / rect.height - 0.26) * 2),
    )
    character.style.transform =
      'translate(' + watchX * 14 + 'px,' + watchY * 12 + 'px)'
  }
  function celebrate() {
    clearTimeout(release)
    changed = !changed
    stage.classList.toggle('happy', changed)
    if (paused) return
    stage.classList.add('boost')
    particles.length = 0
    for (let i = 0; i < 88; i++) {
      const angle = Math.random() * Math.PI * 2
      const speed = Math.random() * 520 + 150
      shoot(
        1340,
        230,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - 140,
        colors[i % 5],
        4 + Math.floor(Math.random() * 7),
        0.65 + Math.random() * 0.9,
        460,
      )
    }
    release = setTimeout(() => {
      stage.classList.remove('boost', 'happy')
      changed = false
    }, 1850)
  }
  hit.onclick = celebrate
  query('.launchpad').onpointermove = look
  query('.launchpad').onpointerleave = () => {
    character.style.transform = ''
  }
  toggle.onclick = () => {
    paused = !paused
    try {
      localStorage.setItem('sz-motion', paused ? 'off' : 'on')
    } catch {}
    update()
  }
  function preference() {
    paused = media.matches
    update()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(stage)
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  observer.observe(stage)
  document.addEventListener('visibilitychange', update)
  media.addEventListener('change', preference)
  update()
  return {
    paused: () => paused,
    stop() {
      cancelAnimationFrame(frame)
      clearTimeout(release)
      resizeObserver.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      media.removeEventListener('change', preference)
    },
  }
}
