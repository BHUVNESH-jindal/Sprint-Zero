import { randomBytes, createHash, timingSafeEqual, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
import { z } from 'zod'
import { rateLimit } from 'express-rate-limit'
import nodemailer from 'nodemailer'
import { check, text, parse } from './shared.js'
import { progress } from './practice.js'

const derive = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const password = z.string().min(8).max(128)
const email = z.string().trim().toLowerCase().max(254).email()
const cookies = {
  httpOnly: true,
  sameSite: 'strict',
  path: '/api',
  secure: process.env.NODE_ENV === 'production',
}
const authFields = { email, password }

async function sendReset(address, value) {
  if (!process.env.SMTP_URL) throw Error('Mail unavailable')
  const mail = nodemailer.createTransport(process.env.SMTP_URL)
  await mail.sendMail({
    from: process.env.MAIL_FROM,
    to: address,
    subject: 'Reset your SprintZero password',
    text:
      'Open this link within 15 minutes to change your password. Ignore it if you did not request a change.\n' +
      process.env.PUBLIC_ORIGIN +
      '/#reset/' +
      value,
  })
}

export function accounts(api, db, deliver = sendReset) {
  api.use(
    ['/login', '/register', '/forgot', '/reset', '/backup'],
    rateLimit({
      windowMs: 60000,
      limit: 15,
      handler: (req, res) =>
        res.status(429).json({ error: 'Please wait a minute.' }),
    }),
  )
  api.post('/recovery-options', (req, res) =>
    res.json({
      email: Boolean(
        process.env.SMTP_URL &&
        process.env.MAIL_FROM &&
        process.env.PUBLIC_ORIGIN,
      ),
    }),
  )
  api.use(async (req, res, next) => {
    const sid = req.headers.cookie?.match(/(?:^|; *)sz=([a-f0-9]{64})/)?.[1]
    req.sid = digest(sid || '')
    if (sid)
      req.user = await db.one(
        'SELECT u.id,u.name,u.role,u.learning FROM users u JOIN sessions s ON s.uid=u.id WHERE sid=$1 AND expires>now()',
        req.sid,
      )
    next()
  })
  api.post(['/register', '/login'], async (req, res) => {
    const signup = req.path === '/register'
    const input = parse(
      req,
      signup
        ? {
            ...authFields,
            name: text(24),
            role: z.enum(['student', 'company']),
          }
        : authFields,
    )
    const existing = await db.one(
      'SELECT id,salt,hash FROM users WHERE email=$1',
      input.email,
    )
    const salt = existing?.salt || token()
    const hash = await derive(input.password, salt, 64)
    const sid = token()
    await db.transaction(async (tx) => {
      let user = existing
      if (signup) {
        user = await tx.one(
          'INSERT INTO users(email,name,role,salt,hash) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id',
          input.email,
          input.name,
          input.role,
          salt,
          hash,
        )
        check(user, 'Email already registered. Sign in instead.')
      } else {
        check(
          user && timingSafeEqual(user.hash, hash),
          'Incorrect email or password.',
          401,
        )
        check(
          await tx.one(
            'SELECT id FROM users WHERE id=$1 AND salt=$2 FOR UPDATE',
            user.id,
            salt,
          ),
          'Please sign in again.',
          401,
        )
      }
      await tx.all(
        'DELETE FROM sessions WHERE sid=$1 OR expires<=now()',
        req.sid,
      )
      await tx.all(
        "INSERT INTO sessions VALUES($1,$2,now()+interval '7 days')",
        digest(sid),
        user.id,
      )
    })
    res.cookie('sz', sid, { ...cookies, maxAge: 604800000 }).json({ ok: true })
  })
  api.post('/forgot', async (req, res) => {
    const input = parse(req, { email })
    check(
      deliver !== sendReset ||
        (process.env.SMTP_URL &&
          process.env.MAIL_FROM &&
          process.env.PUBLIC_ORIGIN),
      'Email recovery is not configured on this server.',
      503,
    )
    res.json({ ok: true })
    try {
      const value = token()
      const row = await db.one(
        "INSERT INTO resets SELECT $1,id,now()+interval '15 minutes' FROM users WHERE email=$2 ON CONFLICT(uid) DO UPDATE SET digest=excluded.digest,expires=excluded.expires RETURNING uid",
        digest(value),
        input.email,
      )
      if (row) await deliver(input.email, value)
    } catch {
      console.error('Recovery delivery failed')
    }
  })
  api.post('/reset', async (req, res) => {
    const input = parse(req, {
      token: z.string().regex(/^[a-f0-9]{64}$/),
      password,
    })
    const salt = token(),
      hash = await derive(input.password, salt, 64)
    await db.transaction(async (tx) => {
      const row = await tx.one(
        'SELECT id AS uid FROM users WHERE recovery=$1 OR id IN (SELECT uid FROM resets WHERE digest=$1 AND expires>now()) FOR UPDATE',
        digest(input.token),
      )
      check(row, 'This link has expired or was already used.')
      const emailToken = await tx.one(
        'DELETE FROM resets WHERE uid=$1 AND digest=$2 AND expires>now() RETURNING uid',
        row.uid,
        digest(input.token),
      )
      check(
        emailToken ||
          (await tx.one(
            'SELECT id FROM users WHERE id=$1 AND recovery=$2',
            row.uid,
            digest(input.token),
          )),
        'This code has expired or was already used.',
      )
      await tx.all(
        'UPDATE users SET salt=$1,hash=$2,recovery=NULL WHERE id=$3',
        salt,
        hash,
        row.uid,
      )
      await tx.all('DELETE FROM resets WHERE uid=$1', row.uid)
      await tx.all('DELETE FROM sessions WHERE uid=$1', row.uid)
    })
    res.json({ ok: true })
  })
  api.post('/logout', async (req, res) => {
    await db.all('DELETE FROM sessions WHERE sid=$1', req.sid)
    res.clearCookie('sz', cookies).json({})
  })
  api.post('/me', async (req, res) => {
    const u = req.user
    if (u?.role === 'student')
      Object.assign(u.learning, await progress(db, u.id))
    res.json(u || null)
  })
  api.use((req, res, next) => {
    check(
      req.user && req.user.id === req.body.uid,
      'Account changed. Please sign in again.',
      401,
    )
    next()
  })
  api.post('/backup', async (req, res) => {
    const input = parse(req, { password })
    const user = await db.one(
      'SELECT salt,hash FROM users WHERE id=$1',
      req.user.id,
    )
    const hash = await derive(input.password, user.salt, 64)
    check(timingSafeEqual(user.hash, hash), 'Incorrect password.', 401)
    const backup = token()
    check(
      await db.one(
        'UPDATE users SET recovery=$1 WHERE id=$2 AND salt=$3 RETURNING id',
        digest(backup),
        req.user.id,
        user.salt,
      ),
      'Please sign in again.',
      401,
    )
    res.json({ backup })
  })
}
