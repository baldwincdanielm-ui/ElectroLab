const test = require('node:test')
const assert = require('node:assert/strict')
const EL = require('../src/solver')
const { sweep, step } = require('../src/analysis')
const near = (x, y, tol = 1e-9) => assert(Math.abs(x - y) < tol, `${x} vs ${y}`)
function setup(params = {}) {
  const d = EL.example('pwm')
  Object.assign(d.parts[0], params)
  return d
}
test('PWM keeps exact levels, duty and total RMS including unresolved harmonics', () => {
  for (const duty of [1, 12.5, 40, 50, 99]) {
    const r = EL.solve(setup({ duty })),
      m = EL.measure(r, 'signals', 0)
    const q = duty / 100
    near(m.dc, 5 * q)
    near(m.ac, 5 * Math.sqrt(q * (1 - q)))
    near(m.rms, 5 * Math.sqrt(q))
    near(EL.reading(r, 'signals', 0), m.rms)
    near(EL.sample(r, 0, 0), 5)
    near(EL.sample(r, 0, q / 1000), 0)
    near(EL.sample(r, 0, 0.001), 5)
    near(EL.measure(r, 'signals', 1).dc, m.dc)
  }
})
test('RC output follows the periodic exponential, with a finite band near edges', () => {
  const r = EL.solve(setup())
  const decay = (t) => Math.exp(-t / 220)
  const hi = (5 * (1 - decay(400))) / (1 - decay(1000)),
    lo = hi * decay(600)
  near(EL.sample(r, 1, 0), lo, 0.012)
  near(EL.sample(r, 1, 0.0004), hi, 0.012)
  near(EL.sample(r, 1, 0.0002), 5 - (5 - lo) * decay(200), 0.001)
  near(EL.sample(r, 1, 0.0007), hi * decay(300), 0.001)
  const v = EL.measure(r, 'volts', 'F1:0', 'C1:0')
  near(v.rms, EL.measure(r, 'currents', 'R1').rms * 1000)
  near(EL.supplied(r, 'F1'), v.rms ** 2 / 1000)
})
test('Spectrum keeps the null fifth harmonic, signed phase and RC transfer', () => {
  const r = EL.solve(setup()),
    a = EL.spectrum(r, 0),
    b = EL.spectrum(r, 1)
  assert.equal(a.length, 128)
  assert.deepEqual(a[0], [0, 2, ''])
  assert.deepEqual(a[5], [5000, 0, ''])
  near(a[1][1], (10 * Math.sin(0.4 * Math.PI)) / (Math.SQRT2 * Math.PI))
  near(a[1][2], 18)
  for (const [f, v] of a) near(b[f / 1000][1], v / Math.hypot(1, 2 * Math.PI * f * 0.00022))
})
test('Sine, square and triangle waves use the same peak-to-peak scale, bias and phase', () => {
  for (const [shape, divisor] of [
    ['sine', 2],
    ['square', 1],
    ['triangle', 3],
  ]) {
    const r = EL.solve(setup({ shape, phase: 90, offset: -1 }))
    near(EL.sample(r, 0, 0), 1.5)
    near(EL.sample(r, 0, 0.0005), -3.5)
    near(EL.measure(r, 'signals', 0).rms, Math.sqrt(1 + 6.25 / divisor))
    near(EL.measure(r, 'signals', 0).dc, -1)
    if (shape === 'triangle') near(EL.sample(r, 0, 0.000125), 0.25)
  }
})
test('Generator with another AC source combines equal frequencies and preserves unrelated lines', () => {
  const d = setup({ f: 0.1 })
  d.parts.push({ id: 'V1', type: 'AC', value: 1, x: 1, y: 2, rot: 1, f: 0.3, phase: 90 })
  d.wires[0] = ['V1:0', 'R1:0']
  d.wires.push(['F1:0', 'V1:1'])
  d.probes[1] = 'V1:0'
  const r = EL.solve(d)
  assert.equal(r.tones.filter((t) => Math.abs(t.f - 0.3) < 1e-10).length, 1)
  near(EL.sample(r, 1, 0), 6)
  d.parts.at(-1).f = 0.35
  const mixed = EL.solve(d)
  assert(EL.spectrum(mixed, 1).some(([f]) => f === 0.35))
  near(EL.sample(mixed, 1, 0), 6)
})
test('Digital meter reads signed DC and test-source equivalent resistance', () => {
  const d = EL.example('dc'),
    r = EL.solve(d),
    orig = structuredClone(d)
  near(EL.measure(r, 'volts', 'G1:0', 'R1:1').dc, -6)
  near(EL.measure(r, 'currents', 'R1').dc, 0.003)
  near(EL.resistance(d, 'R1:1', 'G1:0'), 2000 / 3)
  near(EL.resistance(d, 'V1:0', 'G1:0'), 0)
  near(EL.resistance(setup(), 'C1:0', 'G1:0'), 1000)
  assert.deepEqual(d, orig)
})
test('Sweeps use the fundamental, steps use half Vpp and neither changes the circuit', () => {
  const d = setup(),
    original = structuredClone(d)
  const row = sweep(d, 100, 10000).find((row) => row[0] === 1000)
  near(row[3], (10 * Math.sin(0.4 * Math.PI)) / Math.PI)
  near(row[4], row[3] / Math.hypot(1, 2 * Math.PI * 0.22))
  const [, x, y] = step(d, 0.0011).at(-1)
  near(x, 2.5)
  near(y, 2.5 * (1 - Math.exp(-5)), 0.00001)
  assert.deepEqual(d, original)
})
test('Generator validation, missing probes and non-sinusoidal source limit', () => {
  for (const params of [
    { shape: 'other' },
    { duty: 0 },
    { duty: 100 },
    { offset: Infinity },
    { phase: -361 },
    { f: 0 },
  ]) {
    assert.throws(() => EL.solve(setup(params)), /range/)
  }
  const d = setup()
  d.probes = [null, null]
  const r = EL.solve(d)
  assert.deepEqual(EL.spectrum(r, 1), [])
  assert.equal(EL.measure(r, 'signals', 0), null)
  d.parts.push({ ...d.parts[0], id: 'F2' })
  assert.throws(() => EL.solve(d), /oneGenerator/)
})
