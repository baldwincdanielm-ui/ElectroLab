// Geometry is stored in grid units. Only named endpoints establish connectivity.
const Editor = ((el) => {
  const items = (d) => [...d.parts, ...(d.junctions || [])]
  const owner = (pin) => pin.split(':')[0]
  const same = (a, b) => a[0] === b[0] && a[1] === b[1]
  const shift = ([x, y], dx, dy) => [x + dx, y + dy]
  const internal = (w, ids) => ids.includes(owner(w[0])) && ids.includes(owner(w[1]))
  function nextId(d, prefix) {
    const used = new Set(items(d).map((p) => p.id))
    let n = 1
    while (used.has(prefix + n)) n++
    return prefix + n
  }
  function terminal(d, pin) {
    const p = items(d).find((p) => p.id === owner(pin))
    if (!p.type || p.type === 'G') return [p.x, p.y]
    const i = pin.split(':')[1]
    if (p.type === 'O') {
      let [x, y] = [[2, 0], [-2, -1], [-2, 1]][i]
      for (let turn = 0; turn < p.rot; turn++) [x, y] = [-y, x]
      return [p.x + x, p.y + y]
    }
    const dir = (p.rot + (i === '2' ? (p.type === 'P' ? 3 : 1) : 0)) % 4
    const v = i === '0' ? -2 : 2
    return [p.x + v * [1, 0, -1, 0][dir], p.y + v * [0, 1, 0, -1][dir]]
  }
  function route(d, [a, b, bends]) {
    const [x, y] = typeof a === 'string' ? terminal(d, a) : a
    const [u, v] = typeof b === 'string' ? terminal(d, b) : b
    const p = typeof a === 'string' && d.parts.find((p) => p.id === owner(a))
    const q = typeof b === 'string' && d.parts.find((p) => p.id === owner(b))
    const vertical = p && p.type !== 'G' ? p.rot % 2 : q && !(q.rot % 2)
    const path = [[x, y]]
    if (
      !bends &&
      p &&
      q &&
      p.type !== 'G' &&
      q.type !== 'G' &&
      p.rot % 2 === q.rot % 2 &&
      x !== u &&
      y !== v
    ) {
      if (vertical) path.push([x, (y + v) / 2], [u, (y + v) / 2])
      else path.push([(x + u) / 2, y], [(x + u) / 2, v])
    } else {
      for (const point of [...(bends || []), [u, v]]) {
        const [i, j] = path.at(-1)
        const firstVertical = path.length === 1 ? vertical : path.at(-2)[1] === j
        if (i !== point[0] && j !== point[1]) path.push(firstVertical ? [i, point[1]] : [point[0], j])
        if (!same(path.at(-1), point)) path.push(point)
      }
    }
    if (!same(path.at(-1), [u, v]) || path.length === 1) path.push([u, v])
    return path
  }
  // Project to the selected segment. No mutations until both ends are committed.
  function tap(d, wire, xy) {
    const path = route(d, d.wires[wire])
    let distance = Infinity,
      best
    for (let i = 1; i < path.length; i++) {
      const point = xy.map((v, k) => {
        const a = path[i - 1][k],
          b = path[i][k]
        return Math.min(Math.max(a, b), Math.max(Math.min(a, b), Math.round(v * 2) / 2))
      })
      const delta = Math.hypot(point[0] - xy[0], point[1] - xy[1])
      if (delta < distance) {
        distance = delta
        best = { wire, point, before: path.slice(1, i), after: path.slice(i, -1) }
      }
    }
    if (same(best.point, path[0])) return { pin: d.wires[wire][0] }
    if (same(best.point, path.at(-1))) return { pin: d.wires[wire][1] }
    return best
  }
  function connect(d, start, end, bends) {
    if (start.wire != null && start.wire === end.wire) return null
    if (start.point && end.point && same(start.point, end.point) && !bends.length) return null
    const next = structuredClone(d)
    function resolve(t) {
      if (t.pin) return t.pin
      const [x, y] = t.point
      const id = nextId(next, 'N'),
        pin = id + ':0'
      ;(next.junctions ??= []).push({ id, x, y })
      if (t.wire != null) {
        const [a, b] = next.wires[t.wire]
        next.wires[t.wire] = [a, pin, t.before]
        next.wires.push([pin, b, t.after])
      }
      return pin
    }
    const a = resolve(start),
      b = resolve(end)
    if (a === b || next.wires.some((w) => w.includes(a) && w.includes(b))) return null
    next.wires.push(bends.length ? [a, b, bends] : [a, b])
    if (!next.probes[1] && ![a, b].includes(next.probes[0])) next.probes[1] = b
    return checked(next)
  }
  function checked(d) {
    try {
      return el.validate(d)
    } catch {
      throw Error('limit')
    }
  }
  function erase(d, ids, line) {
    d.wires = d.wires.filter(
      (w, i) => i !== line && !ids.includes(owner(w[0])) && !ids.includes(owner(w[1])),
    )
    d.parts = d.parts.filter((p) => !ids.includes(p.id))
    const ends = new Set(d.wires.flatMap((w) => w.slice(0, 2)))
    if (d.junctions) d.junctions = d.junctions.filter((p) => ends.has(p.id + ':0'))
    d.parts.flatMap(el.pins).forEach((pin) => ends.add(pin))
    d.probes = d.probes.map((k) => (ends.has(k) ? k : null))
  }
  function copy(d, ids) {
    const wires = d.wires.filter((w) => internal(w, ids))
    return structuredClone({
      parts: d.parts.filter((p) => ids.includes(p.id)),
      junctions: (d.junctions || []).filter((p) => wires.some((w) => w.includes(p.id + ':0'))),
      wires,
    })
  }
  function move(d, ids, dx, dy) {
    const next = structuredClone(d)
    for (const p of items(next))
      if (ids.includes(p.id)) {
        p.x += dx
        p.y += dy
        if (Math.abs(p.x) > 100 || Math.abs(p.y) > 100) return null
      }
    for (const w of next.wires)
      if (w[2] && internal(w, ids)) {
        w[2] = w[2].map((pt) => shift(pt, dx, dy))
        if (w[2].flat().some((x) => Math.abs(x) > 104)) return null
      }
    return next
  }
  function occupied(d, ids) {
    const all = items(d)
    return all.some(
      (p) => ids.includes(p.id) && all.some((q) => !ids.includes(q.id) && q.x === p.x && q.y === p.y),
    )
  }
  function paste(d, clip) {
    const next = structuredClone(d)
    const map = new Map()
    for (const p of items(clip)) {
      const id = nextId(next, p.id[0])
      map.set(p.id, id)
      const list = p.type ? next.parts : (next.junctions ??= [])
      list.push({ ...p, id })
    }
    const ids = [...map.values()]
    const remap = (pin) => map.get(owner(pin)) + ':' + pin.split(':')[1]
    for (const [a, b, path] of clip.wires)
      next.wires.push(path ? [remap(a), remap(b), path] : [remap(a), remap(b)])
    checked(next)
    const xs = items(clip).map((p) => p.x),
      ys = items(clip).map((p) => p.y)
    const width = Math.ceil(Math.max(...xs) - Math.min(...xs)) + 7
    const height = Math.ceil(Math.max(...ys) - Math.min(...ys)) + 7
    for (let n = 1; n <= 30; n++) {
      for (const [dx, dy] of [
        [0, height * n],
        [width * n, 0],
        [0, -height * n],
        [-width * n, 0],
        [3 * n, 3 * n],
        [-3 * n, -3 * n],
      ]) {
        const moved = move(next, ids, dx, dy)
        if (moved && !occupied(moved, ids)) return { d: moved, ids }
      }
    }
    throw Error('occupied')
  }
  return { items, terminal, route, tap, connect, internal, erase, copy, move, occupied, paste, same }
})(typeof module === 'undefined' ? EL : require('./solver.js'))
if (typeof module !== 'undefined') module.exports = Editor
