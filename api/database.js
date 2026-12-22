import { readFile, readdir, mkdir } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import pg from 'pg'

function queries(client) {
  const all = async (sql, ...values) => (await client.query(sql, values)).rows
  const one = async (...args) => (await all(...args))[0]
  return { all, one }
}
export async function database({
  url = process.env.DATABASE_URL,
  memory = false,
} = {}) {
  let db
  if (url) {
    // Test environments use a unique schema and never reset existing tables.
    const schema = memory ? 'test_' + randomUUID().replaceAll('-', '') : null
    const pool = new pg.Pool({
      connectionString: url,
      max: 5,
      connectionTimeoutMillis: 15000,
      options: schema ? '--search_path=' + schema : undefined,
    })
    // Managed databases may close idle clients while scaling to zero.
    pool.on('error', (err) => {
      console.error(
        JSON.stringify({ kind: 'idle-database-client', code: err.code }),
      )
    })
    if (schema) await pool.query('CREATE SCHEMA ' + schema)
    db = {
      ...queries(pool),
      async transaction(work) {
        const client = await pool.connect()
        try {
          await client.query('BEGIN')
          const result = await work(queries(client))
          await client.query('COMMIT')
          return result
        } catch (error) {
          await client.query('ROLLBACK')
          throw error
        } finally {
          client.release()
        }
      },
      async close() {
        if (schema) await pool.query('DROP SCHEMA ' + schema + ' CASCADE')
        await pool.end()
      },
    }
  } else {
    if (process.env.NODE_ENV === 'production')
      throw Error('DATABASE_URL is required in production')
    const { PGlite } = await import('@electric-sql/pglite')
    if (!memory) await mkdir('.data', { recursive: true })
    const client = new PGlite(memory ? 'memory://' : '.data/postgres')
    db = {
      ...queries(client),
      transaction: (work) => client.transaction((tx) => work(queries(tx))),
      close: () => client.close(),
    }
  }
  await db.transaction(async (tx) => {
    if (url) await tx.all('SELECT pg_advisory_xact_lock(831947)')
    await tx.all('CREATE TABLE IF NOT EXISTS migrations(name text PRIMARY KEY)')
    const folder = new URL('../migrations/', import.meta.url)
    for (const file of (await readdir(folder))
      .filter((f) => f.endsWith('.sql'))
      .sort()) {
      if (await tx.one('SELECT name FROM migrations WHERE name=$1', file))
        continue
      const source = await readFile(new URL(file, folder), 'utf8')
      for (const sql of source.split(';').filter((line) => line.trim()))
        await tx.all(sql)
      await tx.all('INSERT INTO migrations VALUES($1)', file)
    }
  })
  return db
}
