const test = require('node:test')
const assert = require('node:assert/strict')
const { solve, example, mag, validate } = require('../src/solver.js')
const { step, sweep } = require('../src/analysis.js')
const near = (a, b, tol = 1e-8) => assert(Math.abs(a - b) < tol, a + ' != ' + b)
test('DC current source and non-loading meters in the same circuit', () => {
  const d = example('meters')
  const r = solve(d)
  near(r.currents.I1[0], -0.01)
  near(r.currents.A1[0], 0.01)
  near(r.differences.A1[0], 0)
  near(r.currents.U1[0], 0)
  near(r.differences.U1[0], 10)
  near(step(d, 1).at(-1)[2], 10)
  d.wires.push(['A1:0', 'A1:1'])
  assert.throws(() => solve(d), /floating/)
})
test('AC current source into parallel RC, sweep and zero-state charging', () => {
  const d = example('parallel'),
    r = solve(d)
  near(mag(r.signals[0]), 10 / Math.hypot(1, 0.2 * Math.PI))
  near(mag(r.currents.A1), 0.01)
  const rows = sweep(d, 100, 10000)
  near(rows[0][3], 10 / Math.hypot(1, 0.02 * Math.PI))
  near(step(d, 0.0005)[100][2], 10 * (1 - Math.exp(-1)), 0.00005)
})
test('Potentiometer wiper reaches both ends and is loaded by an external resistor', () => {
  const d = example('pot')
  for (const tap of [0, 25, 50, 75, 100]) {
    d.parts[1].tap = tap
    near(solve(d).signals[1][0], tap / 10)
    near(step(d, 1)[100][2], tap / 10)
  }
  d.parts[1].tap = 50
  d.parts[2].type = 'R'
  d.parts[2].value = 5000
  near(solve(d).signals[1][0], 10 / 3)
  near(step(d, 1)[100][2], 10 / 3)
  for (const x of [null, -1, 101, 1.5, undefined]) {
    d.parts[1].tap = x
    assert.throws(() => validate(d), /range/)
  }
})
test('Two series meters and an open current source are not confused with voltage sources', () => {
  const d = example('meters')
  d.parts.push({ ...d.parts[1], id: 'A2', x: 7 })
  d.wires[0] = ['I1:0', 'A2:0']
  d.wires.push(['A2:1', 'A1:0'])
  near(solve(d).currents.A2[0], 0.01)
  d.wires.shift()
  assert.throws(() => solve(d), /floating/)
})
