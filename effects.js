export function motionControl(root, onChange) {
  const button = root.querySelector('#motion')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let disabled = false
  try {
    disabled = localStorage.getItem('sz-motion') === 'off'
  } catch {}
  function update() {
    const paused = media.matches || disabled
    root.classList.toggle('still', paused)
    button.hidden = media.matches
    button.title = paused ? 'Play animations' : 'Pause animations'
    button.setAttribute('aria-label', button.title)
    button.innerHTML = paused
      ? '<span class="play-icon"></span>'
      : '<span class="pause-icon"></span>'
    onChange?.(paused)
  }
  button.onclick = () => {
    disabled = !disabled
    try {
      localStorage.setItem('sz-motion', disabled ? 'off' : 'on')
    } catch {}
    update()
  }
  media.addEventListener('change', update)
  update()
  return () => {
    media.removeEventListener('change', update)
    root.classList.remove('still')
  }
}

export function sky() {
  return (
    '<button class="palette" aria-label="Change skyline colors" title="Change skyline colors"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 1h2v4h2v2h4v2h-4v2H9v4H7v-4H5V9H1V7h4V5h2zM15 12h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg></button><div class="sky" aria-hidden="true"><i></i><i></i><i></i>' +
    Array.from(
      { length: 20 },
      (_, n) =>
        `<b style="left:${42 + ((n * 37) % 57)}%;top:${(n * 23) % 94}%;animation-delay:-${n * 0.63}s"></b>`,
    ).join('') +
    '</div>'
  )
}

function spark(root, x, y, dx, dy, n) {
  const particle = document.createElement('span')
  particle.className = 'spark'
  particle.style.left = x + 'px'
  particle.style.top = y + 'px'
  particle.style.background = ['#79ffdb', '#ff86bd', '#fff390', '#c19dff'][
    n % 4
  ]
  root.append(particle)
  const animation = particle.animate(
    [
      { transform: 'translate(0,0)' },
      { transform: `translate(${dx}px,${dy}px) rotate(135deg)`, offset: 0.65 },
      {
        transform: `translate(${dx * 1.3}px,${dy + 45}px) scale(0)`,
        opacity: 0,
      },
    ],
    { duration: 550 + Math.random() * 460, easing: 'ease-out' },
  )
  animation.onfinish = () => particle.remove()
}

export function burst(target) {
  const root = target?.closest('.console-ui')
  if (!root || root.classList.contains('still')) return
  const rect = target.getBoundingClientRect()
  for (let n = 0; n < 42; n++) {
    const angle = n * 2.4
    const distance = 45 + Math.random() * 120
    spark(
      root,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      Math.cos(angle) * distance,
      Math.sin(angle) * distance - 65,
      n,
    )
  }
}

export function mountEffects(root) {
  root.classList.add('console-ui')
  const disconnect = motionControl(root, (paused) => {
    if (paused) root.querySelectorAll('.spark').forEach((p) => p.remove())
  })
  let last = 0
  root.onclick = (e) => {
    const button = e.target.closest('.palette')
    if (!button) return
    const vista = button.closest('.vista')
    vista.dataset.sky = String((Number(vista.dataset.sky || 0) % 3) + 1)
    burst(button)
  }
  root.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || root.classList.contains('still')) return
    const panel = e.target.closest(
      '.card,.metrics a,.vista,.ticket,.simulations a',
    )
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    const x = e.clientX - rect.left,
      y = e.clientY - rect.top
    panel.style.setProperty('--x', x + 'px')
    panel.style.setProperty('--y', y + 'px')
    if (panel.matches('.card,.metrics a')) {
      panel.style.setProperty('--rx', (0.5 - y / rect.height) * 9 + 'deg')
      panel.style.setProperty('--ry', (x / rect.width - 0.5) * 9 + 'deg')
    }
    if (panel.classList.contains('vista') && e.timeStamp - last > 55) {
      spark(
        root,
        e.clientX,
        e.clientY,
        Math.random() * 32 - 16,
        -35,
        Math.floor(e.timeStamp / 55),
      )
      last = e.timeStamp
    }
  }
  return () => {
    root.onpointermove = null
    root.onclick = null
    root.classList.remove('console-ui')
    disconnect()
  }
}
