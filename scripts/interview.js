import { readFile } from 'node:fs/promises'
import { createInterface } from 'node:readline'
import { randomInt } from 'node:crypto'

const source = await readFile(new URL('../docs/interview.md', import.meta.url), 'utf8')
const bank = source.split('\n').filter(line => /^\| \d+\.\d+ /.test(line))
  .map(line => line.split('|').slice(1, 4).map(cell => cell.trim()))
const requested = process.argv[2]
const phases = Map.groupBy(bank, ([task]) => task.split('.')[0])
const selected = requested
  ? bank.filter(([task]) => task === requested)
  : [...phases.values()].map(group => group[randomInt(group.length)])

if (!selected.length) {
  console.error('Choose a task from docs/interview.md, for example 1.2.')
  process.exitCode = 1
} else {
  const input = createInterface({ input: process.stdin, output: process.stdout })
  const lines = input[Symbol.asyncIterator]()
  const revisit = []
  let score = 0
  let count = 0
  console.log('Answer aloud. Press Enter for each follow-up or type q to stop.')
  session: for (const [task, question, followUp] of selected) {
    const started = Date.now()
    for (const prompt of [question, followUp]) {
      console.log('\n' + task + '   ' + prompt)
      const line = await lines.next()
      if (line.done || line.value.trim() === 'q') break session
    }
    console.log(Math.round((Date.now() - started) / 1000) + ' seconds. Rate the pair.')
    console.log('0 missed · 1 plausible · 2 supported by a file, test or example')
    while (true) {
      const line = await lines.next()
      if (line.done || line.value.trim() === 'q') break session
      if (/^[012]$/.test(line.value.trim())) {
        const points = Number(line.value)
        if (points < 2) revisit.push(task)
        score += points
        count++
        break
      }
      console.log('Enter 0, 1 or 2.')
    }
  }
  input.close()
  console.log('Self-assessment ' + score + ' / ' + count * 2)
  if (revisit.length) console.log('Revisit ' + revisit.join(', '))
}
