import { z } from 'zod'
import { check, role, id, task, text, parse, code } from './shared.js'
import { judge } from './judge.js'
import { report } from './practice.js'

export function industry(api, db) {
  api.post('/board', async (req, res) => {
    const company = req.user.role === 'company'
    const visibility = company
      ? 'b.owner=$1'
      : 'b.open OR b.id IN (SELECT brief FROM submissions WHERE student=$1)'
    const briefs = await db.all(
      'SELECT b.*,u.name AS company FROM briefs b JOIN users u ON u.id=b.owner WHERE ' +
        visibility +
        ' ORDER BY b.id DESC',
      req.user.id,
    )
    const entries = await db.all(
      `SELECT s.*,u.name,
      COALESCE((SELECT json_agg(v ORDER BY v.revision DESC) FROM versions v WHERE v.submission=s.id),'[]') AS history
      FROM submissions s JOIN users u ON s.student=u.id JOIN briefs b ON b.id=s.brief
      WHERE ${company ? 'b.owner' : 's.student'}=$1 ORDER BY s.updated DESC`,
      req.user.id,
    )
    res.json({ briefs, entries })
  })
  api.post('/publish', role('company'), async (req, res) => {
    const input = parse(req, { task, title: text(80), question: text(1500) })
    const row = await db.one(
      'INSERT INTO briefs(owner,task,title,question) VALUES($1,$2,$3,$4) RETURNING id',
      req.user.id,
      input.task,
      input.title,
      input.question,
    )
    res.json(row)
  })
  api.post('/toggle', role('company'), async (req, res) => {
    const input = parse(req, { id })
    const row = await db.one(
      'UPDATE briefs SET open=NOT open WHERE id=$1 AND owner=$2 RETURNING open',
      input.id,
      req.user.id,
    )
    check(row, 'Brief unavailable', 403)
    res.json(row)
  })
  api.post('/review', role('company'), async (req, res) => {
    const input = parse(req, {
      id,
      revision: id,
      status: z.enum(['Shortlisted', 'Reviewed', 'Changes requested']),
      feedback: text(1500),
    })
    const row = await db.one(
      `UPDATE submissions SET status=$1,feedback=$2,updated=now() WHERE id=$3 AND revision=$4
      AND brief IN (SELECT id FROM briefs WHERE owner=$5) RETURNING id`,
      input.status,
      input.feedback,
      input.id,
      input.revision,
      req.user.id,
    )
    check(row, 'Submission unavailable or revised. Refresh and try again.', 403)
    res.json(row)
  })
  api.post('/submit', role('student'), async (req, res) => {
    const input = parse(req, {
      id,
      code,
      explanation: text(1500),
      share: z.boolean().default(false),
    })
    const student = req.user.id
    const brief = await db.one(
      'SELECT task FROM briefs WHERE id=$1 AND open',
      input.id,
    )
    check(brief, 'Brief unavailable.')
    const score = await judge(brief.task, input.code)
    check(
      score.ok,
      'Current code did not pass server checks. Run the task again.',
      422,
    )
    await db.transaction(async (tx) => {
      check(
        await tx.one(
          'SELECT id FROM briefs WHERE id=$1 AND open AND task=$2 FOR UPDATE',
          input.id,
          brief.task,
        ),
        'Brief closed.',
      )
      const old = await tx.one(
        'SELECT * FROM submissions WHERE brief=$1 AND student=$2 FOR UPDATE',
        input.id,
        student,
      )
      const snapshot = JSON.stringify(
        await report(tx, student, brief.task, score, input.share),
      )
      if (!old) {
        await tx.all(
          'INSERT INTO submissions(brief,student,code,explanation,report) VALUES($1,$2,$3,$4,$5)',
          input.id,
          student,
          input.code,
          input.explanation,
          snapshot,
        )
      } else {
        check(old.status === 'Changes requested', 'Already submitted.')
        check(
          old.code !== input.code || old.explanation !== input.explanation,
          'Update your code or answer before resubmitting.',
        )
        await tx.all(
          'INSERT INTO versions VALUES($1,$2,$3,$4,$5,$6)',
          old.id,
          old.revision,
          old.code,
          old.explanation,
          old.feedback,
          JSON.stringify(old.report),
        )
        await tx.all(
          "UPDATE submissions SET code=$1,explanation=$2,status='Pending',feedback='',revision=revision+1,updated=now(),report=$3 WHERE id=$4",
          input.code,
          input.explanation,
          snapshot,
          old.id,
        )
      }
    })
    res.json({ ok: true })
  })
}
