import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from './server.js'
import { judge } from './api/judge.js'
import { tasks } from './labs.js'

test('legacy trust model accepts a completion with no execution (offline fixture)', () => {
  // Mirror the old /save date predicate at b229427 without accessing a live account.
  const now = Date.now()
  const fixture = { attempts: [], done: { checkout: now } }
  const accepted =
    Number.isSafeInteger(fixture.done.checkout) &&
    fixture.done.checkout > 0 &&
    fixture.done.checkout <= now + 86400000
  assert.equal(accepted, true)
  assert.equal(fixture.attempts.length, 0)
})

test('guest boundaries, limits, scoring and fresh state', async () => {
  for (const body of [
    'while(true){}',
    'return new Array(4000000).fill(1)',
    'return require("fs")',
    'return fetch("https://invalid.test")',
    'return process.env',
  ]) {
    const result = await judge(
      'checkout',
      'function checkout(cart){' + body + '}',
    )
    assert.ok(result.error, body)
    assert.equal(result.ok, false)
  }
  const partial = await judge(
    'shipping',
    tasks.find((t) => t.id === 'shipping').starter,
  )
  assert.ok(partial.passed < partial.total)
  const review = await judge(
    'review',
    'function review(){return [[2,"negative order","require positive"],[],[]]}',
  )
  assert.equal(review.passed, 1)
  const missing = await judge(
    'retry',
    'async function load(){return new Promise(()=>{})}',
  )
  assert.equal(missing.ok, false)
})

test('API verifies attempts, snapshots, permissions and one-time recovery', async (t) => {
  const delivered = Promise.withResolvers()
  const { app, db } = await createApp({
    memory: true,
    deliver: (address, value) => delivered.resolve(value),
  })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => {
    server.close()
    await db.close()
  })
  const base = 'http://127.0.0.1:' + server.address().port
  function client() {
    let cookie = ''
    return async (path, body = {}, status = 200) => {
      const response = await fetch(base + '/api/' + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', cookie },
        body: JSON.stringify(body),
      })
      const value = await response.json()
      assert.equal(response.status, status, path + ' ' + JSON.stringify(value))
      cookie = response.headers.get('set-cookie')?.split(';')[0] || cookie
      return value
    }
  }
  const org = client(),
    student = client()
  const password = 'test-only-long',
    email = 'student@example.test'
  await org('register', {
    email: 'team@example.test',
    password,
    name: 'Team',
    role: 'company',
  })
  await student('register', { email, password, name: 'Ava', role: 'student' })
  const uid = (await student('me')).id
  const company = (await org('me')).id
  const { id } = await org('publish', {
    uid: company,
    task: 'checkout',
    title: 'Basket',
    question: 'What changed?',
  })
  const learning = { name: 'Ava', goal: 2, drafts: {} }
  await student(
    'save',
    { uid, learning: { ...learning, done: { checkout: Date.now() } } },
    400,
  )
  await student('save', { uid, learning: { ...learning, runs: {} } }, 400)
  await student('save', { uid, learning })
  const bad = await student('run', {
    uid,
    task: 'checkout',
    code: 'function checkout(){return 0}',
    passed: 6,
    ok: true,
  })
  assert.equal(bad.ok, false)
  assert.deepEqual((await student('me')).learning.done, {})
  const code =
    'function checkout(c){return c.reduce((n,x)=>n+x.price*x.quantity,0)}'
  const run = await student('run', { uid, task: 'checkout', code })
  assert.ok(run.learning.done.checkout)
  await student('save', { uid, learning })
  assert.equal((await student('me')).learning.runs.checkout.attempts, 2)
  const submission = { uid, id, code, explanation: 'Track quantity.' }
  await student(
    'submit',
    { ...submission, code: 'function checkout(){return 0}', ok: true },
    422,
  )
  await student('run', {
    uid,
    task: 'shipping',
    code: 'function cases(){return [[0,true,750],[5000,true,250]]}',
  })
  await student('submit', { ...submission, report: { testing: 100 } })
  const board = () => org('board', { uid: company })
  const entry = (await board()).entries[0]
  assert.equal(entry.report.testing.score, null)
  assert.equal(entry.report.debugging.score, 100)
  await org('review', {
    uid: company,
    id: entry.id,
    revision: 1,
    status: 'Changes requested',
    feedback: 'Add tests.',
  })
  await student('submit', {
    ...submission,
    share: true,
    explanation: 'Added cases.',
  })
  const changed = (await board()).entries[0]
  assert.equal(changed.report.testing.score, 100)
  assert.equal(changed.history[0].report.testing.score, null)
  await org(
    'review',
    {
      uid: company,
      id: entry.id,
      revision: 1,
      status: 'Shortlisted',
      feedback: 'Old.',
    },
    403,
  )
  await student('forgot', { email })
  const token = await delivered.promise
  const reset = { token, password: 'different-password' }
  await student('reset', reset)
  assert.equal(await student('me'), null)
  await student('reset', reset, 400)
  await student('login', { email, password }, 401)
  await student('login', { email, password: reset.password })
  assert.equal((await student('me')).id, uid)
  const { backup } = await student('backup', { uid, password: reset.password })
  await student('reset', { token: backup, password: 'new-long-password' })
  await student('reset', { token: backup, password: 'new-long-password' }, 400)
  assert.equal(await student('me'), null)
  assert.equal((await fetch(base + '/api/judge.js')).status, 415)
  assert.equal((await fetch(base + '/.data/workspace.sqlite')).status, 404)
})
