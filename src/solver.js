// Ideal single-source, sinusoidal steady-state or DC circuit analysis. SI units.
// A signal [a,b] means a*sin(wt) + b*cos(wt); values are peak, not RMS.
const EL = (() => {
  const add = ([a, b], [c, d]) => [a + c, b + d],
    neg = ([a, b]) => [-a, -b]
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c]
  const div = ([a, b], [c, d]) => [(a * c + b * d) / (c * c + d * d), (b * c - a * d) / (c * c + d * d)]
  const mag = (z) => Math.hypot(...z),
    phase = (z) => (Math.atan2(z[1], z[0]) * 180) / Math.PI
  const zero = [0, 0],
    one = [1, 0]
  const pins = (c) => (c.type === 'G' ? [c.id + ':0'] : [c.id + ':0', c.id + ':1'])
  const source = (c) => ['AC', 'DC'].includes(c.type)
  const limits = {
    AC: [0.01, 1000],
    DC: [0.01, 1000],
    R: [0.1, 1e8],
    C: [1e-12, 1],
    L: [1e-6, 100],
    f: [0.1, 1e6],
  }
  const unit = { AC: 'V', DC: 'V', R: 'Ω', L: 'H', C: 'F', f: 'Hz' }
  function validate(d) {
    if (
      !d ||
      !Array.isArray(d.parts) ||
      !Array.isArray(d.wires) ||
      d.parts.length > 60 ||
      d.wires.length > 150
    )
      throw Error('file')
    let ids = new Set()
    for (const p of d.parts) {
      if (
        !p ||
        !['AC', 'DC', 'R', 'L', 'C', 'S', 'G'].includes(p.type) ||
        typeof p.id !== 'string' ||
        !/^[A-Z][1-9][0-9]{0,3}$/.test(p.id) ||
        ids.has(p.id)
      )
        throw Error('file')
      ids.add(p.id)
      if (
        ![p.x, p.y].every((v) => Number.isInteger(v) && Math.abs(v) <= 100) ||
        ![0, 1, 2, 3].includes(p.rot)
      )
        throw Error('file')
      for (const k of [p.type, ...(p.type === 'AC' ? ['f'] : [])]) {
        if (limits[k]) {
          let v = k === 'f' ? p.f : p.value
          if (!Number.isFinite(v) || v < limits[k][0] || v > limits[k][1]) throw Error('range')
        }
      }
      if (p.type === 'S' && typeof p.closed !== 'boolean') throw Error('file')
    }
    let ends = new Set(d.parts.flatMap(pins))
    if (
      d.wires.some((w) => !Array.isArray(w) || w.length !== 2 || w.some((x) => !ends.has(x)) || w[0] === w[1])
    )
      throw Error('file')
    if (!Array.isArray(d.probes) || d.probes.length !== 2 || d.probes.some((p) => p !== null && !ends.has(p)))
      throw Error('file')
    return d
  }
  function topology(d, transient = false) {
    const { parts, wires } = validate(d),
      all = parts.flatMap(pins),
      src = parts.filter(source)
    if (src.length !== 1) throw Error('source')
    const v = src[0], dc = !transient && v.type === 'DC'
    const grounds = parts.filter((p) => p.type === 'G')
    if (!grounds.length) throw Error('ground')
    const parent = new Map(all.map((x) => [x, x]))
    function root(a) {
      while (parent.get(a) !== a) a = parent.get(a)
      return a
    }
    const join = (a, b) => parent.set(root(b), root(a))
    wires.forEach(([a, b]) => join(a, b))
    const ref = pins(grounds[0])[0]
    for (let p of parts) {
      if (p.type === 'G') join(ref, pins(p)[0])
      if ((p.type === 'S' && p.closed) || (p.type === 'L' && dc)) join(...pins(p))
    }
    const ground = root(ref),
      nodes = [...new Set(all.map(root))].filter((k) => k !== ground)
    const indices = new Map(nodes.map((node, i) => [node, i]))
    const idx = (k) => indices.get(root(k)) ?? -1
    const [pos, minus] = pins(v).map(idx)
    if (pos === minus) throw Error('short')
    return { parts, all, v, pos, minus, ground, root, idx, n: nodes.length }
  }
  function solve(d) {
    const { parts, all, v, pos, minus, ground, root, idx, n } = topology(d)
    const f = v.type === 'AC' ? v.f : 0,
      om = 2 * Math.PI * f,
      N = n + 1,
      A = Array.from({ length: N }, () => Array(N + 1).fill(zero))
    function stamp(i, j, y) {
      if (i >= 0 && j >= 0) A[i][j] = add(A[i][j], y)
    }
    const Y = {}
    for (let p of parts) {
      let y =
        p.type === 'R'
          ? [1 / p.value, 0]
          : p.type === 'C'
            ? [0, om * p.value]
            : p.type === 'L' && f
              ? [0, -1 / (om * p.value)]
              : null
      if (!y) continue
      const [i, j] = pins(p).map(idx)
      Y[p.id] = y
      stamp(i, i, y)
      stamp(j, j, y)
      stamp(i, j, neg(y))
      stamp(j, i, neg(y))
    }
    stamp(pos, n, one)
    stamp(n, pos, one)
    stamp(minus, n, neg(one))
    stamp(n, minus, neg(one))
    A[n][N] = [v.value, 0]
    // Scale rows before Gaussian elimination with partial pivoting.
    for (let row of A) {
      const s = Math.max(...row.slice(0, N).map(mag))
      if (!s) throw Error('floating')
      for (let j = 0; j <= N; j++) row[j] = mul(row[j], [1 / s, 0])
    }
    for (let k = 0; k < N; k++) {
      let best = k
      for (let i = k + 1; i < N; i++) if (mag(A[i][k]) > mag(A[best][k])) best = i
      if (mag(A[best][k]) < 1e-13) throw Error('floating')
      ;[A[k], A[best]] = [A[best], A[k]]
      const pivot = A[k][k]
      for (let j = k; j <= N; j++) A[k][j] = div(A[k][j], pivot)
      for (let i = 0; i < N; i++)
        if (i !== k) {
          const t = A[i][k]
          if (mag(t)) for (let j = k; j <= N; j++) A[i][j] = add(A[i][j], neg(mul(t, A[k][j])))
        }
    }
    const volts = {},
      currents = {},
      differences = {},
      nets = {}
    for (const pin of all) {
      nets[pin] = root(pin)
      volts[pin] = root(pin) === ground ? zero : A[idx(pin)][N]
    }
    for (const p of parts) {
      const [a, b] = pins(p)
      let u = add(volts[a], neg(volts[b] || zero))
      differences[p.id] = u
      currents[p.id] = source(p)
        ? A[n][N]
        : Y[p.id]
          ? mul(u, Y[p.id])
          : p.type === 'S' && !p.closed
            ? zero
            : null
    }
    const signals = d.probes.map((k) => volts[k] || null)
    return { signals, nets, volts, currents, differences, f, ground }
  }
  function example(key) {
    const parts = [],
      wires = []
    function part(id, type, x, y, rot, value, f) {
      const p = { id, type, x, y, rot, value, f }
      if (type === 'S') p.closed = true
      parts.push(p)
    }
    if (key === 'blank') return { key, parts, wires, probes: [null, null] }
    const dc = key === 'dc' || key === 'switch',
      hi = key === 'hp',
      rlc = key === 'rlc'
    part('V1', dc ? 'DC' : 'AC', -8, 0, 1, dc ? 9 : 5, dc ? undefined : 1000)
    if (hi) part('C1', 'C', 0, -4, 0, 1e-7)
    else part('R1', 'R', rlc ? -3 : 0, -4, 0, rlc ? 100 : 1000)
    if (rlc) part('L1', 'L', 3, -4, 0, 0.01)
    const right = hi ? 'R1' : dc ? 'R2' : 'C1'
    part(right, dc || hi ? 'R' : 'C', 8, 0, 1, hi ? 1000 : dc ? 2000 : rlc ? 1e-6 : 1e-7)
    part('G1', 'G', 0, 4, 0)
    if (key === 'switch') part('S1', 'S', 4, 4, 0)
    wires.push(['V1:0', hi ? 'C1:0' : 'R1:0'])
    if (rlc) wires.push(['R1:1', 'L1:0'])
    wires.push([rlc ? 'L1:1' : hi ? 'C1:1' : 'R1:1', right + ':0'], ['V1:1', 'G1:0'])
    if (key === 'switch') wires.push([right + ':1', 'S1:1'], ['S1:0', 'G1:0'])
    else wires.push([right + ':1', 'G1:0'])
    return { key, parts, wires, probes: ['V1:0', right + ':0'] }
  }
  return { solve, topology, validate, example, pins, source, mag, phase, limits, unit }
})()
if (typeof module !== 'undefined') module.exports = EL
