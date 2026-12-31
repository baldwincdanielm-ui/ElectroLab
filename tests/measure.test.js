const test = require('node:test')
const assert = require('node:assert/strict')
const el = require('../src/solver')
const { simulate } = require('../src/analysis')
const m = require('../src/measure')(el)

function near(x, y, tolerance = 1e-9) {
  assert.ok(Number.isFinite(x) && Math.abs(x - y) < tolerance, `${x} vs ${y}`)
}

test('DC divider: 3 V across 1 kΩ, 9 mW absorbed, source delivers 27 mW', () => {
  const r = el.solve(el.example('dc'))
  const { times, series } = m.capture(r, 0.01)
  const stats = m.stats(times, series('differences', 'R1'))
  near(stats.rms, 3)
  near(stats.pp, 0)
  assert.equal(stats.hz, null)
  near(m.power(r, 'R1').p, 0.009)
  near(m.power(r, 'V1').p, -0.027)
  near(m.power(r, 'V1').pf, -1)
  assert.equal(m.power(r, 'G1'), null)
})

test('Potentiometer probe uses the 5 kΩ upper segment only', () => {
  const d = el.example('pot')
  const pot = d.parts.find((p) => p.type === 'P')
  near(m.power(el.solve(d), pot.id, pot).p, 0.005)
  pot.tap = 100
  assert.equal(m.power(el.solve(d), pot.id, pot), null)
})

test('RLC: complex power obeys passive sign and power balance at 1 kHz', () => {
  const r = el.solve(el.example('rlc'))
  const w = 2 * Math.PI * 1000
  const xl = w * 0.01,
    xc = 1 / (w * 1e-6)
  const i2 = 12.5 / (100 ** 2 + (xl - xc) ** 2)
  near(m.power(r, 'R1').p, 100 * i2)
  near(m.power(r, 'L1').q, xl * i2)
  near(m.power(r, 'C1').q, -xc * i2)
  near(m.power(r, 'V1').s, Math.sqrt(12.5 * i2))
  for (const field of ['p', 'q'])
    near(
      ['V1', 'R1', 'L1', 'C1'].reduce((sum, id) => sum + m.power(r, id)[field], 0),
      0,
    )
})

test('Probe sampling, linear superposition and native transient switching times across all labs', () => {
  for (const key of el.cases) {
    const d = el.example(key)
    const r = el.needsTransient(d) ? simulate(d) : el.solve(d)
    const { times, series } = m.capture(r, r.f ? 3 / r.f : 0.01)
    for (const [ch, pin] of d.probes.entries()) {
      const v = series('volts', pin)
      for (let j = 0; j < times.length; j += 47)
        near(m.at(times, v, times[j]), el.sample(r, ch, times[j]), 1e-7)
    }
  }
})

test('PWM: time-weighted RMS, 1% and 99% duty pulses and harmonic current reconstruction', () => {
  for (const duty of [1, 40, 99]) {
    const d = el.example('pwm')
    d.parts[0].duty = duty
    const r = el.solve(d)
    const { times, series } = m.capture(r, 0.003)
    const v = series('volts', 'F1:0'),
      i = series('currents', 'R1')
    const out = series('volts', 'C1:0')
    const s = m.stats(times, v)
    near(s.pp, 5)
    near(s.rms, 5 * Math.sqrt(duty / 100), 1e-6)
    near(s.hz, 1000, 1e-4)
    near(s.duty, duty, 1e-5)
    near(m.power(r, 'R1').pf, 1)
    near(m.power(r, 'R1').q, 0)
    for (let j = 0; j < v.length; j += 37) near(i[j], (v[j] - out[j]) / 1000)
  }
})

test('Transient pulse: equal-time edges, right continuity, trigger and mean power', () => {
  const r = simulate(el.example('dimmer'))
  const { times, series } = m.capture(r)
  const v = series('volts', 'F1:0')
  const t = m.edges(times, v, 2.5, false)[0]
  near(m.at(times, v, t), 0)
  near(m.at(times, v, t - 1e-9), 5)
  near(m.stats(times, v).duty, 40)
  const i = m.stats(times, series('currents', 'R1'))
  near(m.power(r, 'R1').p, 330 * i.rms ** 2)
  assert.equal(m.power(r, 'R1').q, null)
})

test('Insufficient cycles, no trigger and too large a time base', () => {
  const times = [0, 0.1, 0.2],
    values = [0, 1, 2]
  near(m.edges(times, values, 0.5, true)[0], 0.05)
  assert.deepEqual(m.edges(times, values, 10, false), [])
  assert.equal(m.stats(times, values).duty, null)
  assert.throws(() => m.capture(el.solve(el.example('lp')), 100), /tooLong/)
})
