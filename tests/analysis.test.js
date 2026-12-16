const test = require('node:test')
const assert = require('node:assert/strict')
const { example } = require('../src/solver.js')
const { step, sweep, csv } = require('../src/analysis.js')
const close = (actual, target, tol = 1e-8) =>
  assert(Math.abs(actual - target) < tol, `${actual} vs ${target}`)

for (const key of ['lp', 'hp']) {
  test(key + ' log sweep: full curve, exact cutoff, immutable input', () => {
    const d = example(key),
      original = structuredClone(d)
    const fc = 1 / (2 * Math.PI * 1e-4)
    const rows = sweep(d, 0.1, 1e6, [fc])
    assert.equal(rows[0][0], 0.1)
    assert.equal(rows.at(-1)[0], 1e6)
    assert(rows.some((row) => row[0] === fc))
    assert(rows.some((row) => row[0] === 1000))
    let last = 0
    for (const [f, db, phase, x, y] of rows) {
      assert(f > last)
      last = f
      const s = f / fc
      const gain = (key === 'lp' ? 1 : s) / Math.hypot(s, 1)
      close(x, 5)
      close(y, 5 * gain)
      close(db, 20 * Math.log10(gain))
      close(phase, (key === 'lp' ? 0 : 90) - (Math.atan(s) * 180) / Math.PI)
    }
    assert.deepEqual(d, original)
  })
  test(key + ' step vs exponential over five time constants', () => {
    const d = example(key),
      original = structuredClone(d)
    const rows = step(d, 5e-4)
    assert.equal(rows.length, 501)
    for (const [t, x, y] of rows) {
      const decay = Math.exp(-t / 1e-4)
      close(x, 5)
      close(y, 5 * (key === 'lp' ? 1 - decay : decay), 0.00003)
    }
    assert.deepEqual(d, original)
  })
}
test('Series RL: zero initial current, correct polarity with reversed coil pins', () => {
  const d = example('lp')
  Object.assign(d.parts[2], { type: 'L', value: 0.01 })
  d.parts[0].type = 'DC'
  d.wires = d.wires.map((w) => w.map((p) => (p === 'C1:0' ? 'C1:1' : p === 'C1:1' ? 'C1:0' : p)))
  d.probes[1] = 'C1:1'
  for (const [t, x, y] of step(d, 5e-5)) {
    close(x, 5)
    close(y, 5 * Math.exp(-t / 1e-5), 0.00003)
  }
})
test('RLC: damped step and resonance differ from an RC pole', () => {
  const d = example('rlc')
  const w = 5000 * Math.sqrt(3)
  const rows = step(d, 0.001)
  for (const [t, , y] of rows) {
    close(y, 5 * (1 - Math.exp(-5000 * t) * (Math.cos(w * t) + Math.sin(w * t) / Math.sqrt(3))), 0.00015)
  }
  const f0 = 1e4 / (2 * Math.PI)
  const [, db, phase] = sweep(d, 10, 1e5, [f0]).find((r) => r[0] === f0)
  close(db, 0)
  close(phase, -90)
})
test('Custom loaded RC network, moving probes and nonzero final load current', () => {
  const d = example('lp')
  d.parts.push({ ...d.parts[1], id: 'R2', x: 5 })
  d.wires.push(['R2:0', 'C1:0'], ['R2:1', 'G1:0'])
  d.probes = ['R2:0', 'G1:0']
  for (const [t, x, y] of step(d, 0.00025)) {
    close(x, 2.5 * (1 - Math.exp(-t / 5e-5)), 0.00002)
    close(y, 0)
  }
})
test('Source between two nodes and ideal switch states', () => {
  const d = example('switch')
  d.parts.at(-1).closed = false
  close(step(d, 1)[1][2], 9)
  d.parts.at(-1).closed = true
  close(step(d, 1)[1][2], 6)
  const split = example('dc')
  split.wires = [
    ['V1:0', 'R1:0'],
    ['V1:1', 'R2:1'],
    ['R2:0', 'G1:0'],
    ['R1:1', 'G1:0'],
  ]
  split.probes = ['V1:0', 'V1:1']
  const [, x, y] = step(split, 1).at(-1)
  close(x, 3)
  close(y, -6)
})
test('Reject invalid range, missing probes, grounded reference and incompatible initial state', () => {
  const d = example('lp')
  for (const time of [-1, 0, NaN, Infinity, 1e7]) assert.throws(() => step(d, time), /duration/)
  for (const band of [
    [0, 1],
    [1, 1],
    [10, 1],
    [1, 1e7],
    [NaN, 1],
  ])
    assert.throws(() => sweep(d, ...band), /band/)
  assert.throws(() => sweep(example('dc'), 1, 10), /needAC/)
  d.probes[0] = null
  assert.throws(() => step(d, 1), /needProbes/)
  d.probes[0] = 'G1:0'
  assert.throws(() => sweep(d, 1, 10), /noGain/)
  d.wires.push(['V1:0', 'C1:0'])
  assert.throws(() => step(d, 1e-3), /initial/)
})
test('CSV contains SI values and blank undefined cells', () => {
  assert.equal(csv('step', [[0, 5, 0]]), 'time_s,ch1_V,ch2_V\r\n0,5,0\r\n')
  assert(csv('sweep', [[1, null, null, 5, 0]]).endsWith('\r\n1,,,5,0\r\n'))
})
