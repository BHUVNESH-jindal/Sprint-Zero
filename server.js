import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { ZodError } from 'zod'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { accounts } from './api/accounts.js'
import { database } from './api/database.js'
import { industry } from './api/industry.js'
import { practice, judgingLimits } from './api/practice.js'
import { check } from './api/shared.js'

// Render assigns the public hostname when the service is provisioned.
if (process.env.RENDER_EXTERNAL_URL && !process.env.PUBLIC_ORIGIN) {
  process.env.PUBLIC_ORIGIN = new URL(process.env.RENDER_EXTERNAL_URL).origin
}

export async function createApp(options = {}) {
  const db = await database(options)
  const app = express(),
    api = express.Router()
  app.disable('x-powered-by')
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
    })
    if (process.env.NODE_ENV === 'production') {
      res.set('Strict-Transport-Security', 'max-age=31536000')
      check(
        req.secure || ['/health', '/ready'].includes(req.path),
        'HTTPS required.',
        403,
      )
    }
    next()
  })
  // The process only starts listening once migrations have succeeded.
  // Frequent platform probes should not keep a sleeping database awake.
  app.get('/ready', (req, res) => res.json({ ok: true }))
  app.get('/health', async (req, res) => {
    await db.one('SELECT 1')
    res.json({ ok: true })
  })
  app.use('/api', api)
  api.use(
    (req, res, next) => {
      res.set('Cache-Control', 'no-store')
      check(
        req.method === 'POST' && req.is('application/json'),
        'Expected JSON POST',
        415,
      )
      if (req.headers.origin)
        check(
          req.headers.origin ===
            (process.env.PUBLIC_ORIGIN ||
              req.protocol + '://' + req.headers.host),
          'Origin mismatch',
          403,
        )
      next()
    },
    rateLimit({
      windowMs: 60000,
      limit: 350,
      handler: (req, res) =>
        res.status(429).json({ error: 'Please wait a minute.' }),
    }),
    express.json({ limit: '1mb' }),
  )
  judgingLimits(api)
  accounts(api, db, options.deliver)
  practice(api, db)
  industry(api, db)
  api.use((req, res) => res.status(404).json({ error: 'Unknown endpoint' }))
  app.use(
    express.static(fileURLToPath(new URL('./dist/', import.meta.url)), {
      index: 'index.html',
    }),
  )
  app.use((err, req, res, next) => {
    const status = err instanceof ZodError ? 400 : err.status || 500
    if (status >= 500)
      console.error(
        JSON.stringify({
          time: new Date(),
          route: req.route?.path,
          status,
          kind: err.name,
          code: err.code,
        }),
      )
    const error =
      err instanceof ZodError
        ? 'Check the fields and try again.'
        : status >= 500
          ? 'Service unavailable. Please try again.'
          : err.type
            ? 'Invalid request body.'
            : err.message
    res.status(status).json({ error })
  })
  return { app, db }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  if (
    process.env.NODE_ENV === 'production' &&
    !process.env.PUBLIC_ORIGIN?.startsWith('https://')
  )
    throw Error('Set HTTPS PUBLIC_ORIGIN')
  const { app, db } = await createApp()
  const server = app.listen(
    Number(process.env.PORT || 4174),
    process.env.HOST || '127.0.0.1',
    () => console.log('SprintZero listening on port ' + server.address().port),
  )
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.once(signal, () => server.close(() => db.close()))
}
