'use strict'

// All traces share a time vector. Equal adjacent times represent the two
// sides of a switching edge and contribute zero area to integrals.
function makeMeasurements(el) {
  function samplingGrid(r, duration) {
    if (r.transient) return r.transient.rows.map((row) => row[0])
    const fastest = r.periodic?.fastest || r.tones?.at(-1).f || r.f
    if (!(duration > 0) || fastest * duration > 100 + 1e-9) throw Error('tooLong')
    const n = Math.max(2400, Math.ceil(fastest * duration * 128))
    const times = Array.from({ length: n + 1 }, (_, i) => duration * (i / n))
    const g = r.periodic?.g
    if (g) {
      const shift = (g.phase || 0) / 360
      const offsets =
        g.shape === 'triangle' ? [0.25, 0.75] : [0, g.shape === 'pwm' ? g.duty / 100 : 0.5]
      for (let k = Math.floor(shift); k <= duration * g.f + shift; k++) {
        for (const offset of offsets) {
          const t = (k + offset - shift) / g.f
          if (t > 0 && t <= duration) times.push(Math.max(0, t - 1e-10 / g.f), t)
        }
      }
      times.sort((a, b) => a - b)
    }
    return times
  }

  function capture(r, duration) {
    const times = samplingGrid(r, duration)
    const cache = new Map()
    function series(field, key) {
      if (!r[field][key]) return null
      if (r.transient) return r[field][key]
      const id = field + '/' + key
      if (cache.has(id)) return cache.get(id)
      const wave = r.periodic
      const gain = wave?.path[field][key]?.[0] || 0
      const terms = []
      for (const [i, tone] of (r.tones || [r]).entries()) {
        if (!tone[field][key]) return null
        const [a, b] = tone[field][key]
        // Restore the ideal feed-through path exactly as in EL.sample.
        terms.push([
          2 * Math.PI * tone.f,
          a - gain * (wave?.basis[i][0] || 0),
          b - gain * (wave?.basis[i][1] || 0),
        ])
      }
      const values = times.map((t) => {
        let v = gain ? gain * el.generator(wave.g, t) : 0
        for (const [w, a, b] of terms) v += w ? a * Math.sin(w * t) + b * Math.cos(w * t) : a
        return v
      })
      cache.set(id, values)
      return values
    }
    return { times, series }
  }

  function average(times, fn) {
    let sum = 0,
      prev = fn(0)
    for (let i = 1; i < times.length; i++) {
      const cur = fn(i)
      sum += ((prev + cur) * (times[i] - times[i - 1])) / 2
      prev = cur
    }
    return sum / (times.at(-1) - times[0])
  }

  function at(times, values, t) {
    let lo = 0,
      hi = times.length
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1
      if (times[mid] <= t) lo = mid
      else hi = mid
    }
    if (hi === times.length || t <= times[lo]) return values[lo]
    const k = (t - times[lo]) / (times[hi] - times[lo])
    return values[lo] * (1 - k) + values[hi] * k
  }

  function edges(times, values, level, rising) {
    const found = []
    for (let i = 1; i < times.length; i++) {
      const a = values[i - 1],
        b = values[i]
      if (rising ? a < level && b >= level : a > level && b <= level) {
        found.push(times[i - 1] + ((level - a) / (b - a)) * (times[i] - times[i - 1]))
      }
    }
    return found
  }

  function stats(times, values) {
    const low = Math.min(...values),
      high = Math.max(...values)
    const pp = high - low
    const rms = Math.sqrt(average(times, (i) => values[i] ** 2))
    const out = { pp, rms, period: null, hz: null, duty: null }
    if (pp < Math.max(1e-12, rms * 1e-9)) return out
    const level = (low + high) / 2
    const up = edges(times, values, level, true)
    const down = edges(times, values, level, false)
    const starts = up.length >= down.length ? up : down
    const ends = starts === up ? down : up
    if (starts.length < 2) return out
    const period = (starts.at(-1) - starts[0]) / (starts.length - 1)
    if (!(period > 0)) return out
    let highTime = 0,
      j = 0
    for (let i = 1; i < starts.length; i++) {
      const a = starts[i - 1],
        b = starts[i]
      // Suppress a frequency reading for irregular or unresolved waveforms.
      if (Math.abs(b - a - period) > 0.05 * period) return out
      while (ends[j] <= a) j++
      if (!(ends[j] < b)) return out
      highTime += starts === up ? ends[j] - a : b - ends[j]
    }
    return { pp, rms, period, hz: 1 / period, duty: (100 * highTime) / (starts.at(-1) - starts[0]) }
  }

  function power(r, id, part) {
    const current = el.measure(r, 'currents', id)
    // The wiper can supply a load, so only U(0,wiper) belongs to I(0).
    if (part?.type === 'P' && current) {
      const p = (current.rms ** 2 * part.value * (100 - part.tap)) / 100
      return { p, s: p, q: r.transient ? null : 0, pf: p ? 1 : null }
    }
    const voltage = el.measure(r, 'differences', id)
    if (!voltage || !current) return null
    const p = -el.supplied(r, id)
    const s = voltage.rms * current.rms
    // Sum of same-frequency reactive powers (Budeanu). The real high-
    // frequency tail in the PWM approximation adds no quadrature component.
    let q = null
    if (!r.transient) {
      q = 0
      for (const tone of r.tones || [r]) {
        if (!tone.f) continue
        const [u, v] = tone.differences[id],
          [i, j] = tone.currents[id]
        q += (v * i - u * j) / 2
      }
    }
    return { p, s, q, pf: s > 0 ? Math.max(-1, Math.min(1, p / s)) : null }
  }
  return { capture, at, edges, stats, power }
}
if (typeof module !== 'undefined') module.exports = makeMeasurements
