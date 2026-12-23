// Each check pairs the function arguments with the expected return value.
export const labs = [
  {
    id: 'checkout',
    title: 'Fix the checkout bug',
    icon: 'Bug',
    color: 'red',
    type: 'Debugging',
    minutes: 15,
    description:
      'Customers are being charged the wrong amount. Debug the cart logic and make every test pass.',
    spec: 'Return the total in cents for every item in the cart. Each price is for one unit. An empty cart should cost zero.',
    starter: `function checkout(cart) {
  let total = 0;
  for (const item of cart) {
    total = item.price;
  }
  return total;
}`,
    hint: 'Track the running total after each iteration. Multiply the unit price by the quantity before adding it.',
    tests: [
      [[[{ price: 500, quantity: 1 }]], 500],
      [[[{ price: 200, quantity: 3 }]], 600],
      [
        [
          [
            { price: 200, quantity: 2 },
            { price: 350, quantity: 1 },
          ],
        ],
        750,
      ],
      [[[]], 0],
    ],
  },
  {
    id: 'signup',
    title: 'Validate a signup form',
    icon: 'ShieldCheck',
    color: 'violet',
    type: 'Form validation',
    minutes: 20,
    description:
      'Catch invalid emails and weak passwords before users create an account.',
    spec: 'Return true only when the email has exactly one @, a nonempty name, a domain with at least two nonempty dot-separated parts, and no whitespace. Require at least 8 password characters including a digit.',
    starter: `function validate(email, password) {
  // Check both fields
  return true;
}`,
    hint: 'Split the email at @, then split the domain at dots. Use /\\d/.test(password) to check for a digit.',
    tests: [
      [['sam@dev.io', 'abcd1234'], true],
      [['sam@dev', 'abcd1234'], false],
      [['sam@dev.io', 'password'], false],
      [['sam@dev.io', 'abc1'], false],
      [['a@@b.co', 'abcd1234'], false],
      [['a @b.co', 'abcd1234'], false],
      [['a@b..co', 'abcd1234'], false],
      [['@b.co', 'abcd1234'], false],
      [['a@b.co.uk', '1longword'], true],
    ],
  },
  {
    id: 'inventory',
    title: 'Filter product inventory',
    icon: 'Boxes',
    color: 'teal',
    type: 'Data handling',
    minutes: 15,
    description:
      'Show shoppers only the products in stock and within their budget.',
    spec: 'Return the names of products with stock greater than zero and a price at or below the budget. Preserve the original order.',
    starter: `function available(products, budget) {
  return products.map(p => p.name);
}`,
    hint: 'Use filter before map. Both the stock and price conditions must hold.',
    tests: [
      [[[{ name: 'Pen', price: 3, stock: 0 }], 5], []],
      [
        [
          [
            { name: 'Bag', price: 30, stock: 2 },
            { name: 'Pad', price: 5, stock: 1 },
          ],
          5,
        ],
        ['Pad'],
      ],
      [[[], 0], []],
      [
        [
          [
            { name: 'Tea', price: 2, stock: 1 },
            { name: 'Cup', price: 4, stock: 6 },
          ],
          8,
        ],
        ['Tea', 'Cup'],
      ],
    ],
  },
  {
    id: 'api',
    title: 'Handle API errors',
    icon: 'Unplug',
    color: 'orange',
    type: 'API integration',
    minutes: 25,
    medium: true,
    description:
      'Keep a user dashboard working when its API returns unexpected responses.',
    spec: 'Given a response object or null, return "Sign in" for status 401. For a 2xx status return data.name if it is a nonempty string. Return "Unavailable" in every other case.',
    starter: `function displayName(response) {
  return response.data.name;
}`,
    hint: 'Check for a missing response first. Optional chaining can safely read data?.name.',
    tests: [
      [[{ status: 200, data: { name: 'Jo' } }], 'Jo'],
      [[null], 'Unavailable'],
      [[{ status: 401 }], 'Sign in'],
      [[{ status: 503, data: { name: 'Old' } }], 'Unavailable'],
      [[{ status: 204 }], 'Unavailable'],
      [[{ status: 201, data: { name: 'Ali' } }], 'Ali'],
      [[{ status: 200, data: { name: 3 } }], 'Unavailable'],
    ],
  },
  {
    id: 'duplicates',
    title: 'Remove duplicate signups',
    icon: 'Users',
    color: 'teal',
    type: 'Data handling',
    minutes: 20,
    description: 'Clean a newsletter list so every subscriber gets one email.',
    spec: 'Trim surrounding spaces, convert emails to lowercase, skip blanks and remove duplicates. Keep the first occurrence of each address in order.',
    starter: `function clean(emails) {
  return emails;
}`,
    hint: 'A Set keeps unique values in insertion order. Convert it back to an array.',
    tests: [
      [[[' B@a.io ', 'b@a.io', 'a@b.io']], ['b@a.io', 'a@b.io']],
      [[[' ', '']], []],
      [[[]], []],
      [[['a', 'b', 'a']], ['a', 'b']],
    ],
  },
  {
    id: 'search',
    title: 'Repair the search bar',
    icon: 'Search',
    color: 'violet',
    type: 'Debugging',
    minutes: 15,
    description:
      'Make search results consistent across capitalization and extra spaces.',
    spec: 'Return all names containing the query, ignoring case and trimming the query. Return all names for a blank query. Keep original spelling and order.',
    starter: `function search(names, query) {
  return names.filter(name => name === query);
}`,
    hint: 'Use includes on lowercase copies while filtering the original names.',
    tests: [
      [
        [['Ada', 'Adam', 'Grace'], ' ad '],
        ['Ada', 'Adam'],
      ],
      [[['Jo'], ''], ['Jo']],
      [[['Jane'], 'NE'], ['Jane']],
      [[['Bo'], 'x'], []],
    ],
  },
]

export const project = {
  id: 'dispatch',
  title: 'Build a support ticket queue',
  icon: 'Layers',
  color: 'violet',
  type: 'Project',
  minutes: 45,
  medium: true,
  description:
    'Build the logic that decides which customer support tickets an agent sees next.',
  spec: 'Return up to limit open ticket IDs. Skip closed tickets, put urgent tickets ahead of normal ones, and show the oldest first within each priority. A smaller created value means an older ticket. The limit is a nonnegative integer.',
  starter: `function queue(tickets, limit) {
  // 1. Select open tickets
  // 2. Rank by urgency, then creation time
  // 3. Limit the queue and return IDs
  return [];
}`,
  hint: 'Filter first. In your sort comparator, compare urgency as numbers in descending order, then created in ascending order. Slice before mapping to IDs.',
  tests: [],
}
const a = { id: 1, closed: false, urgent: false, created: 1 },
  b = { ...a, id: 2, urgent: true, created: 3 },
  c = { ...b, id: 3, created: 2 },
  d = { ...b, id: 4, closed: true }
project.tests = [
  [[[a, d], 3], [1]],
  [
    [[a, b], 2],
    [2, 1],
  ],
  [
    [[b, c], 2],
    [3, 2],
  ],
  [
    [[b, d, a, c], 2],
    [3, 2],
  ],
  [[[a], 0], []],
  [[[], 4], []],
]
labs.push(
  {
    id: 'refund',
    title: 'Trace a refund incident',
    icon: 'Bug',
    color: 'red',
    type: 'Incident debugging',
    minutes: 35,
    medium: true,
    description:
      'Investigate an over-refund across the payment and ledger modules.',
    spec: 'The entry point refund(order) returns cents. Subtract the discount once from price × quantity, floor at zero and cap the refund at paid cents. Both files share one scope. Preserve both function names.',
    evidence:
      'incident.log\n09:13 payment captured 450 cents\n09:14 refund request price=200 qty=3 discount=50\n09:14 ledger requested 150 cents, expected 450\n09:15 alert refund above capture on split payments',
    files: ['payments.js', 'ledger.js'],
    starter: `function refund(order) {
  return Math.max(net(order), order.paid);
}
// file: ledger.js
function net(order) {
  return order.price - order.discount;
}`,
    hint: 'Trace the quantity through net. Check both a partial capture and a discount larger than the subtotal.',
    tests: [
      [[{ price: 200, qty: 3, discount: 50, paid: 450 }], 450],
      [[{ price: 200, qty: 3, discount: 50, paid: 600 }], 550],
    ],
  },
  {
    id: 'retry',
    title: 'Recover a flaky shipment API',
    icon: 'Unplug',
    color: 'orange',
    type: 'Async reliability',
    minutes: 30,
    medium: true,
    description:
      'Handle a failing carrier service without retrying permanent errors.',
    spec: 'Implement async load(request). Await request() and return its body on 2xx. Retry rejected promises and 5xx responses up to three calls total. Stop on any other status. Return null on failure. Tests compare [result, call count]. A null fixture simulates a rejection.',
    starter: `async function load(request) {
  const response = await request();
  return response.body;
}`,
    hint: 'Keep the try/catch inside a bounded loop. A non-retryable response should exit immediately.',
    tests: [
      [[[503, 200]], ['parcel', 2]],
      [[[404, 200]], [null, 1]],
      [[[null, 502, 502]], [null, 3]],
    ],
  },
  {
    id: 'shipping',
    title: 'Write regression tests',
    icon: 'ShieldCheck',
    color: 'teal',
    type: 'Mutation testing',
    minutes: 25,
    medium: true,
    description:
      'Design tests that catch faulty versions of a delivery fee calculator.',
    spec: 'Return 1–8 [subtotal, express, expectedFee] rows from cases(). Use integer cents from 0 to 100000 and a boolean flag. Shipping costs 500 below 5000, otherwise zero. Express always adds 250. All rows must be correct. Your score counts faulty implementations detected out of four.',
    starter: 'function cases() {\n  return [[1000, false, 500]];\n}',
    hint: 'Try values below, at and above the threshold. Exercise both delivery methods.',
    tests: [],
  },
  {
    id: 'review',
    title: 'Review a stock reservation PR',
    icon: 'Search',
    color: 'violet',
    type: 'Code review',
    minutes: 25,
    medium: true,
    description:
      'Review a pull request before a warehouse rollout. Link defects to customer impact and repairs.',
    spec: 'Return exactly three [line, impact, fix] findings from review(). Lines are numbers. Choose impact from "negative order", "last unit blocked", "stock inflated", "double charge", "wrong currency". Choose fix from "require positive", "allow equality", "subtract quantity", "round price", "add tax". Each correct line with its causal explanation and fix earns one point.',
    evidence:
      'PR #82  reserve.js\nContract: integer inputs. Reject non-positive quantities and requests above stock. Return remaining stock or null.\n1 function reserve(stock, qty) {\n2   if (qty === 0) return null;\n3   if (qty >= stock) return null;\n4   return stock + qty;\n5 }',
    starter: 'function review() {\n  return [];\n}',
    hint: 'Trace an order of -1, an exact sellout and an ordinary purchase.',
    tests: [],
  },
)
export const simulations = labs.slice(6)

function lesson(
  id,
  title,
  type,
  minutes,
  description,
  spec,
  signature,
  hint,
  tests,
  concept,
) {
  return {
    id,
    title,
    type,
    minutes,
    description,
    spec,
    starter: 'function ' + signature + ' {\n  return null;\n}',
    hint,
    tests,
    concept,
    medium: minutes >= 20,
    icon: minutes >= 20 ? 'Layers' : 'CodeXml',
    color: minutes >= 20 ? 'violet' : 'teal',
  }
}

export const lessons = [
  lesson(
    'pages',
    'Repair the product pager',
    'Pagination',
    12,
    'The second page repeats the last item on page one.',
    'Return the items on a one-based page of size positive integer size. Return [] for a non-integer page, a page below 1 or a page beyond the list. Keep the order.',
    'pageOf(items, page, size)',
    'Draw the index ranges for pages one and two with size 3.',
    [
      [
        [[1, 2, 3, 4, 5], 2, 2],
        [3, 4],
      ],
      [[['a', 'b', 'c'], 2, 2], ['c']],
      [[[1], 0, 1], []],
    ],
    'Array indices start at zero. A half-open range includes its start and excludes its end, so adjacent pages can share a boundary without sharing an item.',
  ),
  lesson(
    'defaults',
    'Respect notification settings',
    'Nullish values',
    10,
    'A settings migration turned muted alerts back on.',
    'Each input is null or an object with optional enabled (boolean) and delay (nonnegative seconds). Return [enabled, delay]. Prefer the user value, then team value, then true and 30. Only null and undefined are missing.',
    'alerts(user, team)',
    'Try a user who explicitly set both false and zero.',
    [
      [
        [
          { enabled: false, delay: 0 },
          { enabled: true, delay: 10 },
        ],
        [false, 0],
      ],
      [
        [null, { delay: 5 }],
        [true, 5],
      ],
      [
        [{}, null],
        [true, 30],
      ],
    ],
    'A falsy value can carry a real preference. Optional chaining reads through missing objects. Nullish coalescing falls back only when a value is absent.',
  ),
  lesson(
    'batches',
    'Batch export jobs',
    'Array traversal',
    15,
    'A partner accepts a limited number of records per upload.',
    'Split ids into consecutive arrays of at most limit entries. Keep duplicates and the final partial batch. Return [] for empty input or a non-positive integer limit. Inputs use integer limits.',
    'batches(ids, limit)',
    'Check that each loop advances, even for bad configuration.',
    [
      [
        [[1, 2, 3, 4, 5], 2],
        [[1, 2], [3, 4], [5]],
      ],
      [[[], 4], []],
      [[[1], 0], []],
    ],
    'Batching bounds the work in each request. An exact multiple of the batch size should end without an extra empty upload.',
  ),
  lesson(
    'logs',
    'Triage service logs',
    'Parsing',
    15,
    'Operations needs a clean list of failed request IDs.',
    'Each string should contain exactly two whitespace-separated fields, a case-sensitive ID and a three-digit HTTP status. Return IDs for 500 through 599, in input order. Ignore malformed lines. Allow surrounding whitespace.',
    'failures(lines)',
    'Check the entire status token before converting it to a number.',
    [
      [[['r1 500', 'r2 401', 'r3 503']], ['r1', 'r3']],
      [[[' a   599 ', 'b 500ms', 'c 500 extra']], ['a']],
    ],
    'Parsing has two decisions. First decide whether a record has the right shape. Then classify its contents. Reading a numeric prefix can silently accept corrupted data.',
  ),
  lesson(
    'uptime',
    'Detect a service outage',
    'State tracking',
    15,
    'A monitor should alert only after consecutive failures.',
    'Given booleans where true means healthy, return the zero-based index of the first check that completes a run of threshold consecutive failures. Return -1 if it never happens. The threshold is a positive integer.',
    'outage(checks, threshold)',
    'What should happen to the counter after a successful probe?',
    [
      [[[false, true, false, false], 2], 3],
      [[[true, true], 1], -1],
      [[[false], 1], 0],
    ],
    'A running counter summarizes a prefix of a stream. Define exactly what it means after each sample, especially when an event breaks a streak.',
  ),
  lesson(
    'events',
    'Reconcile webhook retries',
    'Idempotency',
    20,
    'Replayed events are inflating the daily balance.',
    'Each row is [eventId, signedCents]. Count only the first occurrence of each case-sensitive string ID, even if the amount changes. Return the sum in cents, or zero for no events.',
    'balance(events)',
    'Track identity separately from the running amount.',
    [
      [
        [
          [
            ['a', 50],
            ['b', -10],
            ['a', 99],
          ],
        ],
        40,
      ],
      [[[]], 0],
    ],
    'Idempotency means processing a duplicate leaves the result unchanged. In a real payment service the record of processed IDs must survive restarts.',
  ),
  lesson(
    'latency',
    'Calculate p95 latency',
    'Observability',
    20,
    'Averages hide slow requests in the performance dashboard.',
    'Return the nearest-rank 95th percentile of nonnegative integer durations. Sort ascending, take rank ceil(0.95 × count) starting at 1. Return null when empty. Keep duplicate samples.',
    'p95(samples)',
    'Check the difference between rank and index for exactly 20 requests.',
    [
      [[[10, 2, 3, 100]], 100],
      [[Array.from({ length: 20 }, (_, i) => 20 - i)], 19],
      [[[]], null],
    ],
    'Percentiles describe a distribution by rank. Numeric sorting matters because the default JavaScript ordering compares text, where 100 comes before 20.',
  ),
  lesson(
    'meetings',
    'Find calendar conflicts',
    'Intervals',
    20,
    'The calendar blocks back-to-back meetings.',
    'Return true if any two [start, end] bookings overlap. Times are integer minutes with start < end. Touching endpoints are allowed. Bookings may be unordered.',
    'conflicts(bookings)',
    'Consider ordering by start time before comparing neighbors.',
    [
      [
        [
          [
            [30, 50],
            [0, 30],
          ],
        ],
        false,
      ],
      [
        [
          [
            [60, 90],
            [5, 20],
            [10, 12],
          ],
        ],
        true,
      ],
      [[[]], false],
    ],
    'Represent bookings with an inclusive start and exclusive end. A room becomes free at the exact end time. Sorting can eliminate the need to compare every possible pair.',
  ),
  lesson(
    'cache',
    'Simulate an LRU cache',
    'Eviction policies',
    25,
    'A mobile app keeps evicting the item just opened.',
    'Process a sequence of string keys with a nonnegative integer capacity. Each access inserts or refreshes a key. Evict the least recently accessed key when over capacity. Return remaining keys from oldest to newest.',
    'recent(keys, capacity)',
    'Updating an existing Map entry does not change its insertion order.',
    [
      [
        [['a', 'b', 'a', 'c'], 2],
        ['a', 'c'],
      ],
      [[['x'], 0], []],
      [
        [['x', 'y', 'x'], 3],
        ['y', 'x'],
      ],
    ],
    'An LRU cache tracks both membership and recency. On a cache hit, membership stays the same while the eviction order can change.',
  ),
  lesson(
    'quota',
    'Enforce a rolling quota',
    'Sliding windows',
    30,
    'A burst of requests crosses a fixed minute boundary.',
    'Times are nondecreasing integer seconds. Return a boolean per request. Accept if fewer than limit earlier accepted requests remain in (time − 60, time]. Rejected requests consume no quota. Process ties in input order. Limit is a nonnegative integer.',
    'accept(times, limit)',
    'Expire accepted timestamps before checking the next request.',
    [
      [
        [[0, 59, 60, 61], 1],
        [true, false, true, false],
      ],
      [
        [[4, 4, 4, 64], 2],
        [true, true, false, true],
      ],
      [[[1], 0], [false]],
    ],
    'A rolling window moves with each event. Because input is sorted, expired entries always form a prefix. A pointer can skip that prefix without repeatedly shifting an array.',
  ),
]
labs.push(...lessons)
export const tasks = [...labs, project]
const concepts = {
  checkout:
    'Track units as well as values. A unit price is in cents per item, while the subtotal must be in cents. Trace one line with quantity three before adding up the cart.',
  signup:
    'Split a validation rule into independent predicates. Give each one a counterexample that meets every other requirement so you can tell which rule failed.',
  inventory:
    'Filtering decides which records survive. Mapping decides which fields to expose. Keep those decisions separate so the original product data stays available.',
  api: 'A successful HTTP status and a usable response body are separate conditions. Check each before showing customer data.',
  duplicates:
    'Normalize values before comparing identities. A Set preserves the order in which distinct values first appeared.',
  search:
    'Keep the display value separate from its normalized comparison value. A literal substring search treats punctuation as ordinary text.',
  refund:
    'Trace the same order through both modules. Write down the computed subtotal, discount and captured amount separately to locate the first incorrect value.',
  retry:
    'A rejected promise and a resolved error response follow different paths. Both should share one attempt budget. Retrying a permanent failure wastes that budget.',
  shipping:
    'Mutation testing evaluates the tests themselves. A useful case gives a different result on a faulty implementation than on the intended one.',
  review:
    'A useful review connects a specific line to a reproducible input, the effect a user sees and the smallest change that restores the contract.',
  dispatch:
    'Apply eligibility rules before ranking. Use a secondary ordering rule when priorities tie, and apply the queue limit only once the order is known.',
}
for (const t of tasks) t.concept ??= concepts[t.id]
