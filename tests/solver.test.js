const test = require('node:test')
const assert = require('node:assert/strict')
const { example, solve, mag, phase, validate } = require('../src/solver.js')
function near(actual, expected, epsilon = 1e-8) {
  assert.ok(
    Math.abs(actual - expected) <= epsilon * Math.max(1, Math.abs(expected)),
    actual + ' != ' + expected,
  )
}
test('DC divider: 9 V, 1k and 2k, 3 mA, 6 V', () => {
  let d = example('dc'),
    s = solve(d)
  near(s.signals[1][0], 6)
  near(s.currents.R1[0], 0.003)
  near(s.currents.V1[0], -0.003)
  d.probes = ['R2:1', 'R1:0']
  near(solve(d).signals[0][0], 0)
  near(solve(d).signals[1][0], 9)
})
test('Switch changes DC node potential and current', () => {
  let d = example('switch')
  near(solve(d).signals[1][0], 6)
  d.parts.at(-1).closed = false
  near(solve(d).signals[1][0], 9)
  near(mag(solve(d).currents.R2), 0)
})
for (const kind of ['lp', 'hp'])
  test(kind + ' transfer function (amplitude and phase)', () => {
    let d = example(kind)
    for (let f of [0.1, 100, 1000, 1 / (2 * Math.PI * 1e-4), 1e5, 1e6]) {
      d.parts[0].f = f
      const z = solve(d).signals[1],
        w = f * Math.PI * 2 * 1e-4
      near(mag(z), (5 * (kind === 'lp' ? 1 : w)) / Math.hypot(1, w))
      near(phase(z), (kind === 'lp' ? 0 : 90) - (Math.atan(w) * 180) / Math.PI)
    }
  })
test('Series resonance: in-phase current, capacitor leads/lag relation', () => {
  let d = example('rlc')
  d.parts[0].f = 1 / (2 * Math.PI * Math.sqrt(0.01 * 1e-6))
  const s = solve(d)
  near(s.currents.R1[0], 0.05)
  near(s.currents.R1[1], 0)
  near(s.signals[1][1], -5)
  near(s.signals[1][0], 0)
})
test('DC capacitor is an open, DC inductor is a short', () => {
  let d = example('lp')
  d.parts[0].type = 'DC'
  near(solve(d).signals[1][0], 5)
  Object.assign(d.parts[2], { type: 'L', value: 0.01 })
  near(solve(d).signals[1][0], 0)
  near(solve(d).currents.R1[0], 0.005)
})
test('Parallel branch on a shared terminal and ground reference', () => {
  let d = example('dc')
  d.parts.push(
    { id: 'R3', type: 'R', value: 2000, x: 12, y: 0, rot: 1 },
    { id: 'G2', type: 'G', x: 12, y: 4, rot: 0 },
  )
  d.wires.push(['R3:0', 'R2:0'], ['R3:1', 'G2:0'])
  near(solve(d).signals[1][0], 4.5)
})
test('Floating supply relative to grounded midpoint', () => {
  let d = example('dc')
  d.wires.splice(2, 2, ['V1:1', 'R2:1'], ['G1:0', 'R1:1'])
  near(solve(d).volts['V1:1'][0], -6)
  near(solve(d).volts['V1:0'][0], 3)
})
test('Reject short, floating island, missing ground, multiple sources', () => {
  const d = example('dc')
  d.wires.push(['V1:0', 'V1:1'])
  assert.throws(() => solve(d), /short/)
  d.wires.pop()
  d.wires.splice(2)
  assert.throws(() => solve(d), /floating/)
  d.parts.pop()
  assert.throws(() => solve(d), /ground/)
  d.parts[1].type = 'AC'
  d.parts[1].f = 500
  assert.throws(() => solve(d), /source/)
})
test('Reject invalid imported files', () => {
  for (let change of [
    (d) => (d.parts[0].id = '<div>'),
    (d) => d.wires.push(['xx', 'V1:0']),
    (d) => (d.parts[1].value = 0),
    (d) => (d.probes = [null]),
    (d) => (d.parts[1].x = 900),
  ]) {
    let d = example('lp')
    change(d)
    assert.throws(() => validate(d))
  }
})
