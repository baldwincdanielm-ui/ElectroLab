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
  const pins = (c) =>
    (c.type === 'G' ? [0] : c.type === 'P' ? [0, 1, 2] : [0, 1]).map((i) => c.id + ':' + i)
  const isCurrent = (c) => ['I', 'J'].includes(c.type)
  const isAC = (c) => ['AC', 'J'].includes(c.type)
  const source = (c) => ['AC', 'DC'].includes(c.type) || isCurrent(c)
  const types = ['AC', 'DC', 'I', 'J', 'R', 'L', 'C', 'S', 'G', 'P', 'A', 'U']
  const cases = ['lp', 'hp', 'rlc', 'dc', 'switch', 'pot', 'meters', 'parallel']
  const limits = {
    AC: [0.01, 1000],
    DC: [0.01, 1000],
    I: [1e-6, 100],
    J: [1e-6, 100],
    P: [1, 1e7],
    R: [0.1, 1e8],
    C: [1e-12, 1],
    L: [1e-6, 100],
    f: [0.1, 1e6],
  }
  const unit = { AC: 'V', DC: 'V', I: 'A', J: 'A', P: 'Ω', R: 'Ω', L: 'H', C: 'F', f: 'Hz' }
  // Wiper percentage measured from terminal 1. End positions are ideal shorts.
  function branches(parts) {
    return parts.flatMap((p) => {
      const [a, b, tap] = pins(p)
      if (p.type === 'P')
        return [
          { id: p.id, type: 'R', a, b: tap, value: (p.value * (100 - p.tap)) / 100 },
          { type: 'R', a: tap, b, value: (p.value * p.tap) / 100 },
        ].filter((r) => r.value > 0)
      return ['R', 'L', 'C'].includes(p.type) ? [{ ...p, a, b }] : []
    })
  }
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
        !types.includes(p.type) ||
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
      if (p.type === 'P' && (!Number.isInteger(p.tap) || p.tap < 0 || p.tap > 100)) throw Error('range')
      for (const k of [p.type, ...(isAC(p) ? ['f'] : [])]) {
        if (limits[k]) {
          let v = k === 'f' ? p.f : p.value
          if (!Number.isFinite(v) || v < limits[k][0] || v > limits[k][1]) throw Error('range')
        }
      }
      if (p.type === 'S' && typeof p.closed !== 'boolean') throw Error('file')
    }
    let ends = new Set(d.parts.flatMap(pins))
    if (
      d.wires.some(
        (w) => !Array.isArray(w) || w.length !== 2 || w.some((x) => !ends.has(x)) || w[0] === w[1],
      )
    )
      throw Error('file')
    if (
      !Array.isArray(d.probes) ||
      d.probes.length !== 2 ||
      d.probes.some((p) => p !== null && !ends.has(p))
    )
      throw Error('file')
    return d
  }
  function topology(d, transient = false) {
    const { parts, wires } = validate(d),
      all = parts.flatMap(pins),
      src = parts.filter(source)
    if (src.length !== 1) throw Error('source')
    const v = src[0],
      dc = !transient && !isAC(v)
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
      if (transient && p.type === 'A') join(...pins(p))
      if (p.type === 'P' && (p.tap === 0 || p.tap === 100))
        join(pins(p)[2], pins(p)[p.tap === 0 ? 1 : 0])
    }
    const ground = root(ref),
      nodes = [...new Set(all.map(root))].filter((k) => k !== ground)
    const indices = new Map(nodes.map((node, i) => [node, i]))
    const idx = (k) => indices.get(root(k)) ?? -1
    const [pos, minus] = pins(v).map(idx)
    if (pos === minus && !isCurrent(v)) throw Error('short')
    return { parts, all, v, pos, minus, ground, root, idx, n: nodes.length }
  }
  function solve(d) {
    const { parts, all, v, pos, minus, ground, root, idx, n } = topology(d)
    const meters = parts.filter((p) => p.type === 'A')
    const f = isAC(v) ? v.f : 0,
      om = 2 * Math.PI * f,
      N = n + 1 + meters.length,
      A = Array.from({ length: N }, () => Array(N + 1).fill(zero))
    function stamp(i, j, y) {
      if (i >= 0 && j >= 0) A[i][j] = add(A[i][j], y)
    }
    const Y = {}
    for (let p of branches(parts)) {
      let y =
        p.type === 'R'
          ? [1 / p.value, 0]
          : p.type === 'C'
            ? [0, om * p.value]
            : p.type === 'L' && f
              ? [0, -1 / (om * p.value)]
              : null
      if (!y) continue
      const [i, j] = [idx(p.a), idx(p.b)]
      if (p.id) Y[p.id] = y
      stamp(i, i, y)
      stamp(j, j, y)
      stamp(i, j, neg(y))
      stamp(j, i, neg(y))
    }
    function voltageBranch(i, j, k) {
      stamp(i, k, one)
      stamp(k, i, one)
      stamp(j, k, neg(one))
      stamp(k, j, neg(one))
    }
    if (isCurrent(v)) {
      // Positive injection at pin 0. Current readings use passive sign convention.
      stamp(pos, N, [v.value, 0])
      stamp(minus, N, [-v.value, 0])
      A[n][n] = one
      A[n][N] = [-v.value, 0]
    } else {
      voltageBranch(pos, minus, n)
      A[n][N] = [v.value, 0]
    }
    meters.forEach((p, i) => voltageBranch(...pins(p).map(idx), n + 1 + i))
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
      if (p.type === 'P') {
        currents[p.id] = p.tap === 100 ? null : mul(add(volts[a], neg(volts[pins(p)[2]])), Y[p.id])
      } else if (p.type === 'A') currents[p.id] = A[n + 1 + meters.indexOf(p)][N]
      else if (p.type === 'U') currents[p.id] = zero
      else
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
    if (key === 'pot') {
      part('V1', 'DC', -8, 0, 1, 10)
      part('P1', 'P', 0, 0, 1, 10000)
      parts.at(-1).tap = 50
      part('U1', 'U', 8, 2, 1)
      part('G1', 'G', 0, 5, 0)
      wires.push(
        ['V1:0', 'P1:0'],
        ['V1:1', 'G1:0'],
        ['P1:1', 'G1:0'],
        ['P1:2', 'U1:0'],
        ['U1:1', 'G1:0'],
      )
      return { key, parts, wires, probes: ['V1:0', 'U1:0'] }
    }
    if (key === 'meters' || key === 'parallel') {
      const ac = key === 'parallel'
      part(ac ? 'J1' : 'I1', ac ? 'J' : 'I', -9, 0, 1, 0.01, ac ? 1000 : undefined)
      part('A1', 'A', -4, -4, 0)
      part('R1', 'R', 1, 0, 1, 1000)
      part(ac ? 'C1' : 'U1', ac ? 'C' : 'U', 9, 0, 1, ac ? 1e-7 : undefined)
      part('G1', 'G', 1, 4, 0)
      const input = parts[0].id,
        load = parts[3].id
      wires.push(
        [input + ':0', 'A1:0'],
        ['A1:1', 'R1:0'],
        ['R1:0', load + ':0'],
        [input + ':1', 'G1:0'],
        ['R1:1', 'G1:0'],
        [load + ':1', 'G1:0'],
      )
      return { key, parts, wires, probes: [input + ':0', load + ':0'] }
    }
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
  return {
    solve,
    topology,
    validate,
    example,
    pins,
    source,
    mag,
    phase,
    limits,
    unit,
    isAC,
    isCurrent,
    types,
    cases,
    branches,
    add,
    neg,
    div,
    mul,
  }
})()
if (typeof module !== 'undefined') module.exports = EL
