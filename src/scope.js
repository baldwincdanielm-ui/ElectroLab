'use strict'

const instruments = makeMeasurements(EL)
let scopeSettings = null

function scopeDefaults(r) {
  const nodes = Object.keys(r.volts).filter((k) => r.volts[k])
  const branches = d.parts.filter((p) => EL.measure(r, 'currents', p.id))
  const branch =
    branches.find((p) => p.id === selected && !source(p)) ||
    branches.find((p) => p.type === 'R') ||
    branches[0]
  const a = d.probes[0] || nodes[0]
  const b = d.probes[1] || nodes.find((k) => k !== a) || a
  return {
    nodes,
    branches,
    settings: {
      aux: 'none',
      branch: branch?.id,
      a,
      b,
      zoom: 1,
      pan: 0,
      edge: 'off',
      level: 0,
      trigger: d.probes[0] ? 0 : 1,
      scale: [0, 0, 0],
      offset: [0, 0, 0],
      cursors: [held ?? 0.25, 0.75],
    },
  }
}

function scopeCapture(r) {
  return instruments.capture(r, scopeDuration(r))
}

function scopeSignals(r, capture, cfg) {
  const { times, series } = capture
  const channels = []
  function add(index, name, unit, values) {
    if (!values) return
    channels.push({
      index,
      name,
      unit,
      values,
      color: [...trace, '#62e2b0'][index],
      stats: instruments.stats(times, values),
    })
  }
  for (const [i, pin] of d.probes.entries()) {
    if (pin) add(i, 'CH' + (i + 1) + ' · ' + pin, 'V', series('volts', pin))
  }
  const { aux, branch, a, b } = cfg
  const power = branch && instruments.power(r, branch, part(branch))
  if (aux === 'diff' || aux === 'sum' || aux === 'sub') {
    const diff = aux === 'diff'
    const x = series('volts', diff ? a : d.probes[0])
    const y = series('volts', diff ? b : d.probes[1])
    const label = diff ? a + ' − ' + b : aux === 'sum' ? 'CH1 + CH2' : 'CH1 − CH2'
    if (x && y)
      add(
        2,
        label,
        'V',
        x.map((v, i) => v + (aux === 'sum' ? y[i] : -y[i])),
      )
  } else if (power && (aux === 'current' || aux === 'power')) {
    const current = series('currents', branch)
    if (aux === 'current') add(2, 'I(' + branch + ')', 'A', current)
    else {
      let voltage = series('differences', branch)
      if (part(branch)?.type === 'P') {
        const wiper = series('volts', branch + ':2')
        voltage = series('volts', branch + ':0').map((v, i) => v - wiper[i])
      }
      add(
        2,
        'p(' + branch + ')',
        'W',
        current.map((v, i) => v * voltage[i]),
      )
    }
  }
  return { times, channels, power }
}

function scopeView(data, cfg) {
  const { times, channels } = data
  const span = times.at(-1)
  const trigger = channels.find((c) => c.index === cfg.trigger)
  const width = span / cfg.zoom
  let start = (span - width) * cfg.pan,
    hit = null
  if (cfg.edge !== 'off' && trigger) {
    const edges = instruments.edges(times, trigger.values, cfg.level, cfg.edge === 'up')
    hit = edges.find((t) => t >= width / 4 && t <= span - width * 0.75) ?? edges[0] ?? null
    if (hit != null) start = Math.max(0, Math.min(span - width, hit - width / 4))
  }
  const cursors = cfg.cursors.map((x) => start + x * width)
  const delta = cursors[1] - cursors[0]
  const traces = channels.map((c) => {
    const peak = Math.max(Math.abs(Math.min(...c.values)), Math.abs(Math.max(...c.values)))
    const div = cfg.scale[c.index] || (peak > 1e-12 ? Number(round(peak / 3.4, 3)) : 1)
    const [a, b] = cursors.map((t) => instruments.at(times, c.values, t))
    return { ...c, div, offset: cfg.offset[c.index], a, b }
  })
  return { ...data, traces, start, width, hit, trigger, cursors, delta }
}

function triggerText(view, cfg) {
  if (cfg.edge === 'off') return tr('自由运行', 'Free run')
  const label = view.trigger?.name || '—'
  const level = fmt(cfg.level, view.trigger?.unit || 'V', 4)
  return (
    label +
    (cfg.edge === 'up' ? ' ↑ ' : ' ↓ ') +
    level +
    ' · ' +
    (view.hit == null ? tr('未触发', 'No trigger') : fmt(view.hit, 's', 5))
  )
}

// One renderer for the interactive display, standalone PNG and printed figure.
function renderScope(canvas, view, cfg, width = 1060) {
  const w = Math.round(width),
    h = canvas.clientHeight || 346
  canvas.width = w * 2
  canvas.height = h * 2
  const g = canvas.getContext('2d')
  g.scale(2, 2)
  g.fillStyle = '#0b141f'
  g.fillRect(0, 0, w, h)
  const x0 = 24,
    W = w - 48,
    top = w < 540 ? 78 : 42,
    H = h - top - 38
  const x = (t) => x0 + ((t - view.start) / view.width) * W
  const y = (c, v) => top + H / 2 - ((v / c.div + c.offset) * H) / 8
  function line(x1, y1, x2, y2, color) {
    g.strokeStyle = color
    g.beginPath()
    g.moveTo(x1, y1)
    g.lineTo(x2, y2)
    g.stroke()
  }
  function label(text, x, y, color, align = 'left', max = W) {
    g.textAlign = align
    g.fillStyle = color
    g.fillText(text, x, y, max)
  }
  g.font = '12px Consolas, monospace'
  for (let i = 0; i <= 10; i++) {
    const px = x0 + (W * i) / 10
    line(px, top, px, top + H, '#24374a')
    if (i % (w < 540 ? 5 : 2) === 0)
      label(
        fmt(view.start + (view.width * i) / 10, 's', 4),
        px,
        top + H + 23,
        '#b1c9df',
        i === 0 ? 'left' : i === 10 ? 'right' : 'center',
      )
  }
  for (let i = 0; i <= 8; i++) {
    const py = top + (H * i) / 8
    line(x0, py, x0 + W, py, i === 4 ? '#50677e' : '#24374a')
  }
  view.traces.forEach((c, i) => {
    const offset = c.offset ? '  ' + (c.offset > 0 ? '+' : '') + c.offset + ' div' : ''
    const title = c.name + '  ' + fmt(c.div, c.unit) + '/div' + offset
    label(
      title,
      x0 + (w < 540 ? 0 : (i * W) / 3),
      w < 540 ? 17 + i * 18 : 21,
      c.color,
      'left',
      w < 540 ? W : W / 3 - 6,
    )
    g.save()
    g.beginPath()
    g.rect(x0, top, W, H)
    g.clip()
    g.beginPath()
    g.moveTo(x0, y(c, instruments.at(view.times, c.values, view.start)))
    for (let j = 0; j < view.times.length; j++) {
      const t = view.times[j]
      if (t > view.start && t <= view.start + view.width) g.lineTo(x(t), y(c, c.values[j]))
    }
    g.lineTo(x0 + W, y(c, instruments.at(view.times, c.values, view.start + view.width)))
    g.lineWidth = 1.8
    g.strokeStyle = c.color
    g.stroke()
    g.restore()
    const zero = y(c, 0)
    if (zero >= top && zero <= top + H) label('▶', x0 - 12, zero + 4, c.color)
  })
  if (view.hit != null) {
    const t = view.traces.find((c) => c.index === cfg.trigger)
    const level = y(t, cfg.level)
    if (level >= top && level <= top + H) {
      g.setLineDash([3, 5])
      line(x0, level, x0 + W, level, '#ff9784')
      g.setLineDash([])
    }
    label('▼', x(view.hit), top + 10, '#ff9784', 'center')
  }
  view.cursors.forEach((t, i) => {
    const px = x(t),
      color = i ? '#c9aaff' : '#eaf3ff'
    g.setLineDash([4, 4])
    line(px, top, px, top + H, color)
    g.setLineDash([])
    label(i ? 'B' : 'A', px, top - 4, color, 'center')
    for (const c of view.traces) {
      const py = y(c, i ? c.b : c.a)
      if (py < top || py > top + H) continue
      g.fillStyle = c.color
      g.beginPath()
      g.arc(px, py, 3, 0, Math.PI * 2)
      g.fill()
    }
  })
  return { x0, W, w }
}

function cursorText(view) {
  const [a, b] = view.cursors
  return (
    'A ' +
    fmt(a, 's', 5) +
    '   B ' +
    fmt(b, 's', 5) +
    '   Δt ' +
    fmt(view.delta, 's', 5) +
    '   1/|Δt| ' +
    (view.delta ? fmt(1 / Math.abs(view.delta), 'Hz', 5) : '—')
  )
}

function scopeImage(view, cfg) {
  const plot = document.createElement('canvas')
  renderScope(plot, view, cfg)
  const image = document.createElement('canvas')
  image.width = plot.width
  image.height = plot.height + 152
  const g = image.getContext('2d')
  g.fillStyle = '#0b141f'
  g.fillRect(0, 0, image.width, image.height)
  g.drawImage(plot, 0, 0)
  g.font = '26px Consolas, monospace'
  g.fillStyle = '#d7e7ff'
  g.fillText(
    'ElectroLab   ' +
      fmt(view.width / 10, 's') +
      '/div   ' +
      triggerText(view, cfg) +
      '      ' +
      cursorText(view),
    48,
    plot.height + 45,
    image.width - 96,
  )
  view.traces.forEach((c, i) => {
    g.fillStyle = c.color
    g.fillText(
      c.name + '   Δ ' + fmt(c.b - c.a, c.unit, 5) + '   RMS ' + fmt(c.stats.rms, c.unit, 5),
      48 + i * 676,
      plot.height + 105,
      650,
    )
  })
  return image
}

// The instrument remembers its controls while the user tunes this board.
// Revalidate every terminal after component removal or undo.
function boardScopeSettings(r) {
  const defaults = scopeDefaults(r)
  if (scopeSettings?.board !== d) scopeSettings = { board: d, cfg: structuredClone(defaults.settings) }
  const cfg = scopeSettings.cfg
  if (!defaults.branches.some((p) => p.id === cfg.branch)) cfg.branch = defaults.settings.branch
  for (const key of ['a', 'b'])
    if (!defaults.nodes.includes(cfg[key])) cfg[key] = defaults.settings[key]
  if (['sum', 'sub'].includes(cfg.aux) && !d.probes.every(Boolean)) cfg.aux = 'diff'
  if (!cfg.branch && ['power', 'current'].includes(cfg.aux)) cfg.aux = 'none'
  if (!d.probes.some(Boolean) && cfg.aux === 'none') cfg.aux = cfg.branch ? 'current' : 'diff'
  return { ...defaults, cfg }
}

function powerNote(r, branch) {
  const type = part(branch)?.type
  const ref =
    type === 'P'
      ? 'U₀₂ × I₀'
      : type === 'O'
        ? 'Vout × Iout (→ OUT)'
        : ['Q', 'T'].includes(type)
          ? 'VCE × IC'
          : ['M', 'H'].includes(type)
            ? 'VDS × ID'
            : 'U₀₁ × I₀'
  return (
    ref +
    ' · ' +
    tr('正值为吸收功率，负值为供电。', 'Positive for absorption, negative for delivery. ') +
    (r.transient
      ? tr('瞬态按全窗积分，Q 不适用。', 'Startup window integration. Q unavailable.')
      : r.tones
        ? tr('Q 为各频率无功之和，PF = P/S。', 'Q sums reactive power across frequencies. PF = P/S.')
        : tr(
            'Q 感性为正、容性为负。',
            'Q is positive for inductive loads and negative for capacitive loads.',
          ))
  )
}

function powerMetrics(power) {
  return [
    ['P', fmt(power.p, 'W', 5)],
    ['Q', fmt(power.q, 'var', 5)],
    ['S', fmt(power.s, 'VA', 5)],
    ['PF', power.pf == null ? '—' : round(power.pf, 5)],
  ]
}

function scopeColumns() {
  return [
    tr('信号', 'Signal'),
    tr('峰峰值', 'Pk-pk'),
    'RMS',
    tr('频率', 'Frequency'),
    tr('周期', 'Period'),
    tr('占空比', 'Duty'),
    'A',
    'B',
    'Δ (B−A)',
  ]
}

function scopeRow(c) {
  const val = (v) => fmt(v, c.unit, 5)
  const s = c.stats
  return [
    c.name,
    val(s.pp),
    val(s.rms),
    fmt(s.hz, 'Hz', 5),
    fmt(s.period, 's', 5),
    s.duty == null ? '—' : round(s.duty, 4) + '%',
    val(c.a),
    val(c.b),
    val(c.b - c.a),
  ]
}

function openPrecisionScope(mode, branchId) {
  if (!result || dirty) return toast(txt(dirty ? 'waiting' : err || 'noresult'))
  const r = result
  let capture
  try {
    capture = scopeCapture(r)
  } catch {
    return toast(tr('采样周期过多，请减小主示波器时基。', 'Reduce the main scope time base.'))
  }
  const { cfg, nodes, branches } = boardScopeSettings(r)
  if (branchId && !branches.some((p) => p.id === branchId))
    return toast(tr('此支路电流不可用', 'Branch current unavailable'))
  if (branchId) cfg.branch = branchId
  if (mode && cfg.branch) cfg.aux = mode
  const span = capture.times.at(-1)
  const opts = (pairs, value) =>
    pairs
      .map(
        ([key, name, disabled]) =>
          `<option value="${key}" ${key === value ? 'selected' : ''} ${disabled ? 'disabled' : ''}>${name}</option>`,
      )
      .join('')
  const list = (items, value) =>
    opts(
      items.map((item) => [item, item]),
      value,
    )
  const mathOff = !d.probes.every(Boolean)
  const auxOptions = [
    ['none', tr('关闭', 'Off'), !d.probes.some(Boolean)],
    ['current', tr('支路电流', 'Current'), !branches.length],
    ['diff', tr('差分电压', 'Differential')],
    ['sum', 'CH1 + CH2', mathOff],
    ['sub', 'CH1 − CH2', mathOff],
    ['power', tr('瞬时功率', 'Power'), !branches.length],
  ]
  const bound = (key, label, values) => `<label>${label}<select id="${key}">${values}</select></label>`
  showDialog(
    'precisionScope',
    `
    <div class="captureTools">
      ${bound('auxTrace', tr('附加波形', 'Auxiliary'), opts(auxOptions, cfg.aux))}
      ${bound(
        'powerBranch',
        tr('测量支路', 'Branch'),
        list(
          branches.map((p) => p.id),
          cfg.branch,
        ),
      )}
      <div id="diffInputs">
        ${bound('diffPlus', 'V+', list(nodes, cfg.a))}
        ${bound('diffMinus', 'V−', list(nodes, cfg.b))}
      </div>
      ${bound(
        'horizontal',
        tr('时基', 'Time base'),
        opts(
          [1, 2, 4, 8, 16].map((z) => [z, fmt(span / z / 10, 's', 4) + '/div']),
          cfg.zoom,
        ),
      )}
      ${bound(
        'edgeMode',
        tr('触发', 'Trigger'),
        opts(
          [
            ['off', tr('自由', 'Free')],
            ['up', tr('上升沿', 'Rising')],
            ['down', tr('下降沿', 'Falling')],
          ],
          cfg.edge,
        ),
      )}
      <div id="edgeInputs">
        ${bound('trigSource', tr('触发源', 'Source'), '')}
        <label><span id="levelLabel"></span><input id="trigLevel" type="number" step="any" value="${cfg.level}"></label>
      </div>
      <div class="spacer"></div>
      <button id="resetScope">${tr('复位仪器', 'Reset scope')}</button>
      <button id="savePng">${icon('download')}PNG</button>
      <button id="scopeReport" class="primary">${txt('report')}</button>
    </div>
    <div class="captureScreen">
      <canvas id="precisionPlot" aria-label="${txt('precisionScope')}"></canvas>
      <div class="cursorInfo"><output id="cursorPair"></output><output id="edgeState"></output></div>
    </div>
    <div class="cursorSliders">
      ${['A', 'B'].map((s, i) => `<label>${s}<input id="cursor${s}" type="range" min="0" max="10000" value="${Math.round(cfg.cursors[i] * 10000)}"></label>`).join('')}
      <label id="panLabel">${tr('平移', 'Pan')}<input type="range" id="scopePan" min="0" max="1000" value="${cfg.pan * 1000}"></label>
    </div>
    <div id="scopeTable"></div>
    <div id="powerLine">
      <strong id="powerName"></strong>
      <div id="wattmeter"></div>
    </div>
    <p id="powerNote"></p>
    <p>${tr('自动测量取完整采样窗', 'Auto measurements use the full capture')} ${fmt(span, 's', 5)} · ${tr('占空比以半幅为阈值。点击或拖动波形移动最近的游标。', 'Duty uses the midpoint threshold. Click or drag to move the nearest cursor.')}</p>`,
  )
  let data, view, layout
  const canvas = $('precisionPlot')
  function paint() {
    view = scopeView(data, cfg)
    layout = renderScope(canvas, view, cfg, Math.max(230, canvas.clientWidth))
    $('cursorPair').textContent = cursorText(view)
    $('edgeState').textContent = triggerText(view, cfg)
    $('edgeState').classList.toggle('missed', cfg.edge !== 'off' && view.hit == null)
    $('panLabel').hidden = cfg.zoom === 1 || view.hit != null
    view.traces.forEach((c) => {
      const row = $('trace' + c.index)
      row.querySelector('.scaleValue').placeholder = round(c.div, 4)
      scopeRow(c)
        .slice(1)
        .forEach((v, i) => (row.querySelectorAll('output')[i].textContent = v))
    })
  }

  function rebuild() {
    data = scopeSignals(r, capture, cfg)
    const channels = data.channels
    if (!channels.some((c) => c.index === cfg.trigger)) cfg.trigger = channels[0]?.index
    const trigger = channels.find((c) => c.index === cfg.trigger)
    $('trigSource').innerHTML = opts(
      channels.map((c) => [c.index, c.name]),
      cfg.trigger,
    )
    $('levelLabel').textContent = tr('电平', 'Level') + ' (' + (trigger?.unit || 'V') + ')'
    $('edgeInputs').hidden = cfg.edge === 'off'
    $('diffInputs').hidden = cfg.aux !== 'diff'
    $('powerLine').hidden = !data.power
    $('powerBranch').disabled = !branches.length
    $('powerName').textContent = tr('功率计 · ', 'Power · ') + cfg.branch
    $('powerNote').textContent = data.power
      ? powerNote(r, cfg.branch)
      : tr('支路功率不可用', 'Branch power unavailable')
    $('wattmeter').innerHTML = data.power
      ? powerMetrics(data.power)
          .map(([k, v]) => `<span>${k}<b>${v}</b></span>`)
          .join('')
      : ''
    const columns = scopeColumns()
    $('scopeTable').innerHTML = channels
      .map(
        (c) => `<div class="scopeRow" id="trace${c.index}">
      <strong style="color:${c.color}">${c.name}</strong>
      <label>${c.unit}/div<input type="number" class="scaleValue" step="any" min="0" title="${tr('留空自动量程', 'Clear for auto scale')}" value="${cfg.scale[c.index] || ''}"></label>
      <label>${tr('偏移', 'Offset')} (div)<input class="shiftValue" type="number" min="-100" max="100" step="0.25" value="${cfg.offset[c.index]}"></label>
      ${columns
        .slice(1)
        .map((k) => `<span>${k}<output></output></span>`)
        .join('')}
    </div>`,
      )
      .join('')
    for (const c of channels) {
      const row = $('trace' + c.index)
      const scale = row.querySelector('.scaleValue'),
        shift = row.querySelector('.shiftValue')
      scale.onchange = () => {
        cfg.scale[c.index] =
          scale.valueAsNumber >= 1e-15 && scale.valueAsNumber <= 1e15 ? scale.valueAsNumber : 0
        scale.value = cfg.scale[c.index] || ''
        paint()
      }
      shift.onchange = () => {
        cfg.offset[c.index] = Math.max(-100, Math.min(100, +shift.value || 0))
        shift.value = cfg.offset[c.index]
        paint()
      }
    }
    paint()
  }
  $('resetScope').onclick = () => {
    scopeSettings = null
    observer.disconnect()
    openPrecisionScope()
  }
  $('auxTrace').onchange = (e) => {
    cfg.aux = e.target.value
    cfg.scale[2] = cfg.offset[2] = 0
    rebuild()
  }
  for (const [id, key] of [
    ['powerBranch', 'branch'],
    ['diffPlus', 'a'],
    ['diffMinus', 'b'],
  ]) {
    $(id).onchange = (e) => {
      cfg[key] = e.target.value
      rebuild()
    }
  }
  $('horizontal').onchange = (e) => {
    cfg.zoom = +e.target.value
    paint()
  }
  $('scopePan').oninput = (e) => {
    cfg.pan = +e.target.value / 1000
    paint()
  }
  $('edgeMode').onchange = (e) => {
    cfg.edge = e.target.value
    if (cfg.edge !== 'off' && cfg.zoom === 1) {
      cfg.zoom = 2
      $('horizontal').value = '2'
    }
    rebuild()
  }
  $('trigSource').onchange = (e) => {
    cfg.trigger = +e.target.value
    rebuild()
  }
  $('trigLevel').oninput = (e) => {
    if (!Number.isFinite(e.target.valueAsNumber)) return
    cfg.level = e.target.valueAsNumber
    paint()
  }
  $('trigLevel').onchange = (e) => {
    e.target.value = cfg.level
  }
  for (const [i, id] of ['cursorA', 'cursorB'].entries()) {
    $(id).oninput = (e) => {
      cfg.cursors[i] = +e.target.value / 10000
      paint()
    }
  }
  let moving = null
  function moveCursor(e) {
    const box = canvas.getBoundingClientRect()
    const x = Math.max(
      0,
      Math.min(1, (((e.clientX - box.left) * layout.w) / box.width - layout.x0) / layout.W),
    )
    if (moving == null) moving = Math.abs(x - cfg.cursors[0]) <= Math.abs(x - cfg.cursors[1]) ? 0 : 1
    cfg.cursors[moving] = x
    $(moving ? 'cursorB' : 'cursorA').value = Math.round(x * 10000)
    paint()
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    moveCursor(e)
  }
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) moveCursor(e)
  }
  canvas.onlostpointercapture = () => {
    moving = null
  }
  $('savePng').onclick = () =>
    scopeImage(view, cfg).toBlob((blob) => {
      if (!blob) return
      const link = document.createElement('a')
      link.download = 'ElectroLab-scope.png'
      link.href = URL.createObjectURL(blob)
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 3000)
    })
  $('scopeReport').onclick = () => circuitReport()
  rebuild()
  const observer = new ResizeObserver(() => {
    if (
      canvas.isConnected &&
      canvas.clientWidth &&
      (canvas.clientWidth !== layout.w || canvas.clientHeight * 2 !== canvas.height)
    )
      paint()
  })
  observer.observe(canvas)
  $('dialog').addEventListener('close', () => observer.disconnect(), { once: true })
}
$('scopeTools').onclick = () => openPrecisionScope()
