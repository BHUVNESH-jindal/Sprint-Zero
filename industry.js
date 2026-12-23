import { tasks } from './labs'
import { sky, burst } from './effects.js'

export const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const $ = (s) => document.querySelector(s)
const dialog = $('dialog')
const task = (id) => tasks.find((t) => t.id === id)
const options = tasks
  .map((t) => `<option value="${t.id}">${t.title}</option>`)
  .join('')
const date = (time) =>
  new Date(time).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

export async function api(path, data = {}) {
  const response = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    keepalive: path === 'save' && JSON.stringify(data).length < 12000,
  })
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('Restart the SprintZero server to use accounts.')
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}

function modal(title, content, label, submit) {
  dialog.innerHTML = `<form class="account"><h2>${title}</h2>${content}
    <p role="alert"></p><footer><button type="button" id="cancel">Cancel</button>
    <button class="primary">${label}</button></footer></form>`
  if (!dialog.open) dialog.showModal()
  $('#cancel').onclick = () => dialog.close()
  dialog.querySelector('form').onsubmit = async (e) => {
    e.preventDefault()
    const button = e.submitter
    button.disabled = true
    try {
      await submit(Object.fromEntries(new FormData(e.target)))
      if (e.target.isConnected) dialog.close()
    } catch (err) {
      dialog.querySelector('[role=alert]').textContent = err.message
    } finally {
      button.disabled = false
    }
  }
}

export function auth(role = 'student', signup = false) {
  modal(
    signup ? 'Create an account' : 'Welcome back',
    `
    ${
      signup
        ? `<div class="switch"><button type="button" data-role="student" class="${role === 'student' ? 'chosen' : ''}">Student</button>
    <button type="button" data-role="company" class="${role === 'company' ? 'chosen' : ''}">Company</button></div>
    <p>${role === 'company' ? 'Post workplace briefs, review solutions and shortlist candidates.' : 'Track your practice across devices and submit work for company feedback. Guest drafts stay in this browser.'}</p>
    <label>${role === 'company' ? 'Company' : 'Display'} name<input name="name" required maxlength="24"></label>`
        : '<p>Sign in to your student or company workspace.</p>'
    }
    <label>Email<input name="email" type="email" autocomplete="username" required></label>
    <label>Password<input name="password" type="password" autocomplete="${signup ? 'new' : 'current'}-password" minlength="8" maxlength="128" placeholder="At least 8 characters" required></label>
    ${signup ? '' : '<button type="button" id="forgot">Forgot password?</button><br>'}
    <button type="button" id="mode">${signup ? 'Have an account? Sign in' : 'New here? Create an account'}</button>`,
    signup ? 'Create account' : 'Sign in',
    async (data) => {
      await api(signup ? 'register' : 'login', { ...data, role })
      location.replace(location.pathname)
      location.reload()
    },
  )
  $('#mode').onclick = () => auth(role, !signup)
  if (!signup) $('#forgot').onclick = () => recover()
  dialog
    .querySelectorAll('[data-role]')
    .forEach((b) => (b.onclick = () => auth(b.dataset.role, true)))
}

export function backup(uid) {
  modal(
    'Create a recovery code',
    '<p>This replaces your previous code. Keep the new code in a password manager.</p><label>Current password<input type="password" name="password" required></label>',
    'Generate',
    async (data) => {
      const result = await api('backup', { ...data, uid })
      modal(
        'Save this code now',
        '<p>Use it once through Forgot password. Anyone with this code can change your password.</p><pre>' +
          esc(result.backup) +
          '</pre>',
        'Saved',
        async () => {},
      )
    },
  )
}
export async function recover(token) {
  modal(
    'Recover your account',
    (token
      ? ''
      : '<label>Saved recovery code<input name="token" required maxlength="64" minlength="64"></label>') +
      '<label>New password<input type="password" autocomplete="new-password" name="password" required minlength="8" maxlength="128"></label><div id="emailReset"></div>',
    'Update password',
    async (data) => {
      await api('reset', { ...data, token: token || data.token })
      alert('Password changed. Sign in again.')
      location.reload()
    },
  )
  if (!token && (await api('recovery-options')).email && $('#emailReset')) {
    $('#emailReset').innerHTML =
      '<button type="button">Send a link by email</button>'
    $('#emailReset button').onclick = () =>
      modal(
        'Email recovery',
        '<label>Email<input type="email" name="email" required></label>',
        'Send link',
        async (data) => {
          await api('forgot', data)
          alert('If the address is registered, a link will arrive shortly.')
        },
      )
  }
}

export function learning(state) {
  const history = tasks
    .filter((t) => state.runs[t.id])
    .sort((a, b) => state.runs[b.id].time - state.runs[a.id].time)
  const next =
    history.find((t) => !state.done[t.id]) ||
    tasks.find((t) => !state.done[t.id])
  return `<section class="panel learning"><div class="eyebrow">Recommended next</div>
  <h2>${next ? next.title : 'Take on a company brief'}</h2>
  <p>${next ? (state.runs[next.id] ? 'Revisit your failing checks and try an edge case.' : next.description) : 'Explain your decisions to a reviewer and get feedback.'}</p>
  <a class="primary" href="#${next ? 'task/' + next.id : 'industry'}">${next ? 'Open task' : 'Explore briefs'} →</a></section>
  <h2>Skill tracker</h2><p>Each row shows your latest test run. Passing once keeps the task in your completed history.</p>
  <section class="panel records">${[
    ...history,
    ...tasks.filter((t) => !state.runs[t.id]),
  ]
    .map((t) => {
      const r = state.runs[t.id]
      return `<a href="#task/${t.id}"><div><strong>${t.title}</strong><p>${t.type} · ${r ? date(r.time) : state.done[t.id] ? 'Completed' : 'No runs yet'}</p></div>
    <div>${r ? `${r.attempts} run${r.attempts === 1 ? '' : 's'} · ${r.passed}/${r.total || t.tests.length} checks` : 'Practice →'}
    <progress value="${r?.passed || 0}" max="${r?.total || t.tests.length || 1}"></progress></div></a>`
    })
    .join('')}</section>`
}

function briefForm(post) {
  modal(
    'Publish a brief',
    `<p>Pick a coding task, then add a real decision your team wants candidates to explain.</p>
  <label>Brief title<input required name="title" maxlength="80" placeholder="Checkout incident at a retail store"></label>
  <label>Technical task<select name="task">${options}</select></label>
  <label>Scenario and review question<textarea required name="question" maxlength="1500" placeholder="A sale starts tomorrow. How would you verify your fix and monitor a rollout?"></textarea></label>
  <p>All registered students can see your company name and open briefs.</p>`,
    'Publish brief',
    (data) => post('publish', data),
  )
}

function submitForm(b, state, post, entry) {
  const t = task(b.task)
  const code = state.drafts[t.id] || t.starter
  modal(
    'Share your solution',
    `<p>${esc(b.question)}</p>
    <details open><summary>${t.title}</summary><pre>${esc(code)}</pre></details>
    <label>Explain your approach and answer the question<textarea required maxlength="1500" name="explanation">${esc(entry?.explanation || '')}</textarea></label>
    <p>${esc(b.company)} will see your display name, code, answer and verified score for this task. Submitted versions remain visible.</p>
    <label class="consent"><input type="checkbox" name="share">Include my best scores from other debugging, test design and review labs, including partial scores. No other code is shared.</label>`,
    'Test & submit',
    async (data) => {
      await post('submit', {
        ...data,
        share: data.share === 'on',
        id: b.id,
        code,
      })
    },
  )
}

function reviewForm(entry, post) {
  modal(
    'Review ' + esc(entry.name),
    `<label>Decision<select name="status">${['Changes requested', 'Reviewed', 'Shortlisted'].map((s) => `<option ${s === entry.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    <label>Feedback for the student<textarea required name="feedback" maxlength="1500" placeholder="Explain a strength and suggest one concrete improvement.">${esc(entry.feedback)}</textarea></label>
    <p>Request changes to allow a revision while the brief is open.</p>`,
    'Send review',
    (data) =>
      post('review', { ...data, id: entry.id, revision: entry.revision }),
  )
}

function skills(report) {
  return `<section class="skills"><strong>Server checks · ${report.passed}/${report.total} passed</strong>
    <div>${['debugging', 'testing', 'explanation']
      .map((key) => {
        const metric = report[key]
        return `<div>${key}<b>${metric.score === null ? '—' : metric.score + '%'}</b></div>`
      })
      .join('')}</div><details><summary>Scoring evidence</summary>
    <p>Mean of the best shared scores per task. A dash means no evidence. Explanation measures matching a defect to its impact and fix in the PR lab. Review written answers separately.</p>
    ${['debugging', 'testing', 'explanation']
      .flatMap((k) => report[k].evidence)
      .map((r) => `<p>${task(r.task).title} · ${r.score}%</p>`)
      .join('')}</details></section>`
}
function previous(entry) {
  return entry.history
    .map(
      (v) => `<details><summary>Compare with v${v.revision}</summary>
    <aside><strong>Requested changes</strong><p>${esc(v.feedback)}</p></aside>
    <p>${esc(v.explanation)}</p><pre>${esc(v.code)}</pre>${skills(v.report)}</details>`,
    )
    .join('')
}

export async function board(root, user, state, route, pending = false) {
  if (!user) {
    root.innerHTML = `<h1>Company briefs</h1><section class="panel learning"><h2>From practice to a code review</h2>
    <p>Choose a company scenario, solve the technical task and explain how you would handle the trade-offs. Reviewers can request changes and respond to your next version.</p>
    <button class="primary" id="join">Create student account</button> <button id="employer">For companies →</button></section>`
    $('#join').onclick = () => auth('student', true)
    $('#employer').onclick = () => auth('company', true)
    return
  }
  const company = user.role === 'company'
  const request = (path, data) => api(path, { ...data, uid: user.id })
  const refresh = () => board(root, user, state, route, pending)
  const post = async (path, data) => {
    await request(path, data)
    await refresh()
    if (
      root.isConnected &&
      (path === 'publish' || data.status === 'Shortlisted')
    )
      burst(root.querySelector('.boardTitle'))
  }
  root.innerHTML = '<p>Loading workspace…</p>'
  let briefs, entries
  try {
    ;({ briefs, entries } = await request('board'))
  } catch (err) {
    root.textContent = err.message
    return
  }
  if (!root.isConnected) return
  const short = entries.filter((e) => e.status === 'Shortlisted')
  const inbox = route === 'candidates' || route === 'shortlist'
  const heading = company
    ? inbox
      ? route === 'shortlist'
        ? 'Shortlist'
        : 'Candidates'
      : 'Company workspace'
    : 'Company briefs'
  const rows = route === 'shortlist' ? short : entries
  root.innerHTML = `<div class="boardTitle vista"><span class="station" aria-hidden="true"></span>${sky()}<div class="eyebrow">${company ? esc(user.name) : 'Industry practice'}</div>
    <h1>${heading}</h1><div class="board-actions"><button id="refresh">Refresh</button>
    ${company && !inbox ? '<button class="primary" id="publish">+ New brief</button>' : ''}</div></div>
    <div class="metrics">
    ${(company
      ? [
          [briefs.filter((b) => b.open).length, 'Open briefs', 'briefs'],
          [
            new Set(entries.map((e) => e.student)).size,
            'Candidates',
            'candidates',
          ],
          [
            entries.filter((e) => e.status === 'Pending').length,
            'Awaiting review',
            'candidates/pending',
          ],
          [short.length, 'Shortlisted submissions', 'shortlist'],
        ]
      : [
          [briefs.filter((b) => b.open).length, 'Open briefs'],
          [entries.length, 'Submitted'],
          [
            entries.filter((e) => e.status === 'Changes requested').length,
            'Changes requested',
          ],
          [short.length, 'Shortlisted'],
        ]
    )
      .map(
        ([n, label, link]) =>
          `<${link ? 'a href="#' + link + '"' : 'div'}><strong>${n}</strong>${label}${link ? '<span aria-hidden="true">↗</span>' : ''}</${link ? 'a' : 'div'}>`,
      )
      .join('')}</div>
    ${
      inbox
        ? `<p>Review the code, reasoning and server checks students shared with your company.</p>
    <div class="query"><input type="search" placeholder="Search by name or brief" aria-label="Search candidates">
    <select aria-label="Filter by task"><option value="">All tasks</option>${options}</select>
    <select aria-label="Filter by status"><option value="">All statuses</option><option>Pending</option><option>Changes requested</option><option>Reviewed</option><option>Shortlisted</option></select></div><div id="matches"></div>`
        : `<h2>${company ? 'Your briefs' : 'Browse briefs & feedback'}</h2>
    ${
      briefs.length
        ? ''
        : `<section class="panel learning"><h3>${company ? 'Create your first workplace scenario' : 'No briefs available yet'}</h3>
    <p>${company ? 'Start with a task like the checkout bug. Ask how a candidate would test the fix during a sale. Submitted solutions will appear under Candidates.' : 'Companies can post challenges here. Practice a lab while you wait.'}</p>
    ${company ? '' : '<a class="primary" href="#labs">Practice labs →</a>'}</section>`
    }
    ${briefs
      .map((b) => {
        const t = task(b.task),
          items = entries.filter((e) => e.brief === b.id),
          e = items[0]
        return `<section class="panel ticket"><div class="row"><div class="eyebrow">${esc(b.company)}</div><small>${company || !e ? (b.open ? 'Open' : 'Closed') : e.status}</small></div>
      <h2>${esc(b.title)}</h2><p>${esc(b.question)}</p>
      <details><summary>${t.title} · ${t.minutes} min</summary><p>${t.spec}</p></details>
      ${
        !company && e
          ? `<details><summary>Your submission · v${e.revision}</summary><p>${esc(e.explanation)}</p><pre>${esc(e.code)}</pre></details>
      ${skills(e.report)}${previous(e)}${e.feedback ? `<aside><b>Reviewer feedback</b><p>${esc(e.feedback)}</p></aside>` : ''}`
          : ''
      }
      <footer>${
        company
          ? `<a href="#candidates">${items.length} submissions →</a><button data-toggle="${b.id}">${b.open ? 'Close' : 'Reopen'} brief</button>`
          : `<a href="#task/${t.id}/${b.id}">Open task →</a>
      ${b.open && (!e || e.status === 'Changes requested') ? `<button class="primary" data-submit="${b.id}" ${state.done[t.id] ? '' : 'disabled'}>${state.done[t.id] ? (e ? 'Submit revision' : 'Submit solution') : 'Pass task to submit'}</button>` : !b.open ? 'Closed' : ''}`
      }</footer></section>`
      })
      .join('')}`
    }`
  $('#refresh').onclick = refresh
  if ($('#publish')) $('#publish').onclick = () => briefForm(post)
  root.querySelectorAll('[data-toggle]').forEach(
    (btn) =>
      (btn.onclick = async () => {
        try {
          await post('toggle', { id: Number(btn.dataset.toggle) })
        } catch (e) {
          alert(e.message)
        }
      }),
  )
  root.querySelectorAll('[data-submit]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const b = briefs.find((b) => b.id === Number(btn.dataset.submit))
        submitForm(
          b,
          state,
          post,
          entries.find((e) => e.brief === b.id),
        )
      }),
  )
  if (!inbox) return
  const [search, skill, status] = root.querySelectorAll('.query > *')
  if (pending) status.value = 'Pending'
  function filter() {
    const cards = rows
      .map((e) => {
        const b = briefs.find((b) => b.id === e.brief)
        if (
          (skill.value && b.task !== skill.value) ||
          (status.value && e.status !== status.value) ||
          !(e.name + ' ' + b.title)
            .toLowerCase()
            .includes(search.value.trim().toLowerCase())
        )
          return ''
        return `<section class="panel ticket"><div class="row"><h2>${esc(e.name)} · #${e.student}</h2><small>${e.status}</small></div>
        <p>${esc(b.title)} · ${task(b.task).title} · v${e.revision} · ${date(e.updated)}</p>
        <details><summary>Review solution</summary><p>${task(b.task).spec}</p><pre>${esc(e.code)}</pre>
        <strong>${esc(b.question)}</strong><p>${esc(e.explanation)}</p></details>
        ${skills(e.report)}${previous(e)}${e.feedback ? `<aside>Last feedback<p>${esc(e.feedback)}</p></aside>` : ''}
        <button class="primary" data-review="${e.id}">Give feedback</button></section>`
      })
      .join('')
    $('#matches').innerHTML = cards || '<p>No submissions match this view.</p>'
    root.querySelectorAll('[data-review]').forEach(
      (btn) =>
        (btn.onclick = () =>
          reviewForm(
            rows.find((e) => e.id === Number(btn.dataset.review)),
            post,
          )),
    )
  }
  search.oninput = skill.onchange = filter
  status.onchange = () => {
    if (pending && status.value !== 'Pending') {
      pending = false
      history.replaceState(null, '', '#candidates')
    }
    filter()
  }
  filter()
}
