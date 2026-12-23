import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from './server.js'
import { once } from 'node:events'
import { chromium } from 'playwright-core'
import { tasks, labs, lessons, simulations } from './labs.js'

async function start(t) {
  const { app, db } = await createApp({ memory: true })
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => {
    server.close()
    await db.close()
  })
  return 'http://127.0.0.1:' + server.address().port + '/'
}
const answers = {
  pages:
    'Number.isInteger(page)&&page>0?items.slice((page-1)*size,page*size):[]',
  defaults: '[user?.enabled??team?.enabled??true,user?.delay??team?.delay??30]',
  batches:
    'limit>0?Array.from({length:Math.ceil(ids.length/limit)},(_,i)=>ids.slice(i*limit,(i+1)*limit)):[]',
  logs: 'lines.map(l=>l.trim().split(/\\s+/)).filter(a=>a.length===2&&/^5\\d\\d$/.test(a[1])).map(a=>a[0])',
  uptime:
    'checks.findIndex((_,i)=>i+1>=threshold&&!checks.slice(i+1-threshold,i+1).some(Boolean))',
  events:
    'events.reduce((s,[id,n],i)=>events.findIndex(a=>a[0]===id)===i?s+n:s,0)',
  latency: 'samples.sort((a,b)=>a-b)[Math.ceil(samples.length*.95)-1]??null',
  meetings:
    'bookings.some(([a,b],i)=>bookings.some(([x,y],j)=>j!==i&&a<y&&b>x))',
  cache: 'capacity?[...new Set(keys.reverse())].slice(0,capacity).reverse():[]',
  quota:
    '(()=>{const q=[];return times.map(t=>{while(q[0]<=t-60)q.shift();if(q.length>=limit)return false;q.push(t);return true})})()',
  retry:
    '(async()=>{for(let i=0;i<3;i++){try{const r=await request(); if(r.status>=200&&r.status<300)return r.body; if(r.status<500||r.status>599)return null}catch{}}return null})()',
  shipping: '[[0,true,750],[5000,true,250]]',
  review:
    '[[2,"negative order","require positive"],[3,"last unit blocked","allow equality"],[4,"stock inflated","subtract quantity"]]',
  refund: 'Math.min(order.paid,Math.max(0,net(order)))',
  checkout: 'cart.reduce((s,p)=>s+p.price*p.quantity,0)',
  signup:
    '/^[^@\\s]+@[^@.\\s]+(\\.[^@.\\s]+)+$/.test(email)&&password.length>=8&&/\\d/.test(password)',
  inventory: 'products.filter(p=>p.stock>0&&p.price<=budget).map(p=>p.name)',
  api: 'response?.status===401?"Sign in":response?.status>=200&&response.status<300&&typeof response.data?.name==="string"&&response.data.name||"Unavailable"',
  duplicates:
    '[...new Set(emails.map(x=>x.trim().toLowerCase()).filter(Boolean))]',
  search:
    'names.filter(n=>n.toLowerCase().includes(query.trim().toLowerCase()))',
  dispatch:
    'tickets.filter(t=>!t.closed).sort((a,b)=>b.urgent-a.urgent||a.created-b.created).slice(0,limit).map(t=>t.id)',
}
test('practice workflow in Chrome', async (t) => {
  const base = await start(t)
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  t.after(() => browser.close())
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } })
  page.setDefaultTimeout(6500)
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await page.goto(base)
  await page.waitForSelector('.launchpad')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForSelector('.landing.still')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const fits = await page.evaluate(() => {
      const visible = (s) => {
        const { left, right } = document
          .querySelector(s)
          .getBoundingClientRect()
        return left >= 0 && right <= innerWidth
      }
      return ['.screen-hit', '.pitch a', '#try-demo', '#join'].every(visible)
    })
    assert.ok(fits, 'Home controls fit at ' + width)
  }
  if (process.env.SCREENSHOTS) await page.screenshot({ path: 'docs/home.png' })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForSelector('.landing:not(.still)')
  await page.click('.screen-hit')
  assert.ok(await page.locator('.arcade.happy').count())
  await page.click('#motion')
  assert.ok(await page.locator('.landing.still').count())
  await page.click('#motion')
  await page.click('#try-demo')
  await page.click('#patch label:first-of-type')
  await page.click('#patch button')
  await page.getByText(/checks passed/).waitFor()
  assert.equal(await page.locator('#output.correct').count(), 0)
  await page.click('#patch label:nth-of-type(2)')
  await page.click('#patch button')
  await page.waitForSelector('#output.correct')
  await page.click('.pitch a')
  await page.waitForSelector('.hero')
  assert.equal(await page.locator('.nodes a').count(), labs.length)
  await page.click('a[href="#labs/new"]')
  await page.waitForSelector('#list')
  assert.equal(await page.locator('#list .card').count(), lessons.length)
  await page.getByRole('button', { name: 'Simulations' }).click()
  assert.equal(await page.locator('#list .card').count(), simulations.length)
  await page.click('nav a[href="#dashboard"]')
  await page.waitForSelector('.hero')
  await page.click('#motion')
  await page.click('.nodes a:first-child')
  await page.waitForSelector('.console-ui.still .brief')
  await page.click('nav a[href="#dashboard"]')
  await page.click('#motion')
  await page.waitForSelector('.console-ui:not(.still) .hero')
  await page.click('.palette')
  await page.waitForSelector('.hero[data-sky="1"]')
  await page.click('[aria-label="Next featured task"]')
  assert.equal(await page.getAttribute('.hero a', 'href'), '#task/refund')
  await page.click('[aria-label="Previous featured task"]')
  await page.keyboard.press('Control+k')
  await page.fill('input[type=search]', 'shipment')
  assert.equal(
    await page.getAttribute('#matchesSearch a', 'href'),
    '#task/retry',
  )
  await page.keyboard.press('Escape')
  await page.waitForSelector('dialog', { state: 'hidden' })
  for (const width of [1366, 768, 320, 375]) {
    await page.setViewportSize({ width, height: 900 })
    await page.evaluate(() => document.fonts.ready)
    assert.ok(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    )
    assert.ok(
      await page.evaluate(
        () =>
          document.querySelector('.feature').getBoundingClientRect().left -
            document.querySelector('.hero').getBoundingClientRect().left <
          60,
      ),
    )
    if (process.env.SCREENSHOTS)
      await page.screenshot({ path: 'preview' + width + '.png' })
  }
  await page.click('.hero a')
  await page.click('#focusMode')
  assert.equal(await page.isVisible('.brief'), false)
  await page.click('#focusMode')
  assert.equal(await page.isVisible('.brief'), true)
  const submit = async () => {
    await page.click('#run')
    await page.waitForSelector('#run:enabled')
  }
  await submit()
  assert.ok(await page.locator('.fail').count())
  await page.fill('textarea', 'function checkout(){while(true){}}')
  await submit()
  assert.match(await page.innerText('#results'), /Time limit/)
  for (const task of tasks) {
    await page.goto(base + '#task/' + task.id)
    await page.waitForSelector('.brief')
    assert.equal(await page.innerText('.concept p'), task.concept)
    const code =
      task.starter.split('{')[0] + '{return ' + answers[task.id] + '}'
    await page.fill('textarea', code)
    if (task.files) {
      await page.click('[data-index="1"]')
      await page.fill(
        'textarea',
        'function net(o){return o.price*o.qty-o.discount}',
      )
      await page.click('[data-index="0"]')
    }
    await submit()
    assert.ok(
      await page.locator('.success').count(),
      task.id + ' ' + (await page.innerText('.work')),
    )
    assert.equal(
      await page.locator('.pass').count(),
      task.tests.length,
      task.id + ' ' + (await page.innerText('#results')),
    )
    await page.reload()
    assert.equal(await page.inputValue('textarea'), code)
  }
  await page.click('nav a[href="#progress"]')
  await page
    .getByText(labs.length + ' of ' + labs.length + ' labs completed', {
      exact: false,
    })
    .waitFor()
  assert.equal(await page.locator('.nodes .cleared').count(), labs.length)
})

test('company review, student revision and isolation', async (t) => {
  const base = await start(t)
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  async function register(name, company) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
    p.setDefaultTimeout(8000)
    p.on('pageerror', console.error)
    await p.goto(base)
    if (company) {
      await p.click('#nav-toggle')
      await p.click('#companies')
      await p.click('#company-join')
    } else await p.click('#join')
    await p.fill('[name=name]', name)
    await p.fill('[name=email]', name + '@example.test')
    await p.fill('[name=password]', 'local-test-password')
    await p.click('dialog .primary')
    await p.waitForSelector(company ? '#publish' : '.streak')
    return p
  }
  const org = await register('Retail', true)
  await org.click('#publish')
  await org.fill('[name=title]', 'Checkout fix')
  await org.fill('[name=question]', 'How would you test this rollout?')
  await org.click('dialog .primary')
  await org.waitForSelector('[data-toggle]')
  const student = await register('Priya', false)
  await student.click('nav a[href="#industry"]')
  await student.click('.ticket footer a')
  await student.fill(
    '.editor textarea',
    'function checkout(cart){return ' + answers.checkout + '}',
  )
  await student.click('#run')
  await student.click('.success')
  async function submit(message) {
    await student.click('[data-submit]')
    await student.fill('[name=explanation]', message)
    await student.click('dialog .primary')
    await student.waitForSelector('.ticket small:text("Pending")')
  }
  await submit('Monitor checkout errors.')
  await org.click('#refresh')
  await org
    .locator('.metrics a[href="#candidates/pending"] strong')
    .filter({ hasText: '1' })
    .waitFor()
  await org.click('.metrics a[href="#candidates/pending"]')
  await org.waitForSelector('[data-review]')
  assert.equal(
    await org.inputValue('[aria-label="Filter by status"]'),
    'Pending',
  )
  await org.click('nav a[href="#candidates"]')
  await org.waitForSelector('[data-review]')
  assert.equal(await org.locator('.ticket h2').innerText(), 'Priya · #2')
  const outsider = await register('Other', true)
  const call = async (p, action, data) =>
    await p.request.post(base + 'api/' + action, { data })
  const other = await (await call(outsider, 'board', { uid: 3 })).json()
  assert.deepEqual(other, { briefs: [], entries: [] })
  assert.equal(
    (
      await call(outsider, 'review', {
        uid: 3,
        id: 1,
        revision: 1,
        status: 'Reviewed',
        feedback: 'no',
      })
    ).status(),
    403,
  )
  assert.equal((await call(student, 'publish', { uid: 2 })).status(), 403)
  const data = await (await call(org, 'board', { uid: 1 })).json()
  assert.ok(!('learning' in data.entries[0]))
  async function review(status, feedback) {
    await org.click('[data-review]')
    await org.selectOption('[name=status]', status)
    await org.fill('[name=feedback]', feedback)
    await org.click('dialog .primary')
    await org.locator('.ticket small').filter({ hasText: status }).waitFor()
  }
  await review('Changes requested', 'Include an edge case.')
  await student.click('#refresh')
  await student.getByText('Include an edge case.').waitFor()
  await submit('Test empty carts and multiple quantities.')
  await org.click('#refresh')
  await org.getByText(/v2/).waitFor()
  await org.getByText('Compare with v1').click()
  await org.getByText('Monitor checkout errors.').waitFor()
  await review('Shortlisted', 'Good test coverage.')
  await org.click('nav a[href="#shortlist"]')
  await org.waitForSelector('.ticket')
  await student.reload()
  await student.getByText('Good test coverage.').waitFor()
  await student.click('nav a[href="#progress"]')
  await student.getByText(/1 run · 6\/6 checks/).waitFor()
  for (const p of [org, student]) {
    for (const width of [320, 390, 768, 1440]) {
      await p.setViewportSize({ width, height: 900 })
      assert.ok(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        p.url() + ' ' + width,
      )
      if (process.env.SCREENSHOTS && p === org) {
        await p.waitForTimeout(650)
        await p.screenshot({ path: 'previewOrg' + width + '.png' })
      }
    }
    await p.setViewportSize({ width: 390, height: 844 })
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
    if (process.env.SCREENSHOTS)
      await p.screenshot({
        path: p === org ? 'previewCompany.png' : 'previewStudent.png',
      })
  }
  await student.click('#profile')
  await student.click('#logout')
  await student.click('#login')
  await student.fill('[name=email]', 'Priya@example.test')
  await student.fill('[name=password]', 'local-test-password')
  await student.click('dialog .primary')
  await student.waitForSelector('.streak')
  await student.click('nav a[href="#progress"]')
  await student.getByText(/1 run · 6\/6 checks/).waitFor()
})
