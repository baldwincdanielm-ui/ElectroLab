const test = require('node:test')
const assert = require('node:assert/strict')
const { defaults, solve } = require('../src/rectifier')
function near(a, b, eps = 1e-8) {
  assert(Math.abs(a - b) <= eps, a + ' ≠ ' + b)
}
test('Ideal diodes, resistive divider: analytical average, RMS and conduction time', () => {
  const amplitude = (12 * Math.SQRT2 * 1000) / 1002
  for (const mode of ['half', 'bridge']) {
    const m = mode === 'half' ? 1 : 2
    const z = solve({ ...defaults, mode, c: 0, vf: 0 })
    near(z.dc, (m * amplitude) / Math.PI)
    near(z.rms, (Math.sqrt(m) * amplitude) / 2)
    near(z.power, (m * amplitude ** 2) / 4000)
    near(z.duty, m / 2)
    near(z.peakI, amplitude / 1000)
    near(z.ripple, amplitude)
    assert.equal(z.rippleHz, 50 * m)
  }
})
test('The bridge loses two forward drops and the half wave loses one', () => {
  for (const mode of ['half', 'bridge']) {
    const z = solve({ ...defaults, mode, c: 0 })
    const count = mode === 'bridge' ? 2 : 1
    const d = count * defaults.vf,
      A = defaults.rms * Math.SQRT2
    const a = Math.asin(d / A)
    near(
      z.dc,
      (((count * (2 * A * Math.cos(a) - d * (Math.PI - 2 * a))) / (2 * Math.PI)) * 1000) / 1002,
    )
    near(z.duty, count * (0.5 - a / Math.PI))
    for (const p of z.samples) near(p.i * 1000, p.vout)
  }
})

// Independent time march with explicit midpoint steps from an initially empty capacitor.
// Compare the last whole source cycle, after both voltage and current have settled.
function reference(s) {
  const N = 40000,
    dt = 1 / (s.hz * N),
    cap = s.c * 1e-6
  const supply = (n) => {
    const vin = s.rms * Math.SQRT2 * Math.sin((2 * Math.PI * n) / N)
    return s.mode === 'half' ? vin - s.vf : Math.abs(vin) - 2 * s.vf
  }
  const current = (n, v) => Math.max(0, (supply(n) - v) / s.rs)
  const slope = (n, v) => (current(n, v) - v / s.r) / cap
  let v = 0,
    dc = 0,
    min = Infinity,
    max = 0,
    peak = 0
  for (let j = 0; j <= 12; j++) {
    for (let n = 0; n < N; n++) {
      if (j === 12) {
        dc += v / N
        min = Math.min(min, v)
        max = Math.max(max, v)
        peak = Math.max(peak, current(n, v))
      }
      v += dt * slope(n + 0.5, v + (dt / 2) * slope(n, v))
    }
  }
  return { dc, min, max, peak }
}
test('Capacitor filter against midpoint integration, within 2 µV and 2 µA', () => {
  for (const params of [{}, { mode: 'half' }, { r: 80, rs: 5, c: 47, hz: 60 }]) {
    const s = { ...defaults, ...params }
    const ref = reference(s),
      z = solve(s)
    for (const k of ['min', 'max', 'dc']) near(z[k], ref[k], 2e-6)
    near(z.peakI, ref.peak, 2e-6)
    near(z.rippleFactor, Math.sqrt(z.rms ** 2 - z.dc ** 2) / z.dc)
  }
})
test('Periodic waveforms, diode inequalities, extrema and strictly increasing times', () => {
  for (const mode of ['bridge', 'half']) {
    for (const opts of [
      {},
      { vf: 0 },
      { c: 0 },
      { r: 10, rs: 100, c: 0.001 },
      { r: 1e5, rs: 0.1, c: 1e4, hz: 400 },
      { r: 10, c: 1e4, hz: 10 },
    ]) {
      const s = { ...defaults, mode, ...opts }
      const { samples, ...z } = solve(s)
      assert.equal(samples[0].t, 0)
      near(samples.at(-1).t, 2 / s.hz)
      near(samples.at(-1).vout, samples[0].vout)
      near(z.max, Math.max(...samples.map((p) => p.vout)))
      near(z.min, Math.min(...samples.map((p) => p.vout)))
      near(z.peakI, Math.max(...samples.map((p) => p.i)))
      let t = -1
      for (const p of samples) {
        assert(p.t > t && p.i >= 0 && p.vout >= 0)
        t = p.t
        near(p.vin, Math.SQRT2 * s.rms * Math.sin(2 * Math.PI * s.hz * t))
        const v = mode === 'half' ? p.vin - s.vf : Math.abs(p.vin) - 2 * s.vf
        near(p.i, Math.max(0, v - p.vout) / s.rs)
      }
    }
  }
})
test('A blocked path delivers no power; invalid settings fail closed', () => {
  const z = solve({ ...defaults, rms: 1, vf: 1 })
  assert.equal(z.rippleFactor, null)
  assert.equal(z.power, 0)
  assert(z.samples.every((p) => !p.on && p.i === 0 && p.vout === 0))
  for (const v of [
    { mode: 'x' },
    { rs: 0 },
    { vf: NaN },
    { r: Infinity },
    { hz: '50' },
    { c: -1 },
    { c: 1e-7 },
    { c: 10001 },
    { rms: 0 },
  ])
    assert.throws(() => solve({ ...defaults, ...v }), /rectRange/)
})
test('Sizing uses the first passing E6 capacitor and handles both limits and missing output', () => {
  const { sizeFilter } = require('../src/rectifier')
  const choice = sizeFilter(defaults, 0.5)
  assert.equal(choice.c, 330)
  near(choice.ripple, solve({ ...defaults, c: 330 }).ripple)
  assert(solve({ ...defaults, c: 220 }).ripple > 0.5)
  assert.equal(sizeFilter(defaults, 20).c, 0)
  assert.equal(sizeFilter(defaults, 0.0001).error, 'limit')
  assert.equal(sizeFilter({ ...defaults, rms: 1, vf: 1 }, 1).error, 'blocked')
  for (const limit of [0, -1, NaN, Infinity])
    assert.throws(() => sizeFilter(defaults, limit), /rectRange/)
})
