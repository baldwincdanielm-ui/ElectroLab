// Balanced ideal supply. All voltages and currents are RMS phasors.
// Branches run A/B/C -> load star point, or AB, BC, CA respectively.
const Three = ((el) => {
  const { add, neg, mul, div, mag } = el
  const zero = [0, 0],
    one = [1, 0]
  const sub = (a, b) => add(a, neg(b))
  const sum = (zs) => zs.reduce(add, zero)
  const between = (v, a, b) => Number.isFinite(v) && a <= v && v <= b
  const connections = ['yn', 'y', 'delta']
  function preset(name = 'balanced') {
    const loads = [0, 1, 2].map((i) => ({
      r: name === 'unequal' ? [30, 60, 90][i] : 30,
      l: name === 'inductive' ? 80 : 0,
      c: name === 'capacitive' ? 100 : 0,
      open: false,
    }))
    return { line: 380, hz: 50, seq: 'ABC', wiring: 'yn', loads }
  }
  function validate(s) {
    if (
      !s ||
      !connections.includes(s.wiring) ||
      !['ABC', 'ACB'].includes(s.seq) ||
      !between(s.line, 0.1, 1e4) ||
      !between(s.hz, 0.1, 1e5) ||
      !Array.isArray(s.loads) ||
      s.loads.length !== 3 ||
      !s.loads.every(
        (p) =>
          p &&
          between(p.r, 0, 1e6) &&
          between(p.l, 0, 1e6) &&
          between(p.c, 0, 1e6) &&
          typeof p.open === 'boolean',
      )
    )
      throw Error('phaseRange')
  }
  function solve(s) {
    validate(s)
    const delta = s.wiring === 'delta',
      floating = s.wiring === 'y'
    const u = s.line / Math.sqrt(3),
      w = 2 * Math.PI * s.hz
    const supply = [0, -1, 1].map((i) => {
      const angle = (i * (s.seq === 'ABC' ? 1 : -1) * 2 * Math.PI) / 3
      return [u * Math.cos(angle), u * Math.sin(angle)]
    })
    const lines = supply.map((v, i) => sub(v, supply[(i + 1) % 3]))
    const z = s.loads.map((p) => {
      if (p.open) return null
      const xl = (w * p.l) / 1000,
        xc = p.c ? 1e6 / (w * p.c) : 0
      const impedance = [p.r, xl - xc]
      if (mag(impedance) < 1e-10 * Math.max(1, xl, xc)) throw Error('phaseShort')
      return impedance
    })
    const adm = z.map((a) => (a ? div(one, a) : zero))
    const total = sum(adm)
    if (floating && mag(total) <= 1e-10 * adm.reduce((v, y) => v + mag(y), 0))
      throw Error('phaseFloating')
    const shift = floating ? div(sum(adm.map((g, i) => mul(g, supply[i]))), total) : zero
    const volts = delta ? lines : supply.map((v) => sub(v, shift))
    const currents = volts.map((v, i) => mul(v, adm[i]))
    const lineI = delta ? currents.map((a, i) => sub(a, currents[(i + 2) % 3])) : currents
    const neutral = s.wiring === 'yn' ? sum(currents) : zero
    const powers = currents.map(([a, b], i) => mul(volts[i], [a, -b]))
    const [p, q] = sum(powers),
      apparent = Math.hypot(p, q)
    // Vector sum convention. The arithmetic sum is useful for unbalanced loads.
    const kvaSum = powers.reduce((t, a) => t + mag(a), 0)
    const pf = apparent > kvaSum * 1e-12 ? Math.max(0, Math.min(1, p / apparent)) : null
    return {
      supply,
      lines,
      shift,
      volts,
      currents,
      lineI,
      neutral,
      z,
      powers,
      p,
      q,
      apparent,
      kvaSum,
      pf,
    }
  }
  return { solve, preset, validate, connections }
})(typeof module === 'undefined' ? EL : require('./solver.js'))
if (typeof module !== 'undefined') module.exports = Three
