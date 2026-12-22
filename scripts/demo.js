import { createApp } from '../server.js'
import { chromium } from 'playwright-core'
import { mkdir, writeFile } from 'node:fs/promises'
import { once } from 'node:events'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { execFileSync } from 'node:child_process'

await mkdir('docs', { recursive: true })
await mkdir('.demo', { recursive: true })
const { app, db } = await createApp({ memory: true, url: '' })
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch({ channel: 'chrome' })
let frame = 0
const captions = []
async function shot(p, title, words, save) {
  frame++
  await p.evaluate(() => document.fonts.ready)
  if (save) await p.screenshot({ path: 'docs/' + save + '.png' })
  await p.evaluate(
    ({ frame, title, words }) => {
      const el = document.createElement('div')
      el.id = 'caption'
      el.style.cssText =
        'position:fixed;bottom:0;left:0;right:0;background:#151632;color:white;padding:18px 64px;z-index:99999;box-shadow:0 -4px 22px #17193022'
      el.innerHTML =
        '<div style="color:#b4aaff;font-weight:700;font-size:15px;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:7px">SprintZero · ' +
        String(frame).padStart(2, '0') +
        ' / 20 &nbsp; / &nbsp; ' +
        title +
        '</div><div style="font-size:22px;line-height:1.4">' +
        words +
        '</div><div style="background:#9284ff;height:4px;position:absolute;left:0;bottom:0;width:' +
        frame * 5 +
        '%"></div>'
      document.body.append(el)
    },
    { frame, title, words },
  )
  await p.screenshot({ path: '.demo/' + frame + '.png' })
  await p.evaluate(() => document.getElementById('caption').remove())
  captions.push(words)
  console.log(frame, title)
}
async function account(role, name) {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  const r = await p.request.post(base + '/api/register', {
    data: {
      email: role + '@example.test',
      name,
      password: 'local-demo-user',
      role,
    },
  })
  if (!r.ok()) throw Error('Demo registration failed')
  await p.goto(base)
  await p.waitForSelector('main')
  return p
}
async function go(p, route, selector) {
  await p.goto(base + '/#' + route)
  await p.waitForSelector(selector)
}
async function solve(p, code) {
  await p.fill('.editor textarea', code)
  await p.click('#run')
  await p.waitForSelector('.success')
}
try {
  const p = await account('student', 'Maya'),
    org = await account('company', 'Northwind Studio')
  await shot(
    p,
    'The challenge',
    'A graduate knows JavaScript. Can they investigate a real incident and explain their fix?',
    'dashboard',
  )
  await org.click('#publish')
  await org.fill('[name=title]', 'Retail release · incorrect totals')
  await org.fill(
    '[name=question]',
    'Customers see incorrect totals on mixed baskets. How would you check your fix before the sale?',
  )
  await shot(
    org,
    'Company workspace',
    'A hiring team pairs a coding task with a question about a real release decision.',
  )
  await org.click('dialog .primary')
  await org.waitForSelector('.ticket')
  await shot(
    org,
    'Open brief',
    'The team publishes the brief. Only students who choose to submit will appear in its inbox.',
  )
  await go(p, 'industry', '.ticket')
  await shot(
    p,
    'Student workspace',
    'Maya reads the brief. Practice attempts and drafts stay private.',
  )
  await p.click('.ticket footer a')
  await p.waitForSelector('.editor')
  await shot(
    p,
    'Investigate',
    'The checkout function returns a single price. What happens when quantities change?',
  )
  await p.click('#run')
  await p.waitForSelector('.fail')
  await p.evaluate(() => scrollTo(0, 220))
  await shot(
    p,
    'Reproduce',
    'The server compares each output with an expected result. Public examples show the mismatch.',
  )
  await solve(
    p,
    'function checkout(cart) {\n  let total = 0;\n  for (const item of cart) {\n    total += item.price * item.quantity;\n  }\n  return total;\n}',
  )
  await p.evaluate(() => scrollTo(0, 0))
  await shot(
    p,
    'Verify',
    'The fix passes public and private cases. Only server-judged runs update account progress.',
  )
  await go(p, 'labs', '.filters')
  await p.getByText('Simulations', { exact: true }).click()
  await shot(
    p,
    'Four simulations',
    'Workplace labs cover incident investigation, retries, test design and code review.',
  )
  await go(p, 'task/refund', '.file')
  await p.click('[data-index="1"]')
  await shot(
    p,
    'Trace an incident',
    'Maya follows a refund through two source files and compares the ledger with incident logs.',
    'incident',
  )
  await go(p, 'task/retry', '.brief')
  await shot(
    p,
    'Handle failures',
    'A simulated carrier rejects requests. Students decide when to retry and when to stop.',
  )
  await go(p, 'task/shipping', '.brief')
  await solve(
    p,
    'function cases() {\n  return [\n    [0, true, 750],\n    [5000, true, 250],\n    [4999, false, 500]\n  ];\n}',
  )
  await shot(
    p,
    'Test design',
    'These test cases catch four faulty calculators, including a boundary error at 5,000 cents.',
  )
  await go(p, 'task/review', '.brief')
  await solve(
    p,
    'function review() {\n  return [\n    [2, "negative order", "require positive"],\n    [3, "last unit blocked", "allow equality"],\n    [4, "stock inflated", "subtract quantity"]\n  ];\n}',
  )
  await shot(
    p,
    'Review a change',
    'Maya connects each defective line to its impact and a repair. This is a structured explanation score.',
  )
  await go(p, 'progress', '.records')
  await p.evaluate(() => scrollTo(0, 460))
  await shot(
    p,
    'Private progress',
    'Maya sees her attempts, latest results and next practice task. The company cannot browse this history.',
  )
  await go(p, 'industry', '[data-submit]')
  await p.click('[data-submit]')
  await p.fill(
    '[name=explanation]',
    'I accumulate the price of every unit. I would check baskets with several different products.',
  )
  await p.check('[name=share]')
  await shot(
    p,
    'Explicit sharing',
    'She chooses to share additional skill scores. The server rechecks her exact submission.',
  )
  await p.click('dialog .primary')
  await p.waitForSelector('.ticket small:text("Pending")')
  await go(org, 'candidates', '[data-review]')
  await org.evaluate(() => scrollTo(0, 320))
  await shot(
    org,
    'Evidence report',
    'The reviewer sees three separate scores. A human still needs to assess the written response.',
    'report',
  )
  await org.click('[data-review]')
  await org.fill(
    '[name=feedback]',
    'Good diagnosis. Please include a concrete regression case with an expected total.',
  )
  await shot(
    org,
    'Request changes',
    'The reviewer asks for a concrete regression case before making a hiring decision.',
  )
  await org.click('dialog .primary')
  await org
    .getByText('Changes requested', { exact: true })
    .last()
    .waitFor({ state: 'attached' })
  await p.reload()
  await p.waitForSelector('.ticket > aside')
  await p.evaluate(() => scrollTo(0, 280))
  await shot(
    p,
    'Feedback',
    'The student sees a specific next step and can revise the answer while the brief is open.',
  )
  await p.click('[data-submit]')
  await p.fill(
    '[name=explanation]',
    'I accumulate price times quantity. Two items at 200 cents and one at 350 must total 750. I would also check an empty cart and a zero-quantity item before release.',
  )
  await p.check('[name=share]')
  await p.click('dialog .primary')
  await p.waitForSelector('.ticket small:text("Pending")')
  await org.reload()
  await org.getByText('Compare with v1').click()
  await org.evaluate(() => scrollTo(0, 590))
  await shot(
    org,
    'Compare revisions',
    'The first answer and feedback are preserved. The reviewer can inspect what changed.',
  )
  await org.click('[data-review]')
  await org.selectOption('[name=status]', 'Shortlisted')
  await org.fill(
    '[name=feedback]',
    'The new example covers both quantity and accumulation. Let’s discuss rollout monitoring.',
  )
  await org.click('dialog .primary')
  await org.waitForSelector('.ticket small:text("Shortlisted")')
  await go(org, 'shortlist', '[data-review]')
  await shot(
    org,
    'Shortlist',
    'The company shortlists this submission after reviewing the work and the revision.',
  )
  await p.reload()
  await p.waitForSelector('.ticket > aside')
  await p.evaluate(() => scrollTo(0, 300))
  await shot(
    p,
    'The outcome',
    'Maya can show how she diagnosed a problem, tested her reasoning and responded to feedback.',
  )
  if (frame !== 20) throw Error('Expected 20 scenes')
} finally {
  await browser.close()
  server.close()
  await db.close()
}
await writeFile(
  'docs/transcript.md',
  '# SprintZero demo\n\n' +
    captions
      .map(
        (c, i) =>
          Math.floor(i / 10) +
          ':' +
          String((i * 6) % 60).padStart(2, '0') +
          ' — ' +
          c,
      )
      .join('\n\n'),
)
execFileSync(
  ffmpeg.path,
  [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '1/6',
    '-start_number',
    '1',
    '-i',
    '.demo/%d.png',
    '-vf',
    'fps=12,tpad=stop_mode=clone:stop_duration=6',
    '-vframes',
    '1440',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-threads',
    '2',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    'docs/SprintZero.mp4',
  ],
  { stdio: 'inherit' },
)
