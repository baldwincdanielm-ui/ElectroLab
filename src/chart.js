'use strict'

// The instrument follows the probes on the board. Recalculate only on submit.
function openStudy(mode) {
  const v = d.parts.find(EL.isAC) || d.parts.find(source)
  if (!v) return toast(txt('source'))
  if (d.probes.includes(null)) return toast(txt('needProbes'))
  const ac = EL.isAC(v)
  const nonlinear = d.parts.some(EL.semiconductor)
  if (nonlinear) mode = 'transient'
  const hz = Math.max(0, ...d.parts.filter(EL.isAC).map((p) => p.f))
  const kind = circuitKind(),
    mark = landmark(kind)
  const rc = kind === 'lp' || kind === 'hp' || kind === 'pwm'
  const tau = rc ? part('R1').value * part('C1').value : null
  const duration = Math.max(1e-9, Math.min(1e6, tau ? 5 * tau : mark ? 2 / mark : ac ? 1 / v.f : 0.01))
  const transientSpan = result?.transient?.span || (hz ? 3 / hz : duration)
  const unitIndex = Math.max(-9, Math.min(0, scaleFor(duration)))
  const center = Math.min(1e6, Math.max(0.1, mark || v.f || 1000))
  const decade = 10 ** Math.floor(Math.log10(center))
  const field = (id, label, value) =>
    `<label>${txt(label)}<input type="number" step="any" id="${id}" value="${value}"></label>`
  const button = (id, label, cls = '') => `<button id="${id}" class="${cls}">${txt(label)}</button>`
  showDialog(
    'studies',
    `
    <div class="studyBar"><div class="studyTabs">
      ${button('sweep', 'sweep')}${button('step', 'step')}${button('transient', 'transient')}
    </div><div class="studyExports">${button('studyReport', 'report')}${button('exportCsv', 'exportCsv')}</div></div>
    <form id="studyForm" novalidate>
      <div id="sweepRange">${field('fromHz', 'fromHz', Math.max(0.1, decade / 100))}
        ${field('toHz', 'toHz', Math.min(1e6, decade * 1000))}</div>
      <div id="stepRange">${field('span', 'span', round(duration / 10 ** unitIndex, 9))}
        <select id="spanUnit" aria-label="${en ? 'Time unit' : '时间单位'}">
        ${[-9, -6, -3, 0].map((k, i) => `<option value="${k}" ${k === unitIndex ? 'selected' : ''}>${['ns', 'µs', 'ms', 's'][i]}</option>`).join('')}
        </select></div>
      ${button('recalc', 'refresh')}
    </form>
    <div id="studyError" role="alert"></div>
    <div id="instrument">
      <div class="studyReadings" id="readings"></div>
      <svg id="trace" role="img" xmlns="http://www.w3.org/2000/svg"></svg>
      <div id="deviceReadings" hidden></div>
      <input id="scrub" type="range" aria-label="${txt('cursor')}" min="0" step="1">
    </div>
    <p id="studyNote"></p>
    <div class="studyBar" id="studyActions"><button id="landmark"></button>
      ${button('applyHz', 'setFreq', 'primary')}</div>`,
  )
  const dialog = $('dialog'),
    scrub = $('scrub'),
    svg = $('trace')
  dialog.querySelector('h2').firstChild.textContent += ' · ' + txt(kind)
  $('sweep').disabled = !ac || nonlinear
  $('step').disabled = nonlinear
  $('sweep').title = ac ? '' : txt('needAC')
  let rows, marker, frame, snapshot
  const spans = { step: duration, transient: transientSpan }
  function setSpan(seconds) {
    const unit = Math.max(-9, Math.min(0, scaleFor(seconds)))
    $('spanUnit').value = unit
    $('span').value = round(seconds / 10 ** unit, 12)
  }
  if (mode === 'transient') setSpan(transientSpan)
  function invalidate(message) {
    rows = null
    $('studyError').textContent = message
    $('instrument').hidden =
      $('studyActions').hidden =
      $('studyReport').disabled =
      $('exportCsv').disabled =
        true
  }
  function calculate() {
    const transient = mode === 'transient'
    const step = mode !== 'sweep'
    $('transient').setAttribute('aria-pressed', transient)
    $('step').setAttribute('aria-pressed', mode === 'step')
    $('sweep').setAttribute('aria-pressed', !step)
    $('sweepRange').hidden = step
    $('stepRange').hidden = !step
    $('applyHz').hidden = step
    $('studyNote').textContent = transient
      ? txt('transientNote')
      : step
        ? stepLabel()
        : txt('sweepNote') + (d.parts.some((p) => p.type === 'F') ? ' ' + txt('baseSweep') : '')
    try {
      const span = $('span').valueAsNumber * 10 ** Number($('spanUnit').value)
      snapshot = transient ? Studies.simulate(d, span) : null
      if (step) spans[mode] = span
      rows = transient
        ? snapshot.transient.rows
        : step
          ? Studies.step(d, span)
          : Studies.sweep(d, $('fromHz').valueAsNumber, $('toHz').valueAsNumber, [mark])
      const target = transient ? null : step ? tau : mark
      const hasTarget = target && target >= rows[0][0] && target <= rows.at(-1)[0]
      marker = hasTarget ? nearest(target) : -1
      $('landmark').hidden = !hasTarget
      if (hasTarget) {
        const label = step ? 'τ' : kind === 'rlc' ? 'f₀' : 'fc'
        $('landmark').textContent = label + ' = ' + fmt(target, step ? 's' : 'Hz', 5)
      }
      $('studyError').textContent = ''
      $('instrument').hidden = $('studyReport').disabled = $('exportCsv').disabled = false
      $('studyActions').hidden = step && !hasTarget
      scrub.max = rows.length - 1
      scrub.value = hasTarget ? marker : transient ? nearest(span / 12) : step ? 100 : nearest(v.f)
      render()
    } catch (error) {
      if (!Object.hasOwn(words, error.message)) throw error
      invalidate(txt(error.message))
    }
  }
  function nearest(x) {
    return rows.reduce(
      (best, row, i) => (Math.abs(row[0] - x) < Math.abs(rows[best][0] - x) ? i : best),
      0,
    )
  }
  function render() {
    if (!rows || !svg.clientWidth) return
    frame = drawStudy(svg, mode, rows)
    readCursor()
  }
  function readCursor() {
    const i = Number(scrub.value),
      [x, a, b] = rows[i],
      step = mode !== 'sweep'
    const val = (n, unit) => (n == null ? '—' : n.toFixed(2) + unit)
    const items = [
      [txt(step ? 'time' : 'frequency'), fmt(x, step ? 's' : 'Hz', 5)],
      [step ? 'CH1' : txt('gain'), step ? fmt(a, 'V', 5) : val(a, ' dB')],
      [step ? 'CH2' : txt('phase'), step ? fmt(b, 'V', 5) : val(b, '°')],
    ]
    $('readings').innerHTML = items
      .map(([k, value]) => `<div>${k}<strong>${value}</strong></div>`)
      .join('')
    scrub.setAttribute('aria-valuetext', items.map((item) => item.join(' ')).join(', '))
    scrub.style.setProperty('--at', (100 * i) / (rows.length - 1) + '%')
    $('applyHz').disabled = a == null
    const panel = $('deviceReadings')
    const ids = Object.keys(snapshot?.transient.states || {})
    panel.hidden = !ids.length
    panel.innerHTML = ids
      .map((id) => {
        const region = snapshot.transient.states[id][i]
        const type = snapshot.transient.deviceTypes[id]
        return (
          '<div><b>' +
          id +
          '</b><span class="' +
          (region ? 'conducting' : '') +
          '">' +
          deviceStatus(type, region) +
          '</span><span>' +
          fmt(snapshot.differences[id][i], 'V', 4) +
          '</span><span>' +
          fmt(snapshot.currents[id][i], 'A', 4) +
          '</span></div>'
        )
      })
      .join('')
    frame.cursor(i)
  }
  function pick(e) {
    if (!rows || !frame) return
    const x = e.clientX - svg.getBoundingClientRect().left
    scrub.value = nearest(frame.inverse(x))
    readCursor()
  }
  svg.onpointerdown = (e) => {
    svg.setPointerCapture(e.pointerId)
    pick(e)
  }
  svg.onpointermove = (e) => {
    if (svg.hasPointerCapture(e.pointerId)) pick(e)
  }
  scrub.oninput = readCursor
  $('landmark').onclick = () => {
    scrub.value = marker
    readCursor()
  }
  $('applyHz').onclick = () => {
    if (!rows || mode !== 'sweep') return
    dialog.close()
    setSourceFrequency(rows[Number(scrub.value)][0])
  }
  $('studyForm').onsubmit = (e) => {
    e.preventDefault()
    calculate()
  }
  $('studyForm').oninput = () =>
    invalidate(en ? 'Recalculate to update the plot.' : '参数已修改，请点击重算。')
  for (const tab of ['step', 'transient', 'sweep'])
    $(tab).onclick = () => {
      if (tab !== mode && tab !== 'sweep') setSpan(spans[tab])
      mode = tab
      calculate()
    }
  $('studyReport').onclick = () => circuitReport({ mode, rows, snapshot, index: Number(scrub.value) })
  $('exportCsv').onclick = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob([Studies.csv(mode, rows, snapshot)], { type: 'text/csv;charset=utf-8' }),
    )
    a.download = 'ElectroLab-' + kind + '-' + mode + '.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
  const observer = new ResizeObserver(render)
  observer.observe(svg)
  dialog.addEventListener('close', () => observer.disconnect(), { once: true })
  calculate()
}

function drawStudy(svg, mode, rows) {
  const step = mode !== 'sweep'
  const w = svg.clientWidth,
    h = svg.clientHeight,
    left = w < 450 ? 47 : 62,
    right = w - 24
  const start = rows[0][0],
    end = rows.at(-1)[0]
  const scale = step ? end : Math.log(end / start)
  const X = (f) => left + ((right - left) * (step ? f : Math.log(f / start))) / scale
  const inverse = (x) => {
    const t = Math.min(1, Math.max(0, (x - left) / (right - left)))
    return step ? t * end : start * Math.exp(t * scale)
  }
  const colors = ['#68c2ff', '#ffb754']
  const ticks = w < 470 ? 3 : 5
  const top = 16,
    bottom = h - 31,
    gap = 28,
    mid = (bottom + top) / 2
  let out = ''
  const line = (x, y, u, v, c) => `<path d="M${x} ${y}L${u} ${v}" stroke="${c}"/>`
  const text = (x, y, s, anchor = 'end') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`
  const divisions = step ? ticks : Math.min(ticks, Math.max(1, Math.round(Math.log10(end / start))))
  for (let i = 0; i <= divisions; i++) {
    const x = left + (i * (right - left)) / divisions
    const f = inverse(x)
    out += line(x, top, x, bottom, '#314662')
    out += text(
      x,
      bottom + 20,
      fmt(f, step ? 's' : 'Hz', !step && divisions === 1 ? 7 : 3),
      i === divisions ? 'end' : i === 0 ? 'start' : 'middle',
    )
  }
  const values = rows.flatMap((r) => r.slice(1, 3))
  const ys = []
  for (let k = 0; k < 2; k++) {
    const y0 = step || k === 0 ? top : mid + gap / 2
    const y1 = step || k === 1 ? bottom : mid - gap / 2
    const data = step ? values : rows.map((r) => r[k + 1]).filter((y) => y != null)
    let min = Math.min(0, ...data),
      max = Math.max(0, ...data)
    if (min === max) {
      min = -1
      max = 1
    }
    const N = step ? 5 : 3
    const unit = 10 ** Math.floor(Math.log10((max - min) / N))
    const delta = Math.ceil((max - min) / N / unit) * unit
    min = Math.floor(min / delta) * delta
    const count = Math.ceil((max - min) / delta)
    max = min + count * delta
    const Y = (y) => y1 - ((y - min) / (max - min)) * (y1 - y0)
    ys.push(Y)
    if (!step || k === 0) {
      for (let j = 0; j <= count; j++) {
        const y = min + j * delta,
          py = Y(y)
        out += line(left, py, right, py, Math.abs(y) < delta * 1e-8 ? '#516782' : '#314662')
        out += text(left - 8, py + 4, step ? fmt(y, 'V', 3) : round(y, 3) + (k ? '°' : ''))
      }
    }
    let path = '',
      prev = null
    for (const row of rows) {
      const y = row[k + 1]
      if (y != null) {
        const wrap = !step && k === 1 && Math.abs(prev - y) > 180
        path += (prev == null || wrap ? 'M' : 'L') + X(row[0]).toFixed(2) + ' ' + Y(y).toFixed(2)
      }
      prev = y
    }
    out += `<path d="${path}" stroke="${colors[k]}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`
  }
  svg.setAttribute('aria-label', txt(mode))
  svg.innerHTML = out + '<g id="cross"></g>'
  return {
    inverse,
    cursor(i) {
      const row = rows[i],
        x = X(row[0])
      $('cross').innerHTML =
        `<path d="M${x} ${top}V${bottom}" stroke="#ebf1ff" stroke-dasharray="4 4"/>` +
        ys
          .map((Y, k) =>
            row[k + 1] == null
              ? ''
              : `<circle cx="${x}" cy="${Y(row[k + 1])}" r="4.5" stroke="#122138" stroke-width="2" fill="${colors[k]}"/>`,
          )
          .join('')
    },
  }
}

$('analyze').onclick = () =>
  openStudy(EL.needsTransient(d) ? 'transient' : d.parts.some(EL.isAC) ? 'sweep' : 'step')
openSnapshot()
window.addEventListener('hashchange', openSnapshot)
