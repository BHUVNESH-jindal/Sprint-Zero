import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import { labs } from '../labs.js'
import { check, role, parse, task, code, text } from './shared.js'
import { judge } from './judge.js'

export async function progress(db, student) {
  const done = {},
    runs = {}
  const rows = await db.all(
    `SELECT DISTINCT ON(task) task,passed,total,created,
    count(*) OVER (PARTITION BY task) AS attempts,
    min(created) FILTER(WHERE passed=total) OVER (PARTITION BY task) AS completed
    FROM attempts WHERE student=$1 ORDER BY task,id DESC`,
    student,
  )
  for (const row of rows) {
    if (row.completed) done[row.task] = +new Date(row.completed)
    runs[row.task] = {
      passed: row.passed,
      total: row.total,
      time: +new Date(row.created),
      attempts: Number(row.attempts),
    }
  }
  return { runs, done }
}
export function practice(api, db) {
  api.post('/run', role('student'), async (req, res) => {
    const input = parse(req, { task, code })
    const score = await judge(input.task, input.code)
    await db.all(
      'INSERT INTO attempts(student,task,passed,total) VALUES($1,$2,$3,$4)',
      req.user.id,
      input.task,
      score.passed,
      score.total,
    )
    res.json({ ...score, learning: await progress(db, req.user.id) })
  })
  api.post('/save', role('student'), async (req, res) => {
    const { learning } = parse(req, {
      learning: z.strictObject({
        name: text(24),
        goal: z.number().int().min(1).max(labs.length),
        drafts: z.partialRecord(task, z.string().max(30000)),
      }),
    })
    await db.all(
      'UPDATE users SET name=$1,learning=$2 WHERE id=$3',
      learning.name,
      JSON.stringify({ goal: learning.goal, drafts: learning.drafts }),
      req.user.id,
    )
    res.json({ ok: true })
  })
}
export function judgingLimits(api) {
  api.use(
    ['/run', '/submit', '/preview'],
    rateLimit({
      limit: 35,
      windowMs: 60000,
      handler: (req, res) =>
        res.status(429).json({ error: 'Too many runs. Wait a minute.' }),
    }),
  )
  api.post('/preview', async (req, res) => {
    const input = parse(req, { task, code })
    res.json(await judge(input.task, input.code))
  })
}
export async function report(tx, student, current, score, share) {
  const result = { task: current, passed: score.passed, total: score.total }
  const categories = {
    debugging: ['refund', 'checkout', 'search'],
    testing: ['shipping'],
    explanation: ['review'],
  }
  const rows = share
    ? await tx.all(
        'SELECT task, max(passed*1.0/total) AS ratio FROM attempts WHERE student=$1 GROUP BY task',
        student,
      )
    : []
  for (const [category, ids] of Object.entries(categories)) {
    const evidence = rows
      .filter((r) => ids.includes(r.task) && r.task !== current)
      .map((r) => ({ task: r.task, score: Math.round(Number(r.ratio) * 100) }))
    if (ids.includes(current))
      evidence.push({
        task: current,
        score: Math.round((100 * score.passed) / score.total),
      })
    result[category] = {
      evidence,
      score: evidence.length
        ? Math.round(
            evidence.reduce((n, r) => n + r.score, 0) / evidence.length,
          )
        : null,
    }
  }
  return result
}
