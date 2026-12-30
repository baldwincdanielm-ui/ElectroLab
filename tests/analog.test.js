const test = require('node:test')
const assert = require('node:assert/strict')
const el = require('../src/solver')
const { simulate, sweep, step, csv } = require('../src/analysis')
const { terminal } = require('../src/editor')
const near = (actual, expected, tolerance = 1e-8) =>
  assert(Math.abs(actual - expected) <= tolerance, `${actual} vs ${expected} ± ${tolerance}`)

test('Common emitter: bias, phase, collector KCL and saturation at high β', () => {
  const d = el.example('emitter')
  const z = simulate(d)
  for (const [i, input] of z.signals[0].entries()) {
    // V and A. Allow 10 µV for base leakage amplified by β and collector resistance.
    const baseCurrent = (input - 0.65) / (49000 + 1000)
    near(z.signals[1][i], 12 - 1000 * 100 * baseCurrent, 1e-5)
    near(z.currents.R2[i], z.currents.Q1[i], 1e-12)
    assert.equal(z.transient.states.Q1[i], 1)
  }
  d.parts.find((p) => p.id === 'Q1').value = 300
  const clipped = simulate(d)
  near(Math.min(...clipped.signals[1]), (12 * 10) / 1010)
  assert(clipped.transient.states.Q1.includes(2))
  // Emitter degeneration must suppress saturation even at high gain.
  d.parts.push({ ...d.parts[1], id: 'R3', value: 1000 })
  d.wires.find(([pin]) => pin === 'Q1:1')[1] = 'R3:0'
  d.wires.push(['R3:1', 'G1:0'])
  d.parts.find((p) => p.id === 'Q1').value = 999
  const loaded = simulate(d)
  assert(loaded.transient.states.Q1.every((v) => v === 1))
  near(loaded.currents.R3[0], loaded.currents.R1[0] + loaded.currents.Q1[0], 1e-12)
})

test('PNP high-side switch: emitter-referenced drive, current sign and base limiting', () => {
  const d = el.example('highside')
  const z = simulate(d)
  assert.equal(z.transient.states.T1[0], 0)
  near(z.signals[1][0], 0, 1e-6)
  near(el.sample(z, 1, 0.0005), (5 * 1000) / 1010)
  assert(z.transient.states.T1.includes(2))
  d.parts[1].value = 100000
  const active = simulate(d)
  near(el.sample(active, 1, 0.0005), (5 - 0.65) * 100 * 1000 / 101000, 1e-5)
  assert(active.transient.states.T1.includes(1))
  near(Math.min(...active.currents.T1), -Math.max(...active.currents.R2), 1e-12)
})

test('Op amp feedback gain, polarity, ground reference, output KCL and recovery from both rails', () => {
  for (const [key, gain] of [['inverting', -4.7], ['noninverting', 5.7]]) {
    const d = el.example(key)
    const z = simulate(d)
    for (const [i, v] of z.signals[0].entries()) {
      near(z.signals[1][i], gain * v, 0.0004) // V, finite open-loop gain and 1 Ω output
      near(z.differences.O1[i], z.signals[1][i])
      near(z.currents.O1[i], z.currents.R2[i], 1e-10)
    }
    d.parts.find((p) => p.type === 'O').value = 2
    const clipped = simulate(d)
    assert.deepEqual(new Set(clipped.transient.states.O1), new Set([0, 1, 2]))
    for (const [i, region] of clipped.transient.states.O1.entries()) {
      if (region) near(clipped.signals[1][i] - clipped.currents.O1[i], region === 1 ? 2 : -2)
    }
    near(clipped.signals[1].at(-1), 0)
  }
})

test('Zener shunt regulation: breakdown, loss of regulation, forward orientation', () => {
  const d = el.example('zener')
  const z = simulate(d)
  const regulated = (9 / 330 + 5.1 / 5) / (1 / 330 + 1 / 1000 + 1 / 5)
  near(z.signals[1][0], regulated)
  near(z.currents.Z1[0], (5.1 - regulated) / 5)
  assert.equal(z.transient.states.Z1[0], 2)
  d.parts[0].value = 5
  const off = simulate(d)
  near(off.signals[1][0], 5000 / 1330, 1e-6)
  assert.equal(off.transient.states.Z1[0], 0)
  d.parts[2].rot = 1
  d.wires[2][1] = 'Z1:0'
  d.wires[5][0] = 'Z1:1'
  const forward = simulate(d)
  near(forward.signals[1][0], (5 / 330 + 0.7) / (1 / 330 + 1 / 1000 + 1))
  assert.equal(forward.transient.states.Z1[0], 1)
})

test('Complementary MOS switches alternate on both sides of every edge', () => {
  const z = simulate(el.example('inverter'))
  for (const [i, u] of z.signals[0].entries()) {
    near(z.signals[1][i], 5 - u)
    assert.equal(z.transient.states.H1[i], 1 - z.transient.states.M1[i])
    near(z.currents.H1[i], -z.currents.M1[i])
  }
})

test('New parts survive JSON, reject out-of-range values and retain CSV state meanings', () => {
  for (const key of ['emitter', 'highside', 'inverting', 'noninverting', 'zener', 'inverter']) {
    const d = el.validate(JSON.parse(JSON.stringify(el.example(key))))
    assert(el.needsTransient(d))
    assert.throws(() => sweep(d, 10, 10000), /transientOnly/)
    assert.throws(() => step(d, 0.001), /transientOnly/)
    const z = simulate(d)
    const [headers, row] = csv('transient', z.transient.rows, z).split('\r\n')
    for (const p of d.parts.filter(el.semiconductor)) {
      const column = p.id + (['H', 'M'].includes(p.type) ? '_on' : '_region')
      const index = headers.split(',').indexOf(column)
      assert.equal(Number(row.split(',')[index]), z.transient.states[p.id][0])
      const value = p.value
      p.value = 0
      assert.throws(() => el.validate(d), /range/)
      p.value = value
    }
  }
})

test('Op amp terminals match the symbol through four rotations', () => {
  const d = el.example('inverting')
  const op = d.parts.find((p) => p.type === 'O')
  for (const rot of [0, 1, 2, 3]) {
    op.rot = rot
    const pins = el.pins(op).map((pin) => terminal(d, pin))
    assert.equal(new Set(pins.map(String)).size, 3)
    assert.deepEqual(pins[0], [[5, 0], [3, 2], [1, 0], [3, -2]][rot])
    assert.deepEqual(pins[1], [[1, -1], [4, -2], [5, 1], [2, 2]][rot])
    assert.deepEqual(pins[2], [[1, 1], [2, -2], [5, -1], [4, 2]][rot])
  }
})
