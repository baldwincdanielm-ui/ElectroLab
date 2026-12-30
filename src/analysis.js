// Independent studies on a snapshot. Nothing here writes to the editor's circuit.
const Studies = ((el) => {
  function requireProbes(d) {
    el.validate(d)
    if (d.probes.some((p) => !p)) throw Error('needProbes')
  }

  // Include exact landmarks as well as the logarithmic grid (important for high Q).
  function sweep(d, start, stop, marks = []) {
    requireProbes(d)
    if (d.parts.some(el.semiconductor)) throw Error('transientOnly')
    if (
      !(start >= el.limits.f[0] && start < stop && stop <= el.limits.f[1]) ||
      ![start, stop].every(Number.isFinite)
    )
      throw Error('band')
    const input = structuredClone(d)
    const ac = input.parts.filter(el.isAC)
    if (!ac.length) throw Error('needAC')
    const grid = new Set([start, stop])
    for (let i = 1; i < 320; i++) grid.add(start * (stop / start) ** (i / 320))
    for (const f of [...ac.map((v) => v.f), ...marks])
      if (Number.isFinite(f) && f >= start && f <= stop) grid.add(f)
    const rows = [...grid]
      .sort((a, b) => a - b)
      .map((f) => {
        for (const v of ac) v.f = f
        const [a, b] = el.solveTone(input, f).signals
        const x = el.mag(a),
          y = el.mag(b)
        if (![x, y].every(Number.isFinite)) throw Error('precision')
        if (x <= 1e-12 || y <= 1e-12) return [f, null, null, x, y]
        const gain = 20 * Math.log10(y / x)
        const phase = ((el.phase(b) - el.phase(a) + 540) % 360) - 180
        return [f, gain, phase, x, y]
      })
    if (!rows.some((row) => row[1] != null)) throw Error('noGain')
    return rows
  }

  // Row-scaled LU. The conductance matrix stays fixed between BDF2 samples.
  function factor(A) {
    const size = A.length
    const order = A.map((_, i) => i)
    const scales = A.map((row) => Math.max(...row.map(Math.abs)))
    for (let i = 0; i < size; i++) {
      if (!scales[i]) throw Error('floating')
      for (let j = 0; j < size; j++) A[i][j] /= scales[i]
    }
    for (let k = 0; k < size; k++) {
      let pivot = k
      for (let i = k + 1; i < size; i++) if (Math.abs(A[i][k]) > Math.abs(A[pivot][k])) pivot = i
      if (Math.abs(A[pivot][k]) < 1e-13) throw Error('precision')
      ;[A[k], A[pivot]] = [A[pivot], A[k]]
      ;[order[k], order[pivot]] = [order[pivot], order[k]]
      for (let i = k + 1; i < size; i++) {
        const ratio = (A[i][k] /= A[k][k])
        for (let j = k + 1; j < size; j++) A[i][j] -= ratio * A[k][j]
      }
    }
    return (rhs, x) => {
      for (let i = 0; i < size; i++) {
        let y = rhs[order[i]] / scales[order[i]]
        for (let j = 0; j < i; j++) y -= A[i][j] * x[j]
        x[i] = y
      }
      for (let i = size - 1; i >= 0; i--) {
        for (let j = i + 1; j < size; j++) x[i] -= A[i][j] * x[j]
        x[i] /= A[i][i]
      }
    }
  }

  const intervals = 500
  function integrate(net, probes, duration, stride, initial) {
    const { n, idx, parts, sources } = net
    const size = n + sources.length
    const branches = el
      .branches(parts)
      .map((p) => {
        const [a, b] = [idx(p.a), idx(p.b)]
        return { a, b, type: p.type, value: p.value, last: 0, older: 0 }
      })
      .filter((p) => p.a !== p.b)
    const h = duration / (intervals * stride)
    const rhs = new Float64Array(size),
      x = new Float64Array(size)
    // Backward Euler for the first step, then derivative (3x - 4x1 + x2)/(2h).
    // Each reactive branch is a conductance in parallel with a history current.
    function prepare(alpha) {
      const A = Array.from({ length: size }, () => new Float64Array(size))
      const stamp = (i, j, g) => {
        if (i >= 0 && j >= 0) A[i][j] += g
      }
      for (const p of branches) {
        const { a, b, type, value } = p
        const g = (p.g = type === 'R' ? 1 / value : type === 'C' ? alpha * value : 1 / (alpha * value))
        stamp(a, a, g)
        stamp(b, b, g)
        stamp(a, b, -g)
        stamp(b, a, -g)
      }
      sources.forEach(({ v, pos, minus }, i) => {
        const k = n + i
        if (el.isCurrent(v)) stamp(k, k, 1)
        else {
          stamp(pos, k, 1)
          stamp(k, pos, 1)
          stamp(minus, k, -1)
          stamp(k, minus, -1)
        }
      })
      return factor(A)
    }
    let solve = prepare(1 / h)
    const reactive = branches.filter((p) => p.type !== 'R')
    const volts = (i) => (i < 0 ? 0 : x[i])
    const rows = [[0, ...initial]]
    for (let i = 1; i <= intervals * stride; i++) {
      if (i === 2) solve = prepare(1.5 / h)
      rhs.fill(0)
      sources.forEach(({ v, pos, minus }, j) => {
        if (el.isCurrent(v)) {
          if (pos >= 0) rhs[pos] += v.value
          if (minus >= 0) rhs[minus] -= v.value
        } else rhs[n + j] = v.value
      })
      for (const p of reactive) {
        const history = (4 * p.last - p.older) / 3
        p.current = p.type === 'C' ? -p.g * history : history
        if (p.a >= 0) rhs[p.a] -= p.current
        if (p.b >= 0) rhs[p.b] += p.current
      }
      solve(rhs, x)
      for (const p of reactive) {
        const u = volts(p.a) - volts(p.b)
        p.older = p.last
        p.last = p.type === 'C' ? u : p.g * u + p.current
      }
      if (i % stride === 0) rows.push([duration * (i / stride / intervals), ...probes.map(volts)])
    }
    return rows
  }

  function step(d, duration) {
    requireProbes(d)
    if (!Number.isFinite(duration) || duration < 1e-9 || duration > 1e6) throw Error('duration')
    if (d.parts.some(el.semiconductor)) throw Error('transientOnly')
    const net = el.topology(d, true)
    // At t=0+ a discharged capacitor shorts its terminals and the current in
    // an unenergized inductor is zero. Reject incompatible ideal initial states.
    const first = structuredClone(d)
    for (const p of first.parts) {
      if (el.source(p)) p.type = el.isCurrent(p) ? 'I' : 'DC'
      if (p.type === 'A') {
        p.type = 'S'
        p.closed = true
      }
      if (['C', 'L'].includes(p.type)) {
        p.closed = p.type === 'C'
        p.type = 'S'
      }
    }
    let initial
    try {
      initial = el.solve(first).signals.map((z) => z[0])
    } catch {
      throw Error('initial')
    }
    const run = (stride) => integrate(net, d.probes.map(net.idx), duration, stride, initial)
    let previous = run(2)
    for (const stride of [4, 8, 16]) {
      const rows = run(stride)
      const stable = [1, 2].every((k) => {
        const peak = Math.max(
          1e-12,
          ...net.sources.map(({ v }) => (el.isCurrent(v) ? 0 : v.value * 1e-8)),
          ...rows.map((r) => Math.abs(r[k])),
        )
        return (
          Number.isFinite(peak) && rows.every((r, i) => Math.abs(r[k] - previous[i][k]) <= peak * 0.001)
        )
      })
      if (stable) return rows
      previous = rows
    }
    throw Error('precision')
  }

  // Use the same device columns in the exported CSV, cursor and report.
  function deviceColumns(z) {
    return Object.keys(z?.transient?.states || {}).flatMap((id) => {
      const region = ['Q', 'T', 'O', 'Z'].includes(z.transient.deviceTypes[id])
      return [
        [id + '_V', z.differences[id]],
        [id + '_A', z.currents[id]],
        [id + (region ? '_region' : '_on'), z.transient.states[id]],
      ]
    })
  }
  function csv(mode, rows, snapshot) {
    const header =
      mode !== 'sweep' ? 'time_s,ch1_V,ch2_V' : 'frequency_Hz,gain_dB,phase_deg,ch1_peak_V,ch2_peak_V'
    const cols = deviceColumns(snapshot)
    const names = [header, ...cols.map(([name]) => name)].join(',')
    return [
      names,
      ...rows.map((row, i) => [...row, ...cols.map(([, values]) => values[i])].join(',')),
      '',
    ].join('\r\n')
  }
  const simulate = (typeof module === 'undefined' ? makeTransient : require('./transient.js'))(
    el,
    factor,
  )
  return { sweep, step, csv, simulate, deviceColumns }
})(typeof module === 'undefined' ? EL : require('./solver.js'))
if (typeof module !== 'undefined') module.exports = Studies
