// Zero-state transient MNA. A two-stage L-stable SDIRK method handles stiff
// RC/RL branches. Pulse edges have separate left and right limits at one time.
function makeTransient(el, factor) {
  const gamma = 1 - Math.SQRT1_2
  const rect = (v) => v.type === 'F' && ['square', 'pwm'].includes(v.shape)
  function drive(v, t, left) {
    if (!el.isAC(v)) return v.value
    if (v.type === 'F') return el.generator(v, left && rect(v) ? t - 1e-10 / v.f : t)
    return v.value * Math.sin(2 * Math.PI * (t * v.f + (v.phase || 0) / 360))
  }
  function timeline(sources, span) {
    const ac = sources.map((s) => s.v).filter(el.isAC)
    const cycles = Math.max(0, ...ac.map((v) => v.f * span))
    if (cycles > 24 + 1e-9) throw Error('tooLong')
    const count = Math.max(1200, Math.ceil(cycles * 120))
    const grid = Array.from({ length: count + 1 }, (_, j) => [span * (j / count), false])
    for (const v of ac.filter(rect)) {
      const shift = (v.phase || 0) / 360
      for (let k = Math.floor(shift); k <= shift + v.f * span + 1e-11; k++) {
        for (const edge of [0, v.shape === 'pwm' ? v.duty / 100 : 0.5]) {
          const t = (k + edge - shift) / v.f
          if (t > span * 1e-13 && t <= span * (1 + 1e-13)) grid.push([Math.min(span, t), true])
        }
      }
    }
    grid.sort((a, b) => a[0] - b[0])
    const out = []
    for (const item of grid) {
      if (out.length && item[0] - out.at(-1)[0] <= span * 1e-13) {
        if (item[1]) out[out.length - 1] = item
      } else out.push(item)
    }
    if (out.length > 4800) throw Error('tooLong')
    return out
  }
  return function simulate(d, span) {
    // AC topology retains all reactive terminals. Meters use 0 V constraints.
    const { parts, sources, n, idx, all, ground, root } = el.topology(d, false, 1)
    const fastest = Math.max(0, ...sources.map(({ v }) => (el.isAC(v) ? v.f : 0)))
    if (span === undefined) span = fastest ? 3 / fastest : 0.01
    if (!Number.isFinite(span) || span < 1e-9 || span > 1e6) throw Error('duration')
    const grid = timeline(sources, span)
    const pins = (p) => el.pins(p).map(idx)
    const input = sources.map(({ v, pos, minus }) => ({ p: v, a: pos, b: minus }))
    for (const p of parts.filter((p) => p.type === 'A')) {
      const [a, b] = pins(p)
      input.push({ p, a, b })
    }
    let size = n
    for (const s of input) if (!el.isCurrent(s.p)) s.k = size++
    const branches = el
      .branches(parts)
      .map((p) => ({ id: p.id, type: p.type, value: p.value, a: idx(p.a), b: idx(p.b) }))
    const devices = parts.filter(el.semiconductor).map((p) => {
      const [a, b, gate] = pins(p)
      const branch = { a, b, gate, id: p.id, type: p.type, value: p.value, on: false }
      branches.push(branch)
      return branch
    })
    const storage = branches.filter((b) => ['C', 'L'].includes(b.type) && b.a !== b.b)
    const caps = storage.filter((p) => p.type === 'C')
    // Independent capacitor voltages constrain the instantaneous edge solve.
    // Parallel capacitors share the same voltage and split the current by C.
    const groups = new Map()
    for (const c of caps) {
      const key = [Math.min(c.a, c.b), Math.max(c.a, c.b)].join(':')
      if (!groups.has(key)) groups.set(key, { k: size + groups.size, a: c.a, b: c.b, sum: 0 })
      c.group = groups.get(key)
      c.sign = c.a === c.group.a ? 1 : -1
      c.group.sum += c.value
    }
    for (const p of storage) p.state = 0
    const total = size + groups.size
    const x = new Float64Array(total),
      rhs = new Float64Array(total)
    const voltage = (i) => (i < 0 ? 0 : x[i])
    const drop = (p) => voltage(p.a) - voltage(p.b)
    const cache = new Map()
    let budget = 0
    function linear(h) {
      const key = (h ? h.toPrecision(10) : 'edge') + ':' + devices.map((d) => +d.on).join('')
      const len = h ? size : total
      for (const b of branches) {
        if (b.type === 'R') b.g = 1 / b.value
        else if (b.type === 'C') b.g = h ? b.value / h : 0
        else if (b.type === 'L') b.g = h / b.value
        else
          b.g = !b.on
            ? b.type === 'M'
              ? 1e-11
              : 1e-10
            : b.type === 'M'
              ? 10
              : b.type === 'E'
                ? 0.1
                : 1
      }
      if (cache.has(key)) return cache.get(key)
      const A = Array.from({ length: len }, () => new Float64Array(len))
      function add(a, b, v) {
        if (a >= 0 && b >= 0) A[a][b] += v
      }
      function constrain({ a, b, k }) {
        add(a, k, 1)
        add(k, a, 1)
        add(b, k, -1)
        add(k, b, -1)
      }
      for (const s of input) if (s.k != null) constrain(s)
      if (!h) for (const c of groups.values()) constrain(c)
      for (const { a, b, g } of branches) {
        if (!g || a === b) continue
        add(a, a, g)
        add(b, b, g)
        add(a, b, -g)
        add(b, a, -g)
      }
      let fn
      try {
        fn = factor(A)
      } catch (e) {
        throw h ? e : Error('initial')
      }
      if (cache.size >= 48) cache.clear()
      cache.set(key, fn)
      return fn
    }
    function inject(p, i) {
      if (p.a >= 0) rhs[p.a] -= i
      if (p.b >= 0) rhs[p.b] += i
    }
    function solve(t, h, left) {
      // Iterate piecewise-linear device regions without committing state until
      // all regions agree with the new terminal voltages.
      for (let attempt = 0; attempt < 24; attempt++) {
        if (++budget > 60000) throw Error('precision')
        const run = linear(h)
        rhs.fill(0)
        for (const s of input) {
          const u = s.p.type === 'A' ? 0 : drive(s.p, t, left)
          if (s.k != null) rhs[s.k] = u
          else {
            s.current = -u
            inject(s, s.current)
          }
        }
        for (const b of storage) {
          if (!h && b.type === 'C') rhs[b.group.k] = b.state * b.sign
          else {
            b.bias = (h ? b.start : b.state) * (b.type === 'C' ? -b.g : 1)
            inject(b, b.bias)
          }
        }
        for (const b of devices) {
          b.bias = b.on && b.type !== 'M' ? (1e-10 - b.g) * b.value : 0
          inject(b, b.bias)
        }
        run(rhs, x)
        if (!x.every(Number.isFinite)) throw Error('precision')
        let changed = false
        for (const b of devices) {
          const over = (b.type === 'M' ? voltage(b.gate) - voltage(b.b) : drop(b)) - b.value
          if (b.type === 'M' ? b.on !== over > 0 : b.on ? over < -1e-10 : over > 1e-10) {
            b.on = !b.on
            changed = true
          }
        }
        if (changed) continue
        for (const b of storage) {
          b.current =
            !h && b.type === 'C'
              ? (x[b.group.k] * b.sign * b.value) / b.group.sum
              : b.g * drop(b) + b.bias
          b.next = b.type === 'C' ? drop(b) : b.current
        }
        return
      }
      throw Error('unstable')
    }
    function advance(t, dt, left, depth = 0) {
      const h = gamma * dt
      for (const p of storage) p.start = p.state
      if (storage.length) {
        solve(t + h, h, false)
        for (const p of storage) {
          const delta = p.next - p.state
          p.start = p.state + (delta * (1 - gamma)) / gamma
        }
      }
      solve(t + dt, h, left)
      // Bisect intervals with appreciable curvature, including fast turn-on.
      if (
        storage.some(
          (p) =>
            Math.abs(p.next - p.start - ((p.start - p.state) * gamma) / (1 - gamma)) >
            0.0002 * Math.max(p.type === 'C' ? 0.01 : 1e-5, Math.abs(p.next), Math.abs(p.state)),
        )
      ) {
        if (depth >= 28) throw Error('precision')
        advance(t, dt / 2, false, depth + 1)
        record(t + dt / 2)
        advance(t + dt / 2, dt / 2, left, depth + 1)
        return
      }
      for (const p of storage) p.state = p.next
    }
    // Retain accepted subdivisions for accurate RMS and narrow current spikes.
    const series = () => []
    const nodes = Array.from({ length: n }, series),
      zero = series()
    const volts = Object.fromEntries(
      all.map((k) => [k, idx(k) >= 0 ? nodes[idx(k)] : root(k) === ground ? zero : null]),
    )
    const signals = d.probes.map((k) => volts[k] || null)
    const states = Object.fromEntries(devices.map((b) => [b.id, series()]))
    const currents = {},
      differences = {},
      time = series(),
      rows = []
    for (const s of input) currents[s.p.id] = s.data = series()
    for (const b of branches) if (b.id) currents[b.id] = b.data = series()
    for (const p of parts) if (p.type === 'U' || (p.type === 'S' && !p.closed)) currents[p.id] = zero
    function record(t) {
      const j = rows.length
      if (j >= 12000) throw Error('precision')
      zero[j] = 0
      time[j] = t
      for (const b of devices) states[b.id][j] = +b.on
      for (let i = 0; i < n; i++) nodes[i][j] = x[i]
      for (const s of input) s.data[j] = s.k == null ? s.current : x[s.k]
      for (const b of branches) if (b.data) b.data[j] = b.current ?? b.g * drop(b) + (b.bias || 0)
      rows.push([t, ...signals.map((s) => s?.[j] ?? null)])
    }
    solve(0, 0, false)
    record(0)
    for (let j = 1; j < grid.length; j++) {
      const [t, edge] = grid[j],
        start = grid[j - 1][0]
      advance(start, t - start, edge)
      record(t)
      if (edge) {
        solve(t, 0, false)
        record(t)
      }
    }
    const length = rows.length
    for (const p of parts) {
      const [a, b] = el.pins(p)
      differences[p.id] = volts[a].map((v, j) => v - (volts[b]?.[j] || 0))
    }
    function avg(fn) {
      let last = fn(0),
        sum = 0
      for (let i = 1; i < length; i++) {
        const y = fn(i)
        sum += ((y + last) * (time[i] - time[i - 1])) / 2
        last = y
      }
      return sum / span
    }
    const result = { signals, volts, currents, differences }
    const stats = new Map()
    function measure(field, a, b = null) {
      const u = result[field][a],
        v = b == null ? zero : result[field][b]
      if (!u || !v) return null
      const key = field + '|' + a + '|' + b
      if (!stats.has(key)) {
        const dc = avg((j) => u[j] - v[j])
        const ac = Math.sqrt(avg((j) => (u[j] - v[j] - dc) ** 2))
        const rms = Math.hypot(dc, ac)
        if (!Number.isFinite(rms)) throw Error('precision')
        stats.set(key, { dc, ac, rms })
      }
      return stats.get(key)
    }
    function sample(i, t) {
      if (!signals[i]) return null
      let lo = 0,
        hi = length
      while (hi - lo > 1) {
        const mid = (hi + lo) >> 1
        if (time[mid] <= t) lo = mid
        else hi = mid
      }
      if (hi === length || t <= time[lo]) return signals[i][lo]
      const k = (t - time[lo]) / (time[hi] - time[lo])
      return signals[i][lo] * (1 - k) + signals[i][hi] * k
    }
    const peak = rows.reduce((max, row) => Math.max(max, Math.abs(row[1]), Math.abs(row[2])), 1e-12)
    const supplied = (id) => -avg((j) => differences[id][j] * currents[id][j])
    result.transient = { rows, span, peak, measure, sample, supplied, states }
    return result
  }
}
if (typeof module !== 'undefined') module.exports = makeTransient
