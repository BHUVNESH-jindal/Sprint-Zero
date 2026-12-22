import { api, auth } from './industry.js'
import { labs } from './labs.js'
import { sprite } from './sprites.js'
import { arcade, startArcade } from './arcade.js'
import '@fontsource/jersey-10/latin-400.css'
import './home.css'

const logo =
  '<a class="brand" href="#home" aria-label="SprintZero home"><img src="/bolt.svg" alt="">Sprint<span>Zero</span></a>'

const topics = [
  ['Bug', 'Debugging', 'refund', '#fe85b6'],
  ['CodeXml', 'JavaScript', 'signup', '#fed675'],
  ['ShieldCheck', 'Testing', 'shipping', '#66f1c9'],
  ['Layers', 'API integration', 'retry', '#b69aff'],
  ['Search', 'Code review', 'review', '#8fcaff'],
  ['Boxes', 'Data handling', 'inventory', '#ffac76'],
  ['FolderKanban', 'Projects', 'dispatch', '#e695fa'],
]

function topicStrip(i) {
  const track = topics
    .map(
      ([icon, label, task, color]) =>
        `<span style="--topic:${color}">${i(icon, 23)}${label}</span>`,
    )
    .join('')
  return `<div class="subjects"><div>${track}</div><div aria-hidden="true">${track}</div></div>`
}

function demo(i) {
  return `<section class="playground landing-width reveal" id="playground">
    <div>
      <div class="kicker">01 / Interactive demo</div>
      <h2>Find the bug.<br><em>Ship the fix.</em></h2>
      <p>A shopper orders two $5 notebooks. Checkout charges just $5. Pick the line that fixes the total for every cart.</p>
      <form id="patch">
        <fieldset><legend>Choose a replacement for line 4</legend>
        ${[
          'total += item.price;',
          'total += item.price * item.quantity;',
          'total = item.price * item.quantity;',
        ]
          .map(
            (line, n) => `
          <label><input type="radio" name="patch" value="${line}" required><span>${'ABC'[n]}</span><code>${line}</code></label>`,
          )
          .join('')}
        </fieldset>
        <button class="launch" type="submit">${i('Play', 16)} Run tests</button>
      </form>
    </div>
    <div class="console-window">
      <div class="console-title"><span></span><span></span><span></span>checkout.js</div>
      <pre><code><b>function</b> checkout(cart) {
  <b>let</b> total = <strong>0</strong>;
  <b>for</b> (<b>const</b> item <b>of</b> cart) {
<mark id="edit-line">    total = item.price;</mark>
  }
  <b>return</b> total;
}</code></pre>
      <div id="output" aria-live="polite"><strong>× &nbsp; Incorrect total</strong><p>Expected $10.00 · Received $5.00</p></div>
    </div>
  </section>`
}

function celebratePatch(button) {
  const palette = ['#75fadb', '#b69aff', '#fc82bf', '#ffdb84']
  for (let n = 0; n < 24; n++) {
    const pixel = document.createElement('span')
    pixel.className = 'confetti-bit'
    pixel.style.background = palette[n % palette.length]
    button.append(pixel)
    const distance = (Math.random() - 0.5) * 245
    const height = 65 + Math.random() * 110
    const flight = pixel.animate(
      [
        { transform: 'translate(0,0)' },
        {
          transform: `translate(${distance * 0.7}px,-${height}px) rotate(180deg)`,
          offset: 0.5,
          easing: 'ease-in',
        },
        {
          transform: `translate(${distance}px,28px) rotate(300deg)`,
          opacity: 0,
        },
      ],
      { duration: 700 + Math.random() * 450, easing: 'ease-out' },
    )
    flight.onfinish = () => pixel.remove()
  }
}

function wireDemo(root, i, motion) {
  const form = root.querySelector('#patch')
  const output = root.querySelector('#output')
  const button = form.querySelector('button')
  const fieldset = form.querySelector('fieldset')
  form.onchange = () => {
    root.querySelector('#edit-line').textContent =
      '    ' + form.elements.patch.value
    output.className = ''
    output.textContent = 'Ready to test your change.'
  }
  form.onsubmit = async (e) => {
    e.preventDefault()
    const line = form.elements.patch.value
    const task = labs.find((t) => t.id === 'checkout')
    const code = task.starter.replace('total = item.price;', line)
    button.disabled = fieldset.disabled = true
    output.textContent = 'Running server checks…'
    try {
      const result = await api('preview', { task: task.id, code })
      if (result.error) throw Error(result.error)
      output.className = result.ok ? 'correct' : ''
      const feedback = !result.results[1]?.ok
        ? 'Check how many units the shopper ordered.'
        : 'Try a basket with two different products. Does the second price replace the first?'
      output.innerHTML =
        `<strong>${result.ok ? '✓' : '×'} &nbsp; ${result.passed}/${result.total} checks passed</strong>` +
        (result.ok
          ? `<p>Every item and quantity counts. <a href="#task/checkout">Try the full lab ${i('ArrowRight', 14)}</a></p>`
          : `<p>${feedback}</p>`)
      if (result.ok && !motion.paused() && button.isConnected)
        celebratePatch(button)
    } catch (err) {
      output.textContent = err.message
    } finally {
      button.disabled = fieldset.disabled = false
      if (
        output.isConnected &&
        output.getBoundingClientRect().bottom > innerHeight
      ) {
        output.scrollIntoView({
          block: 'nearest',
          behavior: motion.paused() ? 'instant' : 'smooth',
        })
      }
    }
  }
}

export function mountHome(root, user, i) {
  const company = user?.role === 'company'
  const dashboard = company ? '#briefs' : '#dashboard'
  const enter = `<a class="launch" href="${dashboard}">${company ? 'Open workspace' : 'Dashboard'} ${i('ArrowRight')}</a>`
  const controls = user
    ? enter
    : `<button id="login">Sign in</button><button class="launch" id="join">Get started ${i('ArrowRight', 17)}</button>`
  root.innerHTML = `<div class="landing">
    <header class="landing-top">
      <div class="landing-width">
        ${logo}
        <nav aria-label="Main" id="home-links">
          <a href="#home" aria-current="page">Home</a>
          ${company ? '<a href="#candidates">Candidates</a><a href="#shortlist">Shortlist</a>' : '<a href="#labs">Labs</a><a href="#projects">Projects</a>'}
          <button id="companies">For companies</button>
        </nav>
        <div class="top-actions">${controls}<button id="nav-toggle" aria-controls="home-links" aria-label="Toggle menu" aria-expanded="false"><span></span><span></span></button></div>
      </div>
    </header>
    <main>
      <section class="launchpad">
        ${arcade()}
        <div class="landing-width">
          <div class="pitch">
            <div class="kicker"><span class="beacon"></span>Hands-on coding labs</div>
            <h1>Real bugs.<br><em>Real skills.</em><span aria-hidden="true" class="caret"></span></h1>
            <p>Practice JavaScript on real-world challenges. Fix broken code, write tests and share your work with companies for feedback.</p>
            <div class="calls">
              ${company ? enter : `<a class="launch" href="#dashboard">Start practicing ${i('ArrowRight', 20)}</a>`}
              <button class="ghost" id="try-demo">${i('Play', 17)} Try live demo</button>
            </div>
          </div>
        </div>
        <button id="motion" aria-label="Pause animations" title="Pause animations"></button>
      </section>
      ${topicStrip(i)}
      ${demo(i)}
      <section class="paths landing-width reveal">
        <div class="kicker">02 / The lab collection</div>
        <h2>Pick your <em>challenge.</em></h2>
        <div class="path-grid">${[
          [
            'inventory',
            'refund',
            'Investigate an incident',
            'Read the logs and trace a refund through two files.',
          ],
          [
            'api',
            'retry',
            'Fix a flaky API',
            'Retry failed requests without getting stuck in a loop.',
          ],
          [
            'signup',
            'shipping',
            'Catch regressions',
            'Write tests to expose four faulty shipping calculators.',
          ],
        ]
          .map(
            ([icon, id, title, copy]) =>
              `<a href="${company ? '#briefs' : '#task/' + id}">${sprite(icon)}<h3>${title}</h3><p>${copy}</p><span>${company ? 'Open briefs' : labs.find((t) => t.id === id).minutes + ' min'} ${i('ArrowRight')}</span></a>`,
          )
          .join('')}</div>
        ${company ? '' : '<a href="#labs" class="all-labs">Explore all ' + labs.length + ' labs ' + i('ArrowRight', 17) + '</a>'}
      </section>
      <section class="hiring landing-width reveal" id="hiring">
        <div class="kicker">03 / For companies</div>
        <h2>See how they <em>think.</em></h2>
        <p>Publish a brief, review the code students share and compare revisions after feedback.</p>
        ${company ? enter : user ? `<a class="launch" href="#industry">Explore briefs ${i('ArrowRight')}</a>` : `<button class="launch" id="company-join">Create company account ${i('ArrowRight')}</button>`}
      </section>
    </main>
    <footer class="landing-width">${logo}<a href="${dashboard}">${company ? 'Company workspace' : 'Practice dashboard'} ${i('ArrowRight', 16)}</a></footer>
  </div>`
  const local = (selector) => root.querySelector(selector)
  const motion = startArcade(local('.landing'))
  const menu = local('#nav-toggle')
  function toggle(open) {
    menu.setAttribute('aria-expanded', String(open))
    local('#home-links').classList.toggle('expanded', open)
  }
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true')
  local('.landing-top').onkeydown = (e) => {
    if (e.key === 'Escape') {
      toggle(false)
      menu.focus()
    }
  }
  local('#home-links').onclick = () => toggle(false)
  local('.brand').onclick = () => window.scrollTo(0, 0)
  function visit(el) {
    el.scrollIntoView({
      behavior: motion.paused() ? 'instant' : 'smooth',
      block: el.offsetHeight > innerHeight ? 'start' : 'center',
    })
    el.tabIndex = -1
    el.focus({ preventScroll: true })
  }
  local('#try-demo').onclick = () => visit(local('#playground'))
  local('#companies').onclick = () => visit(local('#hiring'))
  if (!user) {
    local('#login').onclick = () => auth()
    local('#join').onclick = () => auth('student', true)
    local('#company-join').onclick = () => auth('company', true)
  }
  wireDemo(root, i, motion)
  for (const card of root.querySelectorAll('.path-grid a')) {
    card.onpointermove = (e) => {
      if (motion.paused() || e.pointerType !== 'mouse') return
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5
      card.style.transform = `perspective(850px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateY(-6px)`
    }
    card.onpointerleave = () => (card.style.transform = '')
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add('shown')
          observer.unobserve(entry.target)
        }
    },
    { threshold: 0.08 },
  )
  root.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
  return () => {
    motion.stop()
    observer.disconnect()
  }
}
