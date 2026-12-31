// Ideal multi-source, periodic steady-state or DC circuit analysis. SI units.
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
  const pinNames = {
    M: ['D', 'S', 'G'],
    H: ['D', 'S', 'G'],
    Q: ['C', 'E', 'B'],
    T: ['C', 'E', 'B'],
    O: ['OUT', '−', '+'],
    Z: ['A', 'K'],
  }
  const pins = (c) => {
    const count = pinNames[c.type]?.length ?? (c.type === 'G' ? 1 : c.type === 'P' ? 3 : 2)
    return Array.from({ length: count }, (_, i) => c.id + ':' + i)
  }
  const isCurrent = (c) => ['I', 'J'].includes(c.type)
  const isAC = (c) => ['AC', 'J', 'F'].includes(c.type)
  const source = (c) => ['AC', 'DC', 'F'].includes(c.type) || isCurrent(c)
  const devices = ['D', 'E', 'M', 'H', 'Z', 'Q', 'T', 'O']
  const semiconductor = (p) => devices.includes(p.type)
  const needsTransient = (d) => d.parts.some(semiconductor) || d.parts.filter(complexWave).length > 1
  const types = [...devices, 'F', 'AC', 'DC', 'I', 'J', 'R', 'L', 'C', 'S', 'G', 'P', 'A', 'U']
  const cases = [
    'lp',
    'hp',
    'rlc',
    'dc',
    'switch',
    'pot',
    'meters',
    'parallel',
    'mix',
    'pwm',
    'diode',
    'dimmer',
    'emitter',
    'highside',
    'inverting',
    'noninverting',
    'zener',
    'inverter',
  ]
  const limits = {
    D: [0.05, 2],
    E: [0.5, 5],
    M: [0.1, 12],
    H: [0.1, 12],
    Z: [1, 200],
    Q: [1, 999],
    T: [1, 999],
    O: [0.1, 100],
    F: [0.01, 1000],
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
  const unit = {
    D: 'V',
    E: 'V',
    M: 'V',
    H: 'V',
    Z: 'V',
    Q: '×',
    T: '×',
    O: 'V',
    F: 'V',
    AC: 'V',
    DC: 'V',
    I: 'A',
    J: 'A',
    P: 'Ω',
    R: 'Ω',
    L: 'H',
    C: 'F',
    f: 'Hz',
  }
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
      if (isAC(p) && p.phase !== undefined && (!Number.isFinite(p.phase) || Math.abs(p.phase) > 360))
        throw Error('range')
      if (
        p.type === 'F' &&
        (!shapes.includes(p.shape) ||
          !Number.isFinite(p.offset) ||
          Math.abs(p.offset) > 1000 ||
          !Number.isFinite(p.duty) ||
          p.duty < 1 ||
          p.duty > 99)
      )
        throw Error('range')
      if (p.type === 'P' && (!Number.isInteger(p.tap) || p.tap < 0 || p.tap > 100)) throw Error('range')
      for (const k of [p.type, ...(isAC(p) ? ['f'] : [])]) {
        if (limits[k]) {
          let v = k === 'f' ? p.f : p.value
          if (!Number.isFinite(v) || v < limits[k][0] || v > limits[k][1]) throw Error('range')
        }
      }
      if (p.type === 'S' && typeof p.closed !== 'boolean') throw Error('file')
    }
    const points = d.junctions === undefined ? [] : d.junctions
    const coord = (v) => typeof v === 'number' && Number.isInteger(v * 2) && Math.abs(v) <= 104
    if (!Array.isArray(points) || points.length > 300) throw Error('file')
    for (const p of points) {
      if (
        !p ||
        typeof p.id !== 'string' ||
        !/^N[1-9][0-9]{0,3}$/.test(p.id) ||
        ids.has(p.id) ||
        !coord(p.x) ||
        !coord(p.y)
      )
        throw Error('file')
      ids.add(p.id)
    }
    const ends = new Set([...d.parts.flatMap(pins), ...points.map((p) => p.id + ':0')])
    const validRoute = (r) =>
      Array.isArray(r) &&
      r.length <= 32 &&
      r.every((pt) => Array.isArray(pt) && pt.length === 2 && pt.every(coord))
    for (const w of d.wires) {
      if (
        !Array.isArray(w) ||
        ![2, 3].includes(w.length) ||
        !ends.has(w[0]) ||
        !ends.has(w[1]) ||
        w[0] === w[1] ||
        (w.length === 3 && !validRoute(w[2]))
      )
        throw Error('file')
    }
    if (
      !Array.isArray(d.probes) ||
      d.probes.length !== 2 ||
      d.probes.some((p) => p !== null && !ends.has(p))
    )
      throw Error('file')
    return d
  }
  function topology(d, transient = false, frequency) {
    const { parts, wires } = validate(d),
      terminals = parts.flatMap(pins),
      all = [...terminals, ...(d.junctions || []).map((p) => p.id + ':0')],
      src = parts.filter(source)
    if (!src.length) throw Error('source')
    const dc = !transient && (frequency === undefined ? !src.some(isAC) : frequency === 0)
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
      nodes = [...new Set(terminals.map(root))].filter((k) => k !== ground)
    const indices = new Map(nodes.map((node, i) => [node, i]))
    const idx = (k) => indices.get(root(k)) ?? -1
    // Ideal voltage constraints must form a forest, otherwise branch currents are ambiguous.
    const constraints = new Map()
    function leader(i) {
      while (constraints.has(i)) i = constraints.get(i)
      return i
    }
    const sources = src.map((v) => {
      const [pos, minus] = pins(v).map(idx)
      if (!isCurrent(v)) {
        if (pos === minus) throw Error('short')
        const a = leader(pos),
          b = leader(minus)
        if (a === b) throw Error('conflict')
        constraints.set(a, b)
      }
      return { v, pos, minus }
    })
    return { parts, all, sources, ground, root, idx, n: nodes.length }
  }
  const shapes = ['sine', 'square', 'triangle', 'pwm']
  const harmonics = 127
  const complexWave = (v) => v.type === 'F' && v.shape !== 'sine'
  const fraction = (v) => (v.shape === 'pwm' ? v.duty / 100 : 0.5)
  function generator(v, t) {
    const cycles = t * v.f + (v.phase || 0) / 360
    const x = cycles - Math.floor(cycles + 1e-12)
    const unit =
      v.shape === 'sine'
        ? Math.sin(2 * Math.PI * x)
        : v.shape === 'triangle'
          ? 1 - 4 * Math.abs(((x + 0.25) % 1) - 0.5)
          : x < fraction(v) - 1e-12
            ? 1
            : -1
    return v.offset + v.value * unit
  }
  // Fourier coefficients use sine as the phase reference. The rectangular
  // high interval starts at zero, so changing duty also shifts the fundamental.
  function driveAt(v, f) {
    if (!isAC(v)) return f ? zero : [v.value, 0]
    if (!f) return [v.type === 'F' ? v.offset + v.value * (2 * fraction(v) - 1) : 0, 0]
    const k = Math.round(f / v.f)
    if (!k || k > 1e6 || Math.abs(f - k * v.f) > f * 1e-14) return zero
    const phi = (k * (v.phase || 0) * Math.PI) / 180
    let amp = v.value,
      angle = phi
    if (!complexWave(v)) {
      if (k !== 1) return zero
    } else if (v.shape === 'triangle') {
      if (!(k % 2)) return zero
      amp *= (8 * (k % 4 === 1 ? 1 : -1)) / (Math.PI * k) ** 2
    } else {
      const a = Math.PI * k * fraction(v)
      if (Math.abs(Math.sin(a)) < 1e-13) return zero
      amp *= (4 * Math.sin(a)) / (Math.PI * k)
      angle += Math.PI / 2 - a
    }
    return [amp * Math.cos(angle), amp * Math.sin(angle)]
  }
  function solveTone(d, f, test = null) {
    if (d.parts.some(semiconductor)) throw Error('transientOnly')
    const { parts, all, sources, ground, root, idx, n } = topology(d, false, f)
    const meters = parts.filter((p) => p.type === 'A')
    const om = 2 * Math.PI * f,
      offset = n + sources.length,
      N = offset + meters.length,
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
    sources.forEach(({ v, pos, minus }, i) => {
      const k = n + i
      const drive = test ? (test.drive === v.id ? one : zero) : driveAt(v, f)
      if (isCurrent(v)) {
        stamp(pos, N, drive)
        stamp(minus, N, neg(drive))
        A[k][k] = one
        A[k][N] = neg(drive)
      } else {
        voltageBranch(pos, minus, k)
        A[k][N] = drive
      }
    })
    if (test?.pins) {
      const [a, b] = test.pins
      for (const pin of [a, b]) if (idx(pin) < 0 && root(pin) !== ground) throw Error('floating')
      stamp(idx(a), N, one)
      stamp(idx(b), N, neg(one))
    }
    meters.forEach((p, i) => voltageBranch(...pins(p).map(idx), offset + i))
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
      volts[pin] = root(pin) === ground ? zero : (A[idx(pin)]?.[N] ?? null)
    }
    for (const p of parts) {
      const [a, b] = pins(p)
      let u = add(volts[a], neg(volts[b] || zero))
      differences[p.id] = u
      if (p.type === 'P') {
        currents[p.id] = p.tap === 100 ? null : mul(add(volts[a], neg(volts[pins(p)[2]])), Y[p.id])
      } else if (p.type === 'A') currents[p.id] = A[offset + meters.indexOf(p)][N]
      else if (p.type === 'U') currents[p.id] = zero
      else
        currents[p.id] = source(p)
          ? A[n + sources.findIndex((s) => s.v === p)][N]
          : Y[p.id]
            ? mul(u, Y[p.id])
            : p.type === 'S' && !p.closed
              ? zero
              : null
    }
    const signals = d.probes.map((k) => volts[k] || null)
    return { signals, nets, volts, currents, differences, f, ground }
  }
  function solve(d) {
    const src = validate(d).parts.filter(source)
    if (!src.length) throw Error('source')
    const complex = src.filter(complexWave)
    if (complex.length > 1) throw Error('oneGenerator')
    const g = complex[0]
    const bands = new Set()
    for (const v of src) {
      if (!isAC(v) || driveAt(v, 0)[0]) bands.add(0)
      if (isAC(v)) bands.add(v.f)
    }
    if (g)
      for (let k = 2; k <= harmonics; k++) {
        const f = g.f * k
        if (mag(driveAt(g, f))) bands.add(f)
      }
    const frequencies = [...bands]
      .sort((a, b) => a - b)
      .filter((f, i, arr) => i === 0 || f - arr[i - 1] > f * 1e-14)
    const tones = frequencies.map((f) => solveTone(d, f))
    if (tones.length === 1) return tones[0]
    const result = { ...tones.find((t) => t.f), tones }
    if (g) {
      // Keep ideal edges on the direct path. Beyond the resolved band we
      // approximate the transfer by the real part at the band edge. Remove
      // these same terms from the trace to avoid counting harmonics twice.
      const path = solveTone(d, g.f * harmonics, { drive: g.id })
      const basis = tones.map((t) => driveAt(g, t.f))
      const variance =
        g.value ** 2 * (g.shape === 'triangle' ? 1 / 3 : 4 * fraction(g) * (1 - fraction(g)))
      const tailPower = Math.max(
        0,
        variance - basis.reduce((s, z, i) => s + (tones[i].f ? mag(z) ** 2 / 2 : 0), 0),
      )
      const gains = path.signals.map((z) => z?.[0] || 0)
      const residuals = tones.map((t, k) =>
        t.signals.map((z, i) => z && add(z, neg(mul([gains[i], 0], basis[k])))),
      )
      result.periodic = {
        g: { ...g },
        path,
        basis,
        tailPower,
        gains,
        residuals,
        fastest: Math.max(...src.map((v) => (isAC(v) ? v.f : 0))),
      }
    }
    return result
  }
  function tailGain(r, field, key) {
    return r.periodic?.path[field][key]?.[0] || 0
  }
  function reading(r, field, key) {
    if (r?.transient) return r.transient.measure(field, key)?.rms ?? null
    if (!r || !r[field][key]) return null
    if (!r.f) return r[field][key][0]
    let power = 0
    for (const t of r.tones || [r]) {
      const z = t[field][key]
      if (!z) return null
      power += mag(z) ** 2 / (t.f ? 2 : 1)
    }
    if (r.periodic) power += r.periodic.tailPower * tailGain(r, field, key) ** 2
    return Math.sqrt(power)
  }
  function sample(r, i, time) {
    if (r.transient) return r.transient.sample(i, time)
    if (!r.signals[i]) return null
    const wave = r.periodic
    let sum = wave ? wave.gains[i] * generator(wave.g, time) : 0
    let k = 0
    for (const t of r.tones || [r]) {
      const [a, b] = wave ? wave.residuals[k++][i] : t.signals[i]
      const angle = 2 * Math.PI * t.f * time
      sum += t.f ? a * Math.sin(angle) + b * Math.cos(angle) : a
    }
    return sum
  }
  function supplied(r, id) {
    if (r.transient) return r.transient.supplied(id)
    const tail = r.periodic
      ? r.periodic.tailPower * tailGain(r, 'differences', id) * tailGain(r, 'currents', id)
      : 0
    return (r.tones || [r]).reduce((sum, t) => {
      const [u, v] = t.differences[id],
        [i, j] = t.currents[id]
      return sum - (u * i + v * j) / (t.f ? 2 : 1)
    }, -tail)
  }
  function measure(r, field, a, b = null) {
    if (r?.transient) return r.transient.measure(field, a, b)
    if (!r || !r[field][a] || (b != null && !r[field][b])) return null
    let dc = 0,
      power = 0
    for (const t of r.tones || [r]) {
      if (!t[field][a] || (b != null && !t[field][b])) return null
      const z = add(t[field][a], neg(t[field][b] || zero))
      if (t.f) power += mag(z) ** 2 / 2
      else dc = z[0]
    }
    if (r.periodic) power += r.periodic.tailPower * (tailGain(r, field, a) - tailGain(r, field, b)) ** 2
    return { dc, ac: Math.sqrt(power), rms: Math.sqrt(power + dc * dc) }
  }
  // Keep empty bins in harmonic spectra. Mixed non-integer frequencies
  // instead get one row per resolved frequency.
  function spectrum(r, i) {
    if (!r.signals[i]) return []
    const rows = (r.tones || [r]).map((t) => {
      const z = t.signals[i],
        v = mag(z)
      return [t.f, v / (t.f ? Math.SQRT2 : 1), t.f && v > 1e-12 ? phase(z) : '']
    })
    const base = r.periodic?.g.f
    if (
      !base ||
      !rows.every(([f]) => f <= base * harmonics && Math.abs(f / base - Math.round(f / base)) < 1e-10)
    )
      return rows
    const bins = Array.from({ length: harmonics + 1 }, (_, n) => [n * base, 0, ''])
    for (const row of rows) bins[Math.round(row[0] / base)] = row
    return bins
  }
  // Small-signal DC resistance: suppress independent sources, inject 1 A.
  function resistance(d, a, b) {
    const z = solveTone(d, 0, { pins: [a, b] })
    return Math.abs(z.volts[a][0] - z.volts[b][0])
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
    if (key === 'emitter') {
      part('F1', 'F', -11, 3, 1, 1, 1000)
      Object.assign(parts[0], { shape: 'sine', offset: 3.65, duty: 50, phase: 0 })
      part('R1', 'R', -5, 1, 0, 49000)
      part('Q1', 'Q', 2, 1, 1, 100)
      part('R2', 'R', 2, -5, 1, 1000)
      part('V1', 'DC', 11, 0, 1, 12)
      part('G1', 'G', 2, 6, 0)
      wires.push(
        ['F1:0', 'R1:0'], ['R1:1', 'Q1:2'], ['Q1:0', 'R2:1'],
        ['R2:0', 'V1:0', [[2, -9], [11, -9]]],
        ['F1:1', 'G1:0'], ['Q1:1', 'G1:0'], ['V1:1', 'G1:0'],
      )
      return { key, parts, wires, probes: ['F1:0', 'Q1:0'] }
    }
    if (key === 'highside') {
      part('F1', 'F', 11, -1, 1, 2.5, 1000)
      Object.assign(parts[0], { shape: 'pwm', offset: 2.5, duty: 40, phase: 0 })
      part('R1', 'R', 5, -3, 0, 10000)
      part('T1', 'T', -2, -3, 3, 100)
      part('R2', 'R', -2, 4, 1, 1000)
      part('V1', 'DC', -11, 0, 1, 5)
      part('G1', 'G', -2, 8, 0)
      wires.push(
        ['F1:0', 'R1:1'], ['R1:0', 'T1:2'], ['T1:0', 'R2:0'],
        ['T1:1', 'V1:0', [[-2, -7], [-11, -7]]],
        ['F1:1', 'G1:0'], ['R2:1', 'G1:0'], ['V1:1', 'G1:0'],
      )
      return { key, parts, wires, probes: ['F1:0', 'T1:0'] }
    }
    if (key === 'inverting' || key === 'noninverting') {
      const invert = key === 'inverting'
      part('V1', 'AC', -12, invert ? 1 : 5, 1, 1, 1000)
      part('R1', 'R', -6, -1, 0, 10000)
      part('R2', 'R', 3, -6, 0, 47000)
      part('O1', 'O', 3, 0, 0, 12)
      part('G1', 'G', -12, invert ? 6 : 8, 0)
      part('G2', 'G', invert ? -1 : -9, invert ? 4 : 0, 0)
      const junctions = [{ id: 'N1', x: -1, y: -1 }, { id: 'N2', x: 8, y: 0 }]
      wires.push(
        ['V1:1', 'G1:0'], ['R1:1', 'N1:0'], ['N1:0', 'O1:1'],
        ['N1:0', 'R2:0', [[-1, -6]]], ['R2:1', 'N2:0', [[8, -6]]], ['O1:0', 'N2:0'],
        [invert ? 'V1:0' : 'G2:0', 'R1:0', invert ? [] : [[-9, -1]]],
        [invert ? 'G2:0' : 'V1:0', 'O1:2', invert ? [[-1, 1]] : [[-2, 3], [-2, 1]]],
      )
      return { key, parts, wires, junctions, probes: ['V1:0', 'N2:0'] }
    }
    if (key === 'zener') {
      part('V1', 'DC', -9, 0, 1, 9)
      part('R1', 'R', -5, -4, 0, 330)
      part('Z1', 'Z', 1, 0, 3, 5.1)
      part('R2', 'R', 9, 0, 1, 1000)
      part('G1', 'G', 1, 4, 0)
      wires.push(
        ['V1:0', 'R1:0'], ['R1:1', 'N1:0'], ['N1:0', 'Z1:1'],
        ['R2:0', 'N1:0'], ['R2:1', 'G1:0'], ['Z1:0', 'G1:0'], ['V1:1', 'G1:0'],
      )
      return { key, parts, wires, junctions: [{ id: 'N1', x: 1, y: -4 }], probes: ['V1:0', 'N1:0'] }
    }
    if (key === 'inverter') {
      part('F1', 'F', -10, 3, 1, 2.5, 1000)
      Object.assign(parts[0], { shape: 'square', offset: 2.5, duty: 50, phase: 0 })
      part('H1', 'H', 2, -4, 3, 2.5)
      part('M1', 'M', 2, 4, 1, 2.5)
      part('V1', 'DC', 11, 0, 1, 5)
      part('G1', 'G', 2, 8, 0)
      const junctions = [{ id: 'N1', x: -4, y: 0 }, { id: 'N2', x: 2, y: 0 }, { id: 'N3', x: 7, y: 0 }]
      wires.push(
        ['F1:0', 'N1:0', [[-10, 0]]], ['N1:0', 'M1:2', [[-4, 4]]],
        ['N1:0', 'H1:2', [[-4, -8], [7, -8], [7, -4]]],
        ['H1:1', 'V1:0', [[2, -10], [11, -10]]],
        ['H1:0', 'N2:0'], ['N2:0', 'M1:0'], ['N2:0', 'N3:0'],
        ['F1:1', 'G1:0'], ['M1:1', 'G1:0'], ['V1:1', 'G1:0'],
      )
      return { key, parts, wires, junctions, probes: ['F1:0', 'N3:0'] }
    }
    if (key === 'diode') {
      part('V1', 'AC', -11, 0, 1, 10, 50)
      part('R1', 'R', -6, -4, 0, 100)
      part('D1', 'D', 1, -4, 0, 0.7)
      part('C1', 'C', 6, 0, 1, 10e-6)
      part('R2', 'R', 11, 0, 1, 1000)
      part('G1', 'G', 0, 4, 0)
      wires.push(
        ['V1:0', 'R1:0'],
        ['R1:1', 'D1:0'],
        ['D1:1', 'N1:0'],
        ['N1:0', 'C1:0'],
        ['N1:0', 'R2:0'],
        ['R2:1', 'N2:0'],
        ['C1:1', 'N2:0'],
        ['N2:0', 'G1:0'],
        ['V1:1', 'G1:0'],
      )
      return {
        key,
        parts,
        wires,
        junctions: [
          { id: 'N1', x: 6, y: -4 },
          { id: 'N2', x: 6, y: 4 },
        ],
        probes: ['V1:0', 'N1:0'],
      }
    }
    if (key === 'dimmer') {
      part('F1', 'F', -1, 2, 1, 2.5, 1000)
      Object.assign(parts[0], { shape: 'pwm', duty: 40, offset: 2.5, phase: 0 })
      part('V1', 'DC', -10, 0, 1, 5)
      part('R1', 'R', -5, -5, 0, 330)
      part('E1', 'E', 2, -5, 0, 2)
      part('M1', 'M', 9, 0, 1, 2.5)
      part('G1', 'G', -1, 5, 0)
      wires.push(
        ['V1:0', 'R1:0'],
        ['R1:1', 'E1:0'],
        ['E1:1', 'M1:0'],
        ['M1:2', 'F1:0'],
        ['M1:1', 'G1:0'],
        ['F1:1', 'G1:0'],
        ['V1:1', 'G1:0'],
      )
      return { key, parts, wires, probes: ['F1:0', 'M1:0'] }
    }
    if (key === 'pwm') {
      part('F1', 'F', -8, 0, 1, 2.5, 1000)
      Object.assign(parts[0], { shape: 'pwm', duty: 40, offset: 2.5, phase: 0 })
      part('R1', 'R', 0, -4, 0, 1000)
      part('C1', 'C', 8, 0, 1, 2.2e-7)
      part('G1', 'G', 0, 4, 0)
      wires.push(['F1:0', 'R1:0'], ['R1:1', 'C1:0'], ['C1:1', 'G1:0'], ['F1:1', 'G1:0'])
      return { key, parts, wires, probes: ['F1:0', 'C1:0'] }
    }
    if (key === 'mix') {
      part('V1', 'AC', -10, 0, 1, 4, 1000)
      part('R1', 'R', -5, -4, 0, 1000)
      part('V2', 'DC', 10, 0, 1, 3)
      part('R2', 'R', 5, -4, 0, 1000)
      part('R3', 'R', 0, 0, 1, 1000)
      part('G1', 'G', 0, 4, 0)
      wires.push(
        ['V1:0', 'R1:0'],
        ['V2:0', 'R2:1'],
        ['R1:1', 'N1:0'],
        ['R2:0', 'N1:0'],
        ['N1:0', 'R3:0'],
        ['R3:1', 'G1:0'],
        ['V1:1', 'G1:0'],
        ['V2:1', 'G1:0'],
      )
      return { key, parts, wires, junctions: [{ id: 'N1', x: 0, y: -4 }], probes: ['V1:0', 'N1:0'] }
    }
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
    solveTone,
    semiconductor,
    needsTransient,
    shapes,
    generator,
    harmonics,
    measure,
    resistance,
    spectrum,
    reading,
    sample,
    supplied,
    topology,
    validate,
    example,
    pins,
    pinNames,
    devices,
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
