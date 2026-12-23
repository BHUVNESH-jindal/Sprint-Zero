import '@fontsource-variable/inter/index.css'
import './style.css'
import {
  createElement,
  LayoutDashboard,
  FlaskConical,
  FolderKanban,
  ChartNoAxesColumn,
  Flame,
  ChevronDown,
  ArrowRight,
  Clock3,
  Signal,
  Box,
  Bug,
  ShieldCheck,
  Boxes,
  Unplug,
  Users,
  Search,
  Layers,
  Sparkles,
  Check,
  ArrowLeft,
  Play,
  RotateCcw,
  Lightbulb,
  CodeXml,
  Target,
  Zap,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Minimize2,
  X,
} from 'lucide'
import { labs, project, tasks, lessons, simulations } from './labs'
import { api, auth, board, learning, esc, recover, backup } from './industry'
import './industry.css'
import './night.css'
import { sprite } from './sprites.js'
import { mountHome } from './home.js'
import { mountEffects, burst, sky } from './effects.js'
import './effects.css'
const icons = {
  LayoutDashboard,
  FlaskConical,
  FolderKanban,
  ChartNoAxesColumn,
  Flame,
  ChevronDown,
  ArrowRight,
  Clock3,
  Signal,
  Box,
  Bug,
  ShieldCheck,
  Boxes,
  Unplug,
  Users,
  Search,
  Layers,
  Sparkles,
  Check,
  ArrowLeft,
  Play,
  RotateCcw,
  Lightbulb,
  CodeXml,
  Target,
  Zap,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Minimize2,
  X,
}
const i = (name, size = 18) =>
  createElement(icons[name], {
    width: size,
    height: size,
    'stroke-width': 1.9,
    'aria-hidden': true,
  }).outerHTML
const $ = (s) => document.querySelector(s)
const dialog = $('dialog')
const key = 'sprintzero-v1'
let state = { name: 'Developer', goal: 3, drafts: {}, done: {}, runs: {} }
const user = await api('me').catch(() => null)
const company = user?.role === 'company'
if (user) Object.assign(state, user.learning, { name: user.name })
else
  try {
    Object.assign(state, JSON.parse(localStorage.getItem(key)))
  } catch {}
let pending = Promise.resolve(),
  timer
function sync() {
  clearTimeout(timer)
  timer = null
  const { name, goal, drafts } = state
  pending = pending
    .then(() => api('save', { uid: user.id, learning: { name, goal, drafts } }))
    .then(() => {
      $('#warning').textContent = ''
      if ($('#status')?.textContent === 'Saving draft…')
        $('#status').textContent = 'Draft saved'
    })
    .catch((err) => {
      $('#warning').textContent = 'Not saved. ' + err.message
    })
  return pending
}
function saveDraft() {
  if (!user) return save()
  clearTimeout(timer)
  timer = setTimeout(sync, 350)
}
window.addEventListener('pagehide', () => {
  if (user && !company && timer) sync()
})
function save() {
  if (user) return sync()
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    $('#warning').textContent =
      'Storage unavailable. Changes will last only for this session.'
  }
}
const completed = (t) => !!state.done[t.id]
const started = (t) => Object.hasOwn(state.drafts, t.id)
const dateKey = (d) => new Date(d).toDateString()
function streak() {
  const days = new Set(Object.values(state.done).map(dateKey))
  const day = new Date()
  if (!days.has(dateKey(day))) day.setDate(day.getDate() - 1)
  let n = 0
  while (days.has(dateKey(day))) {
    n++
    day.setDate(day.getDate() - 1)
  }
  return n
}
function weekly() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  return labs.filter((t) => state.done[t.id] >= start.getTime()).length
}
const nav = company
  ? { briefs: 'FolderKanban', candidates: 'Users', shortlist: 'Check' }
  : {
      dashboard: 'LayoutDashboard',
      labs: 'FlaskConical',
      projects: 'FolderKanban',
      industry: 'Layers',
      progress: 'ChartNoAxesColumn',
    }
function header(active) {
  return `<header><div class="wrap bar">
    <a href="#home" class="brand"><img src="/bolt.svg" alt="">Sprint<span>Zero</span></a>
    <nav>${Object.entries(nav)
      .map(
        ([page, icon]) =>
          `<a href="#${page}" ${page === active ? 'aria-current="page" class="active"' : ''}>${i(icon)}${page}</a>`,
      )
      .join(
        '',
      )}<button id="motion" aria-label="Pause animations"></button></nav>
    <div class="profile">${company ? '' : `<button id="find" title="Find a task (Ctrl / ⌘ + K)" aria-label="Find a task">${i('Search', 19)}</button>`}
    ${!user ? `<button id="companies">For companies</button><button id="login">Sign in ${i('ArrowRight', 16)}</button>` : company ? '<span>Company</span>' : `<span class="streak" title="Consecutive days completing new tasks">${i('Flame', 20)} ${streak()} day streak</span>`}
    ${company ? '<button id="backup">Recovery</button><button id="logout">Sign out</button>' : user ? `<button id="profile" aria-label="Edit profile and weekly goal"><b>${esc(state.name[0].toUpperCase())}</b>${i('ChevronDown', 16)}</button>` : ''}</div>
  </div></header><div id="warning"></div>`
}
async function logout() {
  if (!company) await sync()
  if ($('#warning').textContent) return
  await api('logout')
  location.hash = 'dashboard'
  location.reload()
}
function settings() {
  dialog.innerHTML = `<form><h2>Your profile</h2><label>Display name<input required maxlength="24" name="alias" value="${esc(state.name)}" pattern=".*\\S.*"></label>
  <label>Weekly goal in labs<input required type="number" min="1" max="${labs.length}" name="goal" value="${state.goal}"></label>
  <p>Progress and drafts are saved ${user ? 'to your student account' : 'in this browser'}. Each lab counts once, on the day you first pass it. Weeks start on Monday.</p>
  ${user ? '<button type="button" id="backup">Get recovery code</button> <button type="button" id="logout">Sign out</button>' : ''}
  <footer><button type="button" id="cancel">Cancel</button><button class="primary">Save changes</button></footer></form>`
  dialog.showModal()
  $('#cancel').onclick = () => dialog.close()
  if (user) $('#logout').onclick = logout
  if (user) $('#backup').onclick = () => backup(user.id)
  dialog.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    state.name = e.target.alias.value.trim()
    state.goal = Number(e.target.goal.value)
    save()
    dialog.close()
    render()
  }
}
function meta(t) {
  return `<div class="meta"><span>${i('Clock3', 16)}${t.minutes} min</span><span>${i('CodeXml', 17)}JavaScript</span></div>`
}
function card(t) {
  return `<a class="card" href="#task/${t.id}" data-color="${t.color}"><div class="row">${sprite(t.id) || `<div class="symbol ${t.color}">${i(t.icon, 25)}</div>`}
  <small class="${t.medium ? 'medium' : ''}">${completed(t) ? '✓ Completed' : started(t) ? 'In progress' : t.medium ? 'Intermediate' : 'Beginner'}</small></div>
  <h3>${t.title}</h3><p>${t.description}</p>
  <footer>${meta(t)}<span class="enter">${i('ArrowRight', 17)}</span></footer></a>`
}
const grid = (list) => '<div class="grid">' + list.map(card).join('') + '</div>'
function featured() {
  const first =
    labs.find((t) => started(t) && !completed(t)) ||
    labs.find((t) => !completed(t)) ||
    project
  return [
    ...new Set([
      first,
      labs.find((t) => t.id === 'refund'),
      project,
      labs.find((t) => t.id === 'retry'),
    ]),
  ].slice(0, 3)
}
function spotlight(t) {
  return `<div class="eyebrow">${i('Zap', 16)} ${completed(t) ? 'Completed' : started(t) ? 'Continue practicing' : t === project ? 'Featured project' : 'Featured lab'}</div>
  <h2>${t.title}</h2><p>${t.description}</p>
  <div class="meta"><span><b class="js">JS</b>JavaScript</span><span>${i('Signal', 18)}${t.medium ? 'Intermediate' : 'Beginner'}</span><span>${i('Clock3', 16)}${t.minutes} min</span></div>
  <a class="primary" href="#task/${t.id}">${completed(t) ? 'Review' : started(t) ? 'Resume' : 'Start'} ${t === project ? 'project' : 'lab'} ${i('ArrowRight', 19)}</a>`
}
function labMap() {
  return `<section class="lab-map" aria-label="Lab map">
    <div><h2>Lab map</h2><a href="#progress">${labs.filter(completed).length} / ${labs.length} passed →</a></div>
    <div class="nodes">${labs
      .map((t, n) => {
        const status = completed(t)
          ? 'Passed'
          : started(t)
            ? 'In progress'
            : 'Start'
        return `<a class="${completed(t) ? 'cleared' : started(t) ? 'draft' : ''}" href="#task/${t.id}" aria-label="${t.title} · ${status}"><span>${completed(t) ? i('Check') : String(n + 1).padStart(2, '0')}</span><b>${t.title} · ${status}</b></a>`
      })
      .join('')}</div></section>`
}
function dashboard() {
  const [t] = featured()
  const count = weekly()
  return `<div class="row intro"><div><h1>Welcome${Object.keys(state.runs).length ? ' back' : ''}, ${esc(state.name)}! ${sprite('wave')}</h1><p>Build real-world coding skills with hands-on practice.</p></div>
  <button class="goal" id="goal" title="Edit profile and weekly goal">${sprite('trophy')}<div><div class="row">Weekly goal <strong>${count}/${state.goal} labs</strong></div><div class="segments">${Array.from({ length: state.goal }, (_, j) => `<b class="${j < count ? 'filled' : ''}"></b>`).join('')}</div></div></button></div>
  <section class="hero vista" aria-label="Featured tasks"><div class="scene" aria-hidden="true"></div>${sky()}<div class="feature" aria-live="polite">${spotlight(t)}</div>
  <aside class="pager"><button aria-label="Previous featured task">${i('ChevronLeft')}</button><div>${featured()
    .map((_, n) => `<b class="${n === 0 ? 'on' : ''}"></b>`)
    .join(
      '',
    )}</div><button aria-label="Next featured task">${i('ChevronRight')}</button></aside></section>
  ${labMap()}
  <div class="row heading"><h2>Practice labs</h2><a href="#labs">View all labs ${i('ArrowRight', 17)}</a></div>
  ${grid(
    labs
      .filter((l) => l !== t && !simulations.includes(l))
      .sort((a, b) => completed(a) - completed(b))
      .slice(0, 3),
  )}
  <div class="row heading"><h2>New lessons</h2><a href="#labs/new">View all ${lessons.length} ${i('ArrowRight', 17)}</a></div>
  ${grid(
    lessons
      .filter((l) => l !== t)
      .sort((a, b) => completed(a) - completed(b))
      .slice(0, 3),
  )}
  <div class="row heading"><h2>Workplace simulations</h2></div><section class="simulations">${simulations
    .map(
      (l) =>
        `<a href="#task/${l.id}"><div class="symbol ${l.color}">${i(l.icon, 22)}</div><div><h3>${l.title}</h3><p>${l.description}</p></div><span>${completed(l) ? 'Completed' : l.minutes + ' min'}</span>${i('ChevronRight')}</a>`,
    )
    .join('')}</section>`
}
function page(name) {
  if (name === 'dashboard') return dashboard()
  if (name === 'projects')
    return (
      '<h1>Projects</h1><p>Combine multiple skills in a longer assignment.</p>' +
      grid([project])
    )
  if (name === 'labs')
    return `<h1>Practice labs</h1><p>Pick a task and test your solution against real scenarios.</p>
  <div class="filters">${['All labs', 'Beginner', 'Intermediate', 'In progress', 'Completed', 'Simulations', 'New lessons'].map((s, n) => `<button class="${n ? '' : 'chosen'}">${s}</button>`).join('')}</div><div id="list">${grid(labs)}</div>`
  const done = tasks.filter(completed)
  return `<h1>Your progress</h1><p>${labs.filter(completed).length} of ${labs.length} labs completed · ${completed(project) ? 1 : 0} of 1 project completed · ${streak()} day streak</p>
  <div class="panel"><h2>Weekly goal</h2><p>${weekly()} of ${state.goal} labs completed this week</p><progress value="${weekly()}" max="${state.goal}"></progress></div>
  ${labMap()}${learning(state)}
  <h2>Completed tasks</h2>${done.length ? grid(done) : '<p>Pass every test in a task to see it here.</p><a class="primary" href="#labs">Explore labs →</a>'}
  ${tasks.some((t) => started(t) && !completed(t)) ? '<h2>In progress</h2>' + grid(tasks.filter((t) => started(t) && !completed(t))) : ''}`
}
function checks(t, results) {
  return t.tests
    .map(([args, expected], n) => {
      const r = results?.[n]
      return `<details class="test ${r ? (r.ok ? 'pass' : 'fail') : ''}" ${r && !r.ok ? 'open' : ''}><summary>Test ${n + 1} ${r ? (r.ok ? '· Passed' : '· Failed') : ''}</summary>
    <pre>${esc(t.starter.match(/function (\w+)/)[1])}(${esc(args.map((x) => JSON.stringify(x)).join(', '))})\nExpected  ${esc(JSON.stringify(expected))}${r ? '\nReceived  ' + esc(r.value) : ''}</pre></details>`
    })
    .join('')
}
function workspace(t, industry) {
  const back = industry ? 'industry' : t === project ? 'projects' : 'labs'
  return `<div class="row"><a class="back" href="#${back}">${i('ArrowLeft')} Back to ${back}</a><button id="focusMode" aria-pressed="false">${i('Maximize2', 16)} Focus mode</button></div>
  <div class="split"><section class="brief"><div class="eyebrow">${i(t.icon)} ${t.type}</div>
  <h1>${t.title}</h1>${meta(t)}<p>${t.description}</p><h3>Requirements</h3><p>${t.spec}</p>
  <div class="concept"><h3>${i('Lightbulb', 16)} ${esc(t.type)}</h3><p>${esc(t.concept)}</p></div>
  ${t.evidence ? '<pre>' + esc(t.evidence) + '</pre>' : ''}
  <details class="hint"><summary>${i('Lightbulb', 16)} Hint</summary><p>${t.hint}</p></details></section>
  <section class="work"><div class="editor"><div class="row"><span><b class="js">JS</b> ${t.files ? t.files.map((name, n) => `<button class="file" data-index="${n}">${name}</button>`).join('') : t.id + '.js'}</span><button id="reset">${i('RotateCcw', 15)} Reset</button></div>
  <div class="source"><pre class="gutter" aria-hidden="true"></pre><textarea wrap="off" maxlength="30000" aria-label="JavaScript code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div></div>
  <footer><span id="status" role="status">${completed(t) ? 'Previously passed' : started(t) ? 'Draft saved' : 'Run your code to check it'}</span>
  <button class="primary" id="run">${i('Play', 16)} Run tests</button></footer>
  <div class="judge-note">Server checks include private cases. ${user ? 'Results count toward your progress.' : 'Guest practice stays separate from your account.'}</div>
  <div id="results" aria-live="polite">${checks(t)}</div></section></div>`
}
function bindEditor(t, industry) {
  $('#focusMode').onclick = (ev) => {
    const focused = $('main').classList.toggle('focused')
    ev.currentTarget.setAttribute('aria-pressed', focused)
    ev.currentTarget.innerHTML = focused
      ? i('Minimize2', 16) + ' Show brief'
      : i('Maximize2', 16) + ' Focus mode'
  }
  const editor = $('.editor textarea'),
    button = $('#run'),
    status = $('#status'),
    results = $('#results')
  if (industry && user) {
    const brief = $('.brief')
    api('board', { uid: user.id })
      .then(({ briefs, entries }) => {
        const b = briefs.find(
          (b) => b.id === Number(industry) && b.task === t.id,
        )
        if (!b) return
        const feedback = entries.find((e) => e.brief === b.id)?.feedback
        brief.insertAdjacentHTML(
          'beforeend',
          `<h3>${esc(b.company)} · ${esc(b.title)}</h3><p>${esc(b.question)}</p>
        ${feedback ? `<h3>Reviewer feedback</h3><p>${esc(feedback)}</p>` : ''}`,
        )
      })
      .catch((err) => {
        $('#warning').textContent = err.message
      })
  }
  const separator = '\n// file: ledger.js\n'
  const split = (value) => (t.files ? value.split(separator) : [value])
  let files = split(state.drafts[t.id] ?? t.starter),
    index = 0
  const gutter = $('.gutter')
  let lineCount = 0
  function numberLines() {
    const count = editor.value.split('\n').length
    if (count !== lineCount) {
      lineCount = count
      gutter.textContent = Array.from({ length: count }, (_, n) => n + 1).join(
        '\n',
      )
    }
    gutter.scrollTop = editor.scrollTop
  }
  editor.onscroll = () => {
    gutter.scrollTop = editor.scrollTop
  }
  function select(n) {
    index = n
    editor.value = files[n] ?? ''
    numberLines()
    document
      .querySelectorAll('.file')
      .forEach((tab) =>
        tab.setAttribute('aria-pressed', Number(tab.dataset.index) === index),
      )
  }
  document
    .querySelectorAll('.file')
    .forEach((tab) => (tab.onclick = () => select(Number(tab.dataset.index))))
  select(0)
  editor.oninput = () => {
    numberLines()
    files[index] = editor.value
    state.drafts[t.id] = files.join(separator)
    saveDraft()
    status.textContent = user ? 'Saving draft…' : 'Draft saved'
    results.innerHTML = checks(t)
  }
  editor.onkeydown = (e) => {
    if (e.key === 'Escape') button.focus()
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') button.click()
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      editor.setRangeText(
        '  ',
        editor.selectionStart,
        editor.selectionEnd,
        'end',
      )
      editor.oninput()
    }
  }
  $('#reset').onclick = () => {
    if (confirm('Replace your draft with the starter code?')) {
      files = split(t.starter)
      select(0)
      delete state.drafts[t.id]
      save()
      results.innerHTML = checks(t)
      status.textContent = 'Starter code restored'
    }
  }
  button.onclick = async () => {
    button.disabled = true
    status.textContent = 'Running…'
    const code = files.join(separator)
    let data
    try {
      data = await api(user ? 'run' : 'preview', {
        uid: user?.id,
        task: t.id,
        code,
      })
    } catch (err) {
      status.textContent = err.message
      return
    } finally {
      button.disabled = false
    }
    const passed = data.ok
    if (user) Object.assign(state, data.learning)
    else {
      state.runs[t.id] = {
        time: Date.now(),
        attempts: (state.runs[t.id]?.attempts || 0) + 1,
        passed: data.passed,
        total: data.total,
      }
      if (passed) state.done[t.id] ??= Date.now()
      save()
    }
    if (!editor.isConnected || code !== files.join(separator)) return
    if (data.error) {
      status.textContent = 'Could not run'
      results.innerHTML = '<pre>' + esc(data.error) + '</pre>'
      return
    }
    status.textContent = `${data.passed} / ${data.total} ${t.id === 'shipping' ? 'faults caught' : t.id === 'review' ? 'findings verified' : 'checks passed'}`
    if (passed) {
      burst($('#run'))
      if ($('.streak'))
        $('.streak').innerHTML = i('Flame', 20) + ' ' + streak() + ' day streak'
    }
    const next = tasks.find((t) => !completed(t))
    results.innerHTML =
      (passed && industry
        ? '<a class="success" href="#industry">Passed! Return to submit your solution →</a>'
        : passed
          ? `<a class="success" href="#${next ? 'task/' + next.id : 'progress'}">${i('Check')} Completed! ${next ? 'Next task' : 'See progress'} →</a>`
          : '') +
      (!passed && data.results.every((r) => r.ok)
        ? '<p class="judge-note">Some private checks failed. Revisit the requirements and edge cases.</p>'
        : '') +
      checks(t, data.results)
  }
}
let unmountHome
let stopEffects
function render() {
  stopEffects?.()
  stopEffects = undefined
  unmountHome?.()
  unmountHome = undefined
  const route = location.hash.slice(1)
  if (route === 'home' || (!route && !user)) {
    document.title = 'SprintZero | Hands-on coding labs'
    unmountHome = mountHome($('#app'), user, i)
    window.scrollTo(0, 0)
    return
  }
  const task =
    !company &&
    tasks.find((t) => route.split('/').slice(0, 2).join('/') === 'task/' + t.id)
  const industry = task && route.split('/')[2]
  const active =
    route === 'labs/new' && !company
      ? 'labs'
      : industry
        ? 'industry'
        : route === 'candidates/pending' && company
          ? 'candidates'
          : task
            ? task === project
              ? 'projects'
              : 'labs'
            : Object.hasOwn(nav, route)
              ? route
              : company
                ? 'briefs'
                : 'dashboard'
  document.title =
    'SprintZero | ' + (task?.title ?? active[0].toUpperCase() + active.slice(1))
  const isBoard = !task && (company || active === 'industry')
  $('#app').innerHTML =
    header(active) +
    '<main class="wrap">' +
    (task ? workspace(task, industry) : isBoard ? '' : page(active)) +
    '</main>'
  stopEffects = mountEffects($('#app'))
  if (isBoard)
    board($('main'), user, state, active, route === 'candidates/pending')
  if (company) {
    $('#logout').onclick = logout
    $('#backup').onclick = () => backup(user.id)
    window.scrollTo(0, 0)
    return
  }
  if (!user) {
    $('#companies').onclick = () => auth('company', true)
    $('#login').onclick = () => auth()
  }
  if ($('#profile')) $('#profile').onclick = settings
  $('#find').onclick = findTasks
  if ($('#goal')) {
    $('#goal').onclick = settings
    const features = featured()
    let position = 0
    document.querySelectorAll('.pager button').forEach(
      (button, n) =>
        (button.onclick = () => {
          position =
            (position + (n ? 1 : -1) + features.length) % features.length
          $('.feature').innerHTML = spotlight(features[position])
          $('.hero').dataset.slide = position
          delete $('.hero').dataset.sky
          document
            .querySelectorAll('.pager b')
            .forEach((dot, index) =>
              dot.classList.toggle('on', index === position),
            )
        }),
    )
  }
  if (task) bindEditor(task, industry)
  document.querySelectorAll('.filters button').forEach(
    (btn, n) =>
      (btn.onclick = () => {
        $('.chosen').classList.remove('chosen')
        btn.classList.add('chosen')
        const filtered = labs.filter(
          (t) =>
            [
              true,
              !t.medium,
              t.medium,
              started(t) && !completed(t),
              completed(t),
              simulations.includes(t),
              lessons.includes(t),
            ][n],
        )
        $('#list').innerHTML = filtered.length
          ? grid(filtered)
          : '<p>No labs in this category yet.</p>'
      }),
  )
  if (route === 'labs/new') $('.filters button:last-child').click()
  window.scrollTo(0, 0)
}
function findTasks() {
  dialog.innerHTML = `<div class="row"><h2>Find a task</h2><button id="closeSearch" aria-label="Close search">${i('X')}</button></div>
  <input type="search" aria-label="Search by title or skill" placeholder="Search by title or skill…" autofocus><div id="matchesSearch"></div>`
  dialog.showModal()
  $('#closeSearch').onclick = () => dialog.close()
  const input = dialog.querySelector('input')
  function filter() {
    const list = tasks.filter((t) =>
      (t.title + ' ' + t.type)
        .toLowerCase()
        .includes(input.value.toLowerCase().trim()),
    )
    $('#matchesSearch').innerHTML =
      list
        .map(
          (t) =>
            `<a href="#task/${t.id}">${i(t.icon)}${t.title}${i('ArrowRight', 16)}</a>`,
        )
        .join('') || '<p>No matching tasks.</p>'
  }
  input.oninput = filter
  input.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      dialog.close()
    }
    if (e.key === 'Enter') $('#matchesSearch a')?.click()
  }
  $('#matchesSearch').onclick = (e) => {
    if (e.target.closest('a')) dialog.close()
  }
  filter()
}
window.addEventListener('keydown', (e) => {
  if (
    !company &&
    !unmountHome &&
    !dialog.open &&
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === 'k'
  ) {
    e.preventDefault()
    findTasks()
  }
})
window.addEventListener('hashchange', () => {
  dialog.close()
  render()
})
render()
if (location.hash.startsWith('#reset/')) {
  const token = location.hash.slice(7)
  history.replaceState(null, '', location.pathname)
  recover(token)
}
