// Periodic steady state of a resistive-source rectifier with an optional shunt capacitor.
// Phase x is measured in radians. Current is positive from the diode path into R || C.
const Rectifier = (() => {
  const defaults = { mode: 'bridge', rms: 12, hz: 50, rs: 2, vf: 0.7, r: 1000, c: 470 }
  const ranges = {
    rms: [1, 240],
    hz: [10, 400],
    rs: [0.1, 100],
    vf: [0, 2],
    r: [10, 100000],
    c: [0, 10000],
  }
  function validate(s) {
    if (
      !s ||
      !['bridge', 'half'].includes(s.mode) ||
      (s.c > 0 && s.c < 0.001) ||
      Object.entries(ranges).some(([k, [lo, hi]]) => !Number.isFinite(s[k]) || s[k] < lo || s[k] > hi)
    )
      throw Error('rectRange')
  }

  // Split the integral near exponential boundary layers. This also resolves filters
  // whose RC time is far shorter than the spacing of the displayed samples.
  function integrate(f, lo, hi, rate) {
    const edges = [lo]
    for (const n of [1, 5, 15, 36]) if (lo + n / rate < hi) edges.push(lo + n / rate)
    edges.push(hi)
    const nodes = [0.18343464249565, 0.52553240991633, 0.79666647741363, 0.96028985649754]
    const weights = [0.36268378337836, 0.31370664587789, 0.22238103445337, 0.10122853629038]
    let sum = 0
    for (let j = 1; j < edges.length; j++) {
      const mid = (edges[j] + edges[j - 1]) / 2,
        h = edges[j] - mid
      nodes.forEach((node, i) => {
        const d = h * node
        sum += h * weights[i] * (f(mid - d) + f(mid + d))
      })
    }
    return sum
  }

  function bisect(lo, hi, moveRight) {
    for (let j = 0; j < 50; j++) {
      const mid = (lo + hi) / 2
      if (moveRight(mid)) lo = mid
      else hi = mid
    }
    return (lo + hi) / 2
  }

  function solve(s, withSamples = true) {
    validate(s)
    const { rms, hz, rs, r, c } = s
    const bridge = s.mode === 'bridge'
    const A = Math.SQRT2 * rms,
      drop = s.vf * (bridge ? 2 : 1)
    const pi = Math.PI,
      period = bridge ? pi : 2 * pi,
      w = 2 * pi * hz
    const crest = pi / 2,
      k = r / (r + rs)
    const drive = (x) => A * Math.sin(x) - drop
    const threshold = Math.asin(Math.min(1, drop / A))
    const blocked = A <= drop
    let start = threshold,
      end = pi - threshold
    let voltage = (x) => Math.max(0, k * drive(x))
    let discharge = () => 0,
      derivative
    let a = 0,
      b = 0
    if (c > 0 && !blocked) {
      b = 1 / (w * r * c * 1e-6)
      a = b * (1 + r / rs)
      // Forward: V' + aV = a k (A sin x - drop). Reverse: V' = -b V.
      const particular = (x) => k * ((A * (Math.sin(x) - Math.cos(x) / a)) / (1 + 1 / (a * a)) - drop)
      // Match voltage at turn-off and again at the next turn-on, without warmup cycles.
      function match(alpha) {
        const offset = drive(alpha) - particular(alpha)
        voltage = (x) => particular(x) + offset * Math.exp(-a * (x - alpha))
        derivative = (x) =>
          (k * A * (Math.cos(x) + Math.sin(x) / a)) / (1 + 1 / (a * a)) -
          a * offset * Math.exp(-a * (x - alpha))
        end = bisect(crest, pi - threshold, (x) => drive(x) > voltage(x))
        const vEnd = Math.max(0, drive(end))
        discharge = (x) => vEnd * Math.exp(-b * (x - end))
        return discharge(alpha + period) > drive(alpha)
      }
      start = bisect(threshold, crest, match)
      match(start)
    }
    const current = (x) => (c ? Math.max(0, (drive(x) - voltage(x)) / rs) : voltage(x) / r)
    const first = !c || blocked ? start : bisect(start, crest, (x) => derivative(x) < 0)
    const last = !c || blocked ? crest : bisect(crest, end, (x) => derivative(x) > 0)
    const peak = !c || blocked ? crest : bisect(start, end, (x) => A * Math.cos(x) > derivative(x))
    const min = !c || blocked ? 0 : Math.max(0, voltage(first))
    const max = blocked ? 0 : voltage(last)
    const peakI = blocked ? 0 : current(peak)
    function mean(f) {
      if (blocked) return 0
      return (
        (integrate((x) => f(voltage(x)), start, end, a) +
          integrate((x) => f(discharge(x)), end, start + period, b)) /
        period
      )
    }
    const dc = mean((v) => v)
    const ac = Math.sqrt(mean((v) => (v - dc) ** 2))
    const effective = Math.hypot(dc, ac)

    const result = {
      dc,
      rms: effective,
      min,
      max,
      ripple: max - min,
      ac,
      rippleHz: blocked ? 0 : hz * (bridge ? 2 : 1),
      loadI: dc / r,
      peakI,
      duty: (end - start) / period,
      power: effective ** 2 / r,
      rippleFactor: dc ? ac / dc : null,
    }
    if (!withSamples) return result

    // Two source cycles plus switching events and extrema for narrow current pulses.
    const samples = []
    const grid = new Set([start, end, first, last, peak].filter((x) => x < period))
    const steps = bridge ? 720 : 1440
    for (let j = 0; j < steps; j++) grid.add((j * period) / steps)
    const points = [...grid].sort((x, y) => x - y)
    for (let n = 0; n < (bridge ? 4 : 2); n++) {
      for (const x of points) {
        const t = (n * period + x) / w
        if (t >= 2 / hz || (samples.length && t <= samples.at(-1).t)) continue
        const on = !blocked && x > start && x < end
        const vout = on ? voltage(x) : discharge(x <= start ? x + period : x)
        const vin = (bridge && n % 2 ? -A : A) * Math.sin(x)
        samples.push({ t, vin, vout: Math.max(0, vout), i: on ? current(x) : 0, on })
      }
    }
    samples.push({ ...samples[0], t: 2 / hz })
    return { ...result, samples }
  }

  // Ascending preferred values in µF. Test every candidate, including no filter.
  const series = [0]
  for (const decade of [1, 10, 100, 1000])
    for (const v of [1, 1.5, 2.2, 3.3, 4.7, 6.8]) series.push(Number((v * decade).toFixed(1)))
  series.push(10000)
  function sizeFilter(s, target) {
    validate(s)
    if (!Number.isFinite(target) || target <= 0) throw Error('rectRange')
    for (const c of series) {
      const result = solve({ ...s, c }, false)
      if (!result.peakI) return { error: 'blocked' }
      if (result.ripple <= target) return { c, ripple: result.ripple, peakI: result.peakI }
    }
    return { error: 'limit' }
  }
  return { defaults, ranges, validate, solve, sizeFilter }
})()
if (typeof module !== 'undefined') module.exports = Rectifier
