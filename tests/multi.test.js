const assert = require('node:assert/strict')
const test = require('node:test')
const el = require('../src/solver.js')
const ed = require('../src/editor.js')
const studies = require('../src/analysis.js')
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + ' != ' + y)

test('AC with DC offset: waveform, total RMS, delivered power and synchronized studies', () => {
  const d = el.example('mix'),
    orig = structuredClone(d)
  const z = el.solve(d)
  near(el.sample(z, 1, 0), 1)
  near(el.sample(z, 1, 0.00025), 1 + 4 / 3)
  near(el.reading(z, 'signals', 1), Math.sqrt(17) / 3)
  const watts = ['V1', 'V2'].reduce((s, k) => s + el.supplied(z, k), 0)
  near(watts, 34 / 3000)
  near(
    watts,
    ['R1', 'R2', 'R3'].reduce((s, k) => s + el.reading(z, 'differences', k) ** 2 / 1000, 0),
  )
  const sweep = studies.sweep(d, 100, 2000)
  near(sweep[0][1], 20 * Math.log10(1 / 3))
  const step = studies.step(d, 0.01)
  for (const row of step) near(row[2], 7 / 3)
  assert.deepEqual(d, orig)
})
test('Coherent phases combine before RMS and unrelated tones sum in time', () => {
  const d = el.example('mix')
  Object.assign(d.parts[2], { type: 'AC', f: 1000, phase: 90 })
  const z = el.solve(d)
  near(el.mag(z.signals[1]), 5 / 3)
  near(el.sample(z, 1, 0), 1)
  d.parts[2].f = 2000
  const multi = el.solve(d)
  near(el.sample(multi, 1, 0.00025), 1 / 3)
  near(el.reading(multi, 'signals', 1), 5 / 3 / Math.SQRT2)
  near(studies.sweep(d, 100, 3000)[0][4], 5 / 3)
  d.parts[2].phase = -361
  assert.throws(() => el.validate(d), /range/)
})
test('Voltage plus current drive, meter branch offset, DC and step polarity', () => {
  const d = el.example('meters')
  d.parts.push({ id: 'V1', type: 'DC', x: 4, y: 4, rot: 1, value: 2 })
  d.wires = d.wires.filter((w) => !w.includes('R1:1'))
  d.wires.push(['R1:1', 'V1:0'], ['V1:1', 'G1:0'])
  const z = el.solve(d)
  near(z.signals[1][0], 12)
  near(z.currents.A1[0], 0.01)
  near(z.currents.I1[0], -0.01)
  near(z.currents.V1[0], 0.01)
  near(studies.step(d, 0.02).at(-1)[2], 12)
})
test('Parallel ideal voltage sources and a short on the second source are rejected', () => {
  const d = el.example('mix')
  d.wires.push(['V2:0', 'V1:0'])
  assert.throws(() => el.solve(d), /conflict/)
  d.wires.pop()
  d.wires.push(['V2:0', 'G1:0'])
  assert.throws(() => el.solve(d), /short/)
})
test('Tapping a wire splits its path atomically and a crossing does not merge nets', () => {
  const d = el.example('lp')
  const start = ed.tap(d, 0, [-5, -4])
  assert.deepEqual(start.point, [-5, -4])
  assert.equal(d.junctions, undefined)
  const branch = ed.connect(d, start, { point: [-5, 6] }, [[-5, 1]])
  assert.equal(branch.wires.length, d.wires.length + 2)
  assert.deepEqual(ed.route(branch, branch.wires[0]), [
    [-8, -2],
    [-8, -4],
    [-5, -4],
  ])
  assert.equal(el.solve(branch).nets['V1:0'], el.solve(branch).nets['N2:0'])
  assert.notEqual(el.solve(branch).nets['G1:0'], el.solve(branch).nets['N2:0'])
  const loose = ed.connect(branch, { point: [1, 1] }, { point: [3, 3] }, [])
  near(el.mag(el.solve(loose).signals[1]), el.mag(el.solve(d).signals[1]))
  assert.equal(el.solve(loose).volts['N3:0'], null)
})
test('Duplicate and translate a branched network with bends. Keep probes and IDs isolated', () => {
  const d = el.example('mix')
  d.wires[0].push([
    [-10, -6],
    [-7, -6],
  ])
  const clip = ed.copy(
    d,
    ed.items(d).map((p) => p.id),
  )
  const next = ed.paste(d, clip)
  assert.equal(next.d.wires.length, 16)
  assert.equal(next.d.junctions.length, 2)
  assert.deepEqual(next.d.probes, d.probes)
  assert.notEqual(el.solve(next.d).nets['N1:0'], el.solve(next.d).nets['N2:0'])
  const moved = ed.move(next.d, next.ids, 2, 1)
  assert.equal(moved.wires[8][2][0][0], next.d.wires[8][2][0][0] + 2)
  ed.erase(moved, next.ids, -1)
  assert.deepEqual(moved, d)
  assert.equal(ed.copy(d, ['R1', 'R2']).wires.length, 0)
})
test('Malformed routes and forged junctions cannot reach the renderer', () => {
  for (const mutate of [
    (d) => d.wires[0].push([['<svg>', 0]]),
    (d) => d.wires[0].push(Array(33).fill([0, 1])),
    (d) => d.junctions.push({ id: 'N1', x: 0, y: 2 }),
    (d) => (d.junctions[0].id = 'N1" onclick="'),
    (d) => (d.junctions[0].x = 1.2),
    (d) => (d.wires[0][0] = 'N1:1'),
    (d) => (d.junctions = null),
  ]) {
    const d = el.example('mix')
    mutate(d)
    assert.throws(() => el.validate(d), /file/)
  }
})

test('DC inductor short and AC reactance use independent node maps', () => {
  const d = el.example('mix')
  Object.assign(d.parts[4], { type: 'L', value: 1 / (2 * Math.PI) })
  const z = el.solve(d)
  near(z.tones[0].signals[1][0], 0)
  near(z.tones[1].signals[1][0], 1.6)
  near(z.tones[1].signals[1][1], 0.8)
  assert.equal(el.reading(z, 'currents', 'R3'), null)
})
test('Two sources charge a capacitor through their parallel resistance', () => {
  const d = el.example('mix')
  Object.assign(d.parts[4], { type: 'C', value: 2e-6 })
  const rows = studies.step(d, 0.005)
  near(rows[0][2], 0)
  assert.ok(Math.abs(rows[100][2] - 3.5 * (1 - Math.exp(-1))) < 1e-5)
})
