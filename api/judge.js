import { Worker } from 'node:worker_threads'
import { isDeepStrictEqual } from 'node:util'
import { randomInt } from 'node:crypto'
import { tasks } from '../labs.js'

function hidden() {
  const price = randomInt(11, 999),
    qty = randomInt(2, 10)
  return {
    pages: [
      [
        [[price, qty, 0], 1, 3],
        [price, qty, 0],
      ],
      [[[1], 2, 1], []],
      [[[1, 2], 1.5, 1], []],
    ],
    defaults: [
      [
        [
          { enabled: null, delay: null },
          { enabled: false, delay: 0 },
        ],
        [false, 0],
      ],
      [
        [{ enabled: true }, { enabled: false, delay: price }],
        [true, price],
      ],
    ],
    batches: [
      [
        [[qty, price, qty, price], 2],
        [
          [qty, price],
          [qty, price],
        ],
      ],
      [[[1], -1], []],
    ],
    logs: [
      [
        [['q\t501', 'bad 0500', 'x 600', 'x 500', 'x 503', '500', '']],
        ['q', 'x', 'x'],
      ],
    ],
    uptime: [
      [[[false, false, false], 2], 1],
      [[[false, true, false], 2], -1],
      [[[], 1], -1],
    ],
    events: [
      [
        [
          [
            ['__proto__', 0],
            ['A', -price],
            ['a', qty],
            ['__proto__', 5],
          ],
        ],
        qty - price,
      ],
    ],
    latency: [
      [[[2, 10, ...Array(19).fill(3)]], 3],
      [[[0]], 0],
    ],
    meetings: [
      [
        [
          [
            [4, 9],
            [1, 20],
            [20, 30],
          ],
        ],
        true,
      ],
      [
        [
          [
            [5, 7],
            [0, 2],
            [2, 5],
          ],
        ],
        false,
      ],
    ],
    cache: [
      [
        [['__proto__', 'b', 'c', 'b', 'c', 'd'], 3],
        ['b', 'c', 'd'],
      ],
      [[[], 2], []],
    ],
    quota: [
      [
        [[1, 30, 40, 61, 89, 90], 2],
        [true, true, false, true, false, true],
      ],
      [[[], 3], []],
    ],
    checkout: [
      [
        [
          [
            { price, quantity: qty },
            { price: 75, quantity: 0 },
          ],
        ],
        price * qty,
      ],
      [[[{ price: 0, quantity: 4 }]], 0],
    ],
    signup: [
      [['dev@.co', 'word1234'], false],
      [['x@a.io', 'A1234567'], true],
      [['dev@a.co.', 'word1234'], false],
    ],
    inventory: [
      [
        [
          [
            { name: 'Gift', price: 0, stock: 1 },
            { name: 'Box', price: 0, stock: 0 },
          ],
          0,
        ],
        ['Gift'],
      ],
    ],
    api: [
      [[{ status: 299, data: { name: 'R' } }], 'R'],
      [[{ status: 300, data: { name: 'R' } }], 'Unavailable'],
      [[{ status: 200, data: { name: '' } }], 'Unavailable'],
    ],
    duplicates: [
      [[['  Z@x.co', 'a@X.co', 'z@x.co', '   ']], ['z@x.co', 'a@x.co']],
    ],
    search: [
      [
        [['Dot.', 'DOT', 'a.'], '.'],
        ['Dot.', 'a.'],
      ],
      [
        [['Red', 'Blue'], '  '],
        ['Red', 'Blue'],
      ],
    ],
    dispatch: [
      [
        [
          [
            { id: 6, closed: false, urgent: false, created: 9 },
            { id: 8, closed: false, urgent: true, created: 12 },
            { id: 3, closed: false, urgent: false, created: 1 },
          ],
          3,
        ],
        [8, 3, 6],
      ],
    ],
    refund: [
      [[{ price, qty, discount: 1, paid: price * qty }], price * qty - 1],
      [[{ price: 20, qty: 2, discount: 50, paid: 10 }], 0],
      [[{ price: 80, qty: 2, discount: 10, paid: 0 }], 0],
    ],
    retry: [
      [[[null, 200]], ['parcel', 2]],
      [[[500, 503, 201]], ['parcel', 3]],
      [[[500, 400, 200]], [null, 2]],
      [[[200]], ['parcel', 1]],
    ],
  }
}

function mutations(rows) {
  const fee = (p, x) => (p < 5000 ? 500 : 0) + (x ? 250 : 0)
  const variants = [
    (p, x) => (p <= 5000 ? 500 : 0) + (x ? 250 : 0),
    (p, x) => (p >= 5000 ? 0 : fee(p, x)),
    (p, x) => (p === 0 ? 0 : fee(p, x)),
    (p, x) => (p < 5000 && x ? 500 : fee(p, x)),
  ]
  const valid =
    Array.isArray(rows) &&
    rows.length > 0 &&
    rows.length <= 8 &&
    rows.every(
      (r) =>
        Array.isArray(r) &&
        r.length === 3 &&
        Number.isInteger(r[0]) &&
        r[0] >= 0 &&
        r[0] <= 100000 &&
        typeof r[1] === 'boolean' &&
        fee(...r) === r[2],
    )
  return variants.map((fn) => valid && rows.some(([p, x, y]) => fn(p, x) !== y))
}
function review(rows) {
  return [
    [2, 'negative order', 'require positive'],
    [3, 'last unit blocked', 'allow equality'],
    [4, 'stock inflated', 'subtract quantity'],
  ].map(
    (item) =>
      Array.isArray(rows) &&
      rows.length === 3 &&
      rows.some((row) => isDeepStrictEqual(row, item)),
  )
}

let active = 0
async function sandbox(input) {
  if (active >= 3)
    throw Object.assign(Error('Judge busy. Retry shortly.'), { status: 503 })
  active++
  let worker, timer
  try {
    worker = new Worker(new URL('./sandbox.js', import.meta.url), {
      workerData: input,
      env: {},
      resourceLimits: {
        maxOldGenerationSizeMb: 48,
        maxYoungGenerationSizeMb: 8,
      },
    })
    return await new Promise((resolve) => {
      timer = setTimeout(() => resolve({ error: 'Time limit reached.' }), 5000)
      worker.once('message', resolve)
      worker.once('error', () => resolve({ error: 'Execution failed.' }))
      worker.once('exit', () => resolve({ error: 'Runner stopped.' }))
    })
  } finally {
    clearTimeout(timer)
    await worker?.terminate()
    active--
  }
}
export async function judge(id, code) {
  const task = tasks.find((t) => t.id === id)
  const checks = [...task.tests, ...(hidden()[id] || [])]
  const inputs = checks.length ? checks.map(([args]) => args) : [[]]
  const total = id === 'shipping' ? 4 : id === 'review' ? 3 : checks.length
  const output = await sandbox({
    code,
    name: task.starter.match(/function (\w+)/)[1],
    inputs,
    asyncTask: id === 'retry',
  })
  if (output.error)
    return { error: output.error, passed: 0, total, ok: false, results: [] }
  const values = output.results
  const flags =
    id === 'shipping'
      ? mutations(values[0])
      : id === 'review'
        ? review(values[0])
        : checks.map(([, expected], i) =>
            isDeepStrictEqual(values[i], expected),
          )
  const passed = flags.filter(Boolean).length
  const results = task.tests.map((_, i) => ({
    ok: flags[i],
    value: JSON.stringify(values[i]).slice(0, 300),
  }))
  return { passed, total, ok: passed === total, results }
}
