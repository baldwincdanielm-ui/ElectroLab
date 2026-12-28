const test = require('node:test')
const assert = require('node:assert/strict')
const el = require('../src/solver')
const { simulate, step, sweep, csv } = require('../src/analysis')
const { terminal } = require('../src/editor')
const near = (x, y, eps = 1e-8) => assert(Math.abs(x - y) < eps, `${x} vs ${y}`)
test('Discharged RC: pulse edges preserve capacitor voltage, input is right-continuous', () => {
  const d = el.example('pwm'),
    original = structuredClone(d),
    z = simulate(d, 0.001)
  const { rows } = z.transient
  const high = 5 * (1 - Math.exp(-400 / 220))
  near(el.sample(z, 1, 0), 0)
  near(el.sample(z, 1, 0.0004), high, 0.00001)
  near(el.sample(z, 1, 0.001), high * Math.exp(-600 / 220), 0.00001)
  near(el.sample(z, 0, 0.0004), 0)
  const pair = rows.filter((r) => Math.abs(r[0] - 0.0004) < 1e-14)
  assert.deepEqual(
    pair.map((r) => r[1]),
    [5, 0],
  )
  near(pair[0][2], pair[1][2])
  near(el.measure(z, 'signals', 0).dc, 2)
  near(el.reading(z, 'signals', 0), Math.sqrt(10))
  near(el.measure(z, 'volts', 'F1:0', 'C1:0').rms, 1000 * el.reading(z, 'currents', 'R1'))
  assert.deepEqual(d, original)
})
test('Time-weighted current RMS includes narrow turn-on spikes between grid points', () => {
  for (const c of [1e-8, 1e-9, 1e-10]) {
    const d = el.example('pwm')
    d.parts[2].value = c
    const z = simulate(d)
    const rms = 0.005 * Math.sqrt((1000 * c) / 0.001)
    near(el.reading(z, 'currents', 'R1'), rms, rms * 0.0005)
    near(el.supplied(z, 'F1'), (25 * c) / 0.001, ((25 * c) / 0.001) * 0.001)
  }
})
test('RL current starts at zero, follows the exponential and stays continuous across a falling edge', () => {
  const d = el.example('pwm')
  Object.assign(d.parts[2], { type: 'L', value: 0.1 })
  const z = simulate(d, 0.001)
  const i = z.transient.rows.findIndex((row) => row[0] === 0.0004)
  near(z.currents.C1[0], 0)
  near(z.currents.C1[i], 0.005 * (1 - Math.exp(-4)), 2e-8)
  near(z.currents.C1[i], z.currents.C1[i + 1])
  near(z.signals[1][i] - z.signals[1][i + 1], 5)
})
test('Diode turn-on and reverse blocking agree with Kirchhoff laws at every recorded sample', () => {
  const d = el.example('diode'),
    z = simulate(d)
  assert.equal(z.transient.states.D1[0], 0)
  near(el.sample(z, 1, 0.005), 7.76386, 0.0001)
  near(el.sample(z, 1, 0.015), 3.40974, 0.0001)
  for (const [i, [t, vin, vout]] of z.transient.rows.entries()) {
    const current = z.currents.D1[i],
      drop = z.differences.D1[i]
    near(vin, 10 * Math.sin(100 * Math.PI * t))
    near(current, z.currents.C1[i] + vout / 1000)
    near(vin - vout, current * 100 + drop)
    near(current, z.transient.states.D1[i] ? drop - 0.7 : drop / 1e10)
  }
  assert.throws(() => el.solve(d), /transientOnly/)
  assert.throws(() => step(d, 0.1), /transientOnly/)
  assert.throws(() => sweep(d, 10, 200), /transientOnly/)
})
test('Reverse diode into a resistive load blocks the positive half-cycle', () => {
  const d = el.example('diode')
  d.parts = d.parts.filter((p) => p.type !== 'C')
  d.wires = d.wires
    .filter((w) => w.every((k) => !k.startsWith('C1')))
    .map((w) => w.map((k) => (k === 'D1:0' ? 'D1:1' : k === 'D1:1' ? 'D1:0' : k)))
  const z = simulate(d)
  near(el.sample(z, 1, 0.005), 0, 2e-6)
  near(el.sample(z, 1, 0.015), (-9.3 * 1000) / 1101)
})
test('PWM dimmer: LED mean, gate geometry, threshold and transistor channel', () => {
  const d = el.example('dimmer'),
    m = d.parts.find((p) => p.type === 'M')
  assert.deepEqual(terminal(d, 'M1:2'), [7, 0])
  assert.deepEqual(el.pins(m), ['M1:0', 'M1:1', 'M1:2'])
  const ion = 3 / 340.1
  for (const duty of [1, 40, 63.25, 99]) {
    Object.assign(d.parts[0], { duty, phase: -27 })
    const z = simulate(d)
    near(el.measure(z, 'currents', 'E1').dc, (ion * duty) / 100)
    near(el.reading(z, 'currents', 'M1'), ion * Math.sqrt(duty / 100))
    assert.deepEqual(z.transient.states.E1, z.transient.states.M1)
  }
  m.value = 6
  near(el.measure(simulate(d), 'currents', 'E1').dc, 0)
})
test('Transient CSV exports raw time, voltage, current and state with both sides of the edge', () => {
  const z = simulate(el.example('dimmer'))
  const lines = csv('transient', z.transient.rows, z).trim().split('\r\n')
  assert.equal(lines[0], 'time_s,ch1_V,ch2_V,E1_V,E1_A,E1_on,M1_V,M1_A,M1_on')
  const edge = lines.filter((s) => s.startsWith('0.0004,'))
  assert.deepEqual(
    edge.map((line) => line.split(',').at(-1)),
    ['1', '0'],
  )
})
test('Two waveform generators preserve bias, phase, frequency and independent pulse edges', () => {
  const d = el.example('mix')
  Object.assign(d.parts[0], { type: 'F', shape: 'square', offset: 1, duty: 30, phase: 90 })
  Object.assign(d.parts[2], { type: 'F', shape: 'triangle', offset: -1, duty: 50, phase: -90, f: 500 })
  assert(el.needsTransient(d))
  const z = simulate(d)
  for (const t of [0, 0.0002, 0.0008, 0.001, 0.0021]) {
    const a = el.generator(d.parts[0], t),
      b = el.generator(d.parts[2], t)
    near(el.sample(z, 1, t), (a + b) / 3)
  }
})
test('Parallel capacitors share charge, current sources and ammeters retain orientation', () => {
  const d = el.example('parallel')
  const c = d.parts.find((p) => p.type === 'C')
  d.parts.push({ ...c, id: 'C2', x: 12 })
  d.wires.push(['C2:0', 'C1:0'], ['C2:1', 'C1:1'])
  const z = simulate(d)
  for (const i of [0, 15, 165, 590]) {
    near(z.currents.C1[i], z.currents.C2[i])
    near(z.currents.A1[i], -z.currents.J1[i])
    near(z.currents.A1[i], 2 * z.currents.C1[i] + z.currents.R1[i])
  }
})
test('Reject invalid windows, singular ideal initial conditions and bad device parameters', () => {
  const d = el.example('diode')
  assert.throws(() => simulate(d, NaN), /duration/)
  assert.throws(() => simulate(d, 0), /duration/)
  assert.throws(() => simulate(d, 1), /tooLong/)
  d.parts[2].value = -0.1
  assert.throws(() => simulate(d), /range/)
  const short = el.example('pwm')
  short.wires.push(['F1:0', 'C1:0'])
  assert.throws(() => simulate(short), /initial/)
})
