const test = require('node:test')
const assert = require('node:assert/strict')
const Three = require('../src/three.js')
const { add, mag, phase, mul } = require('../src/solver.js')
const near = (a, b) => assert(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(b)), a + ' != ' + b)
test('380 V 30 ohm balanced Y/Delta ratio, branch and line reference angles', () => {
  const s = Three.preset()
  const yn = Three.solve(s)
  near(mag(yn.neutral), 0)
  near(mag(yn.volts[0]), 380 / Math.sqrt(3))
  near(mag(yn.lineI[0]), 380 / Math.sqrt(3) / 30)
  near(yn.p, 380 ** 2 / 30)
  near(yn.pf, 1)
  const y = Three.solve({ ...s, wiring: 'y' })
  near(mag(y.shift), 0)
  near(y.p, yn.p)
  const delta = Three.solve({ ...s, wiring: 'delta' })
  near(phase(delta.volts[0]), 30)
  near(phase(delta.lineI[0]), 0)
  near(mag(delta.currents[0]), 380 / 30)
  near(mag(delta.lineI[0]), 3 * mag(yn.lineI[0]))
  near(delta.p, 3 * yn.p)
})
test('Floating unequal star: KCL and measured neutral displacement', () => {
  const s = Three.preset('unequal')
  const four = Three.solve(s)
  near(mag(four.shift), 0)
  const y = Three.solve({ ...s, wiring: 'y' })
  near(mag(y.lineI.reduce(add)), 0)
  const expected = ((380 / Math.sqrt(3)) * Math.sqrt(13)) / 11
  near(mag(y.shift), expected)
  near(mag(four.neutral), (expected * 11) / 180)
  assert(mag(y.volts[0]) < mag(four.volts[0]) && mag(y.volts[2]) > mag(four.volts[2]))
})
test('One open phase: two resistors in series across a line pair', () => {
  const s = Three.preset('unequal')
  s.wiring = 'y'
  s.loads[2].open = true
  const r = Three.solve(s)
  near(mag(r.lineI[0]), 380 / 90)
  near(mag(r.volts[1]), (380 * 2) / 3)
  near(mag(r.currents[2]), 0)
  near(r.p, 380 ** 2 / 90)
})
test('Inductive lag, capacitive lead, sequence reversal and frequency', () => {
  const s = Three.preset('inductive')
  const lag = Three.solve(s)
  assert(lag.q > 0 && phase(lag.lineI[0]) < 0)
  near(lag.pf, 30 / Math.hypot(30, 2 * Math.PI * 50 * 0.08))
  assert(Three.solve({ ...s, hz: 60 }).p < lag.p)
  const lead = Three.solve(Three.preset('capacitive'))
  assert(lead.q < 0 && phase(lead.lineI[0]) > 0)
  const rev = Three.solve({ ...s, seq: 'ACB' })
  near(phase(rev.lines[0]), -30)
  near(phase(rev.supply[1]), 120)
  near(rev.p, lag.p)
})
test('Complex power at the source equals total load power for asymmetric RLC in all topologies', () => {
  for (const wiring of Three.connections)
    for (const seq of ['ABC', 'ACB']) {
      const s = { ...Three.preset('unequal'), seq, wiring }
      s.loads[0].l = 55
      s.loads[2].c = 27
      const before = structuredClone(s)
      const r = Three.solve(s)
      const [p, q] = r.lineI.map(([a, b], i) => mul(r.supply[i], [a, -b])).reduce(add)
      near(p, r.p)
      near(q, r.q)
      if (wiring !== 'yn') near(mag(r.lineI.reduce(add)), 0)
      assert.deepEqual(s, before)
    }
})
test('No arbitrary floating potential, zero impedance, malformed data or non-finite input', () => {
  const s = Three.preset()
  for (const p of s.loads) p.open = true
  assert.equal(Three.solve(s).pf, null)
  assert.throws(() => Three.solve({ ...s, wiring: 'y' }), /phaseFloating/)
  s.loads[0].open = false
  s.loads[0].r = 0
  assert.throws(() => Three.solve(s), /phaseShort/)
  for (const invalid of [
    { seq: 'AB' },
    { wiring: 'X' },
    { line: 0 },
    { hz: Infinity },
    { loads: [1, 2] },
  ])
    assert.throws(() => Three.solve({ ...s, ...invalid }), /phaseRange/)
})
