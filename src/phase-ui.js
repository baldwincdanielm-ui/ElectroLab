'use strict'
const tr = (zh, english) => (en ? english : zh)
Object.assign(words, {
  yn: '星形 · 四线|Star · 4-wire',
  y: '星形 · 三线|Star · 3-wire',
  delta: '三角形|Delta',
  phaseShort:
    '存在零阻抗支路，请修改负载或将该支路开路。|Zero impedance. Change the load or open that branch.',
  phaseFloating:
    '星点电位不唯一，请检查开路或导纳抵消。|Undefined star point. Check open loads or admittance cancellation.',
  phaseRange:
    '线电压 0.1–10000 V，频率 0.1–100000 Hz，R、L、C 取 0 至 10⁶。|Line voltage 0.1–10000 V, frequency 0.1–100000 Hz, R/L/C from 0 to 10⁶.',
})
const phaseColors = ['var(--phase-a, #c36c04)', 'var(--phase-b, #008369)', 'var(--phase-c, #cf4050)']
const phases = ['A', 'B', 'C'],
  pairs = ['AB', 'BC', 'CA']
const phaseLabels = (s) => (s.wiring === 'delta' ? pairs : phases)
const phNum = (n, u = '') => (Math.abs(n) < 1e-9 ? (u ? '0 ' + u : '0') : u ? fmt(n, u, 5) : round(n, 6))
const phAngle = (z) =>
  mag(z) < 1e-9 ? '—' : (Math.abs(phase(z)) < 0.005 ? 0 : phase(z)).toFixed(2) + '°'
const phValue = (z, u = '') => phNum(mag(z), u) + (mag(z) < 1e-9 ? '' : ' ∠ ' + phAngle(z))
function diagram(s, r) {
  const delta = s.wiring === 'delta'
  const cx = 155,
    cy = 116
  const pts = [
    [155, 25],
    [62, 169],
    [248, 169],
  ]
  const wire = (a, b, c, dash = '') =>
    `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${c}" stroke-width="2" stroke-dasharray="${dash}"/>`
  let lines = '',
    dots = ''
  pts.forEach((pt, i) => {
    const end = delta ? pts[(i + 1) % 3] : [cx, cy],
      c = phaseColors[i]
    let ang = (Math.atan2(end[1] - pt[1], end[0] - pt[0]) * 180) / Math.PI
    if (ang > 90) ang -= 180
    if (ang < -90) ang += 180
    lines += wire(pt, end, c)
    const mid = [(pt[0] + end[0]) / 2, (pt[1] + end[1]) / 2]
    lines += `<g transform="translate(${mid.join(' ')}) rotate(${ang})"><rect x="-23" y="-10" width="46" height="20" fill="var(--bg, white)" stroke="${c}" rx="3" stroke-width="1.6"/><text y="4" fill="${c}" font-size="11">${s.loads[i].open ? '∞' : 'Z' + phaseLabels(s)[i]}</text></g>`
    dots += `<circle cx="${pt[0]}" cy="${pt[1]}" r="4" fill="${c}"/><text x="${pt[0] + [0, -15, 15][i]}" y="${pt[1] + [-8, 5, 5][i]}" fill="${c}">${phases[i]}</text>`
  })
  if (!delta) {
    if (s.wiring === 'yn') lines += wire([cx, cy], [cx, 184], 'var(--axis-label, #52647c)')
    dots +=
      `<circle cx="155" cy="116" r="4" fill="var(--axis-label, #425577)"/><text x="171" y="111">N′</text>` +
      (s.wiring === 'yn' ? '<text x="155" y="198">N</text>' : '')
  }
  return `<svg viewBox="0 0 310 210" text-anchor="middle" fill="var(--axis-label, #34465e)" font-size="14" font-weight="600" role="img" aria-label="${txt(s.wiring)}">${lines + dots}</svg>`
}
function vectors(r) {
  const max = Math.max(...r.lineI.map(mag), 1e-12)
  let paths = '<path stroke="var(--axis-line, #cad6e5)" d="M30 105H280M155 8V202"/>'
  for (const radius of [24, 48, 72, 88])
    paths += `<circle r="${radius}" stroke="var(--axis-line, #dce4f0)" fill="none" cx="155" cy="105"/>`
  function arrow(z, i, scale, thin) {
    const angle = -phase(z),
      length = mag(z) * scale
    if (length < 1e-6) return ''
    const c = phaseColors[i]
    return `<g transform="translate(155 105) rotate(${angle})"><path d="M0 0H${length}" stroke="${c}" stroke-width="${thin ? 1.6 : 3}" ${thin ? 'stroke-dasharray="4 3"' : ''}/><path d="M${length} 0l-7 -4v8Z" fill="${c}"/></g>`
  }
  r.supply.forEach((v, i) => {
    paths += arrow(v, i, 88 / mag(v), true)
    paths += `<text x="${155 + (103 * v[0]) / mag(v)}" y="${110 - (103 * v[1]) / mag(v)}" fill="${phaseColors[i]}" font-weight="600">${phases[i]}</text>`
  })
  r.lineI.forEach((v, i) => (paths += arrow(v, i, 69 / max, false)))
  return `<svg viewBox="0 0 310 210" text-anchor="middle" font-size="13" role="img" aria-label="${tr('相量图', 'Phasors')}">${paths}</svg>`
}
function phaseWave(s, r, mode) {
  const traces = r[mode]
  const peak = Math.SQRT2 * Math.max(...traces.map(mag))
  const u = mode === 'lineI' ? 'A' : 'V'
  const labels = mode === 'volts' ? phaseLabels(s) : phases
  const period = 1 / s.hz
  let out = ''
  for (let i = 0; i <= 4; i++) {
    const x = 46 + i * 60
    out += `<path d="M${x} 34V174" stroke="var(--axis-line, #dae2ed)"/><text x="${x}" y="193">${fmt((period * i) / 4, 's', 3)}</text>`
  }
  for (const i of [-1, 0, 1]) {
    const y = 104 - 70 * i
    out += `<path stroke="var(--axis-line, #c8d3e3)" d="M46 ${y}H286"/><text x="42" y="${y + 3}" text-anchor="end">${fmt(i * peak, u, 3)}</text>`
  }
  traces.forEach(([a, b], k) => {
    const pts = Array.from({ length: 241 }, (_, j) => {
      const w = (j * Math.PI) / 120
      const val = Math.SQRT2 * (a * Math.sin(w) + b * Math.cos(w))
      return 46 + j + ',' + (104 - (70 * val) / (peak || 1)).toFixed(2)
    })
    out += `<text x="${99 + 64 * k}" y="18" fill="${phaseColors[k]}" font-weight="700">${labels[k]}</text><polyline fill="none" stroke="${phaseColors[k]}" stroke-width="1.8" points="${pts.join(' ')}"/>`
  })
  return `<svg viewBox="0 0 310 210" font-size="10" text-anchor="middle" fill="var(--axis-label, #415777)" role="img" aria-label="${tr('一个周期的瞬时值', 'Instantaneous values, one cycle')}">${out}</svg>`
}
function metering(s, r) {
  const headers = [
    tr('支路', 'Branch'),
    'U (V)',
    'I (A)',
    tr('线电流 (A)', 'Line I (A)'),
    'P (W)',
    'Q (var)',
  ]
  const rows = phaseLabels(s).map((label, i) => [
    label,
    phValue(r.volts[i]),
    phValue(r.currents[i]),
    phases[i] + ' · ' + phValue(r.lineI[i]),
    phNum(r.powers[i][0]),
    phNum(r.powers[i][1]),
  ])
  return tableHTML(headers, rows)
}
function totals(s, r) {
  const list = [
    [tr('有功 P', 'Active P'), phNum(r.p, 'W')],
    [tr('无功 Q', 'Reactive Q'), phNum(r.q, 'var')],
    ['|ΣS|', phNum(r.apparent, 'VA')],
    ['P / |ΣS|', r.pf == null ? '—' : r.pf.toFixed(4)],
  ]
  if (s.wiring !== 'delta')
    list.push(
      [tr('中线电流', 'Neutral I'), phNum(mag(r.neutral), 'A')],
      [tr('星点位移', 'Star shift'), phNum(mag(r.shift), 'V')],
    )
  return list
}
function phaseSummary(s, r) {
  const lineMax = Math.max(...r.lineI.map(mag))
  const caveat = tr('功率因数按总复功率计算。', 'Power factor uses the vector sum of complex powers.')
  return (
    tr('最大线电流 ', 'Largest line current ') +
    phNum(lineMax, 'A') +
    ' · ' +
    tr('各支路视在功率之和 ', 'Sum of branch VA ') +
    phNum(r.kvaSum, 'VA') +
    tr('。 ', '. ') +
    caveat
  )
}
function phaseCSV(s, r) {
  return (
    [
      'branch,line,line_rms_V,hz,sequence,wiring,R_ohm,L_mH,C_uF,open,U_V,U_deg,I_A,I_deg,line_A,line_deg,P_W,Q_var,total_W,total_var,neutral_A,shift_V',
      ...s.loads.map((p, i) => {
        const polar = (z) => [mag(z), mag(z) < 1e-9 ? '' : phase(z)]
        return [
          phaseLabels(s)[i],
          phases[i],
          s.line,
          s.hz,
          s.seq,
          s.wiring,
          p.r,
          p.l,
          p.c,
          +p.open,
          ...polar(r.volts[i]),
          ...polar(r.currents[i]),
          ...polar(r.lineI[i]),
          ...r.powers[i],
          r.p,
          r.q,
          ...(s.wiring === 'delta' ? ['', ''] : [mag(r.neutral), mag(r.shift)]),
        ].join(',')
      }),
    ].join('\r\n') + '\r\n'
  )
}

let phaseSession = Three.preset()
function openThree(args) {
  let s = structuredClone(phaseSession)
  const external = args instanceof URLSearchParams
  if (external) {
    const raw = args.get('data')
    if (raw && raw.length > 1200) throw Error('file')
    s = raw ? JSON.parse(raw) : Three.preset(args.get('example'))
    if (args.has('wiring')) s.wiring = args.get('wiring')
    Three.validate(s)
    // Only keep the declared fields of an imported configuration.
    s = {
      line: s.line,
      hz: s.hz,
      seq: s.seq,
      wiring: s.wiring,
      loads: s.loads.map(({ r, l, c, open }) => ({ r, l, c, open })),
    }
  }
  if ($('dialog').open) $('dialog').close()
  const btn = (id, label) => `<button id="${id}">${label}</button>`
  const box = (id, label) => `<label>${label}<input type="number" step="any" id="${id}"></label>`
  showDialog(
    'three',
    `
    <div class="phaseTop"><div class="studyTabs">${Three.connections.map((k) => btn('ph-' + k, (k === 'delta' ? 'Δ ' : 'Y ') + txt(k))).join('')}</div>
    <div class="phBtns">${btn('phShare', txt('share'))}${btn('phCsv', txt('exportCsv'))}${btn('phReport', txt('report'))}</div></div>
    <input id="phUrl" aria-label="${txt('share')}" readonly hidden>
    <div class="phaseGrid">
    <div class="phConfig">
    <div class="phSource">${box('lineV', tr('线电压 (V RMS)', 'Line (V RMS)'))}${box('lineHz', tr('频率 (Hz)', 'Freq (Hz)'))}
    <label>${tr('相序', 'Sequence')}<select id="lineSeq"><option>ABC</option><option>ACB</option></select></label></div>
    <div class="loadTitle"><b>${tr('每支路串联负载', 'Series loads')}</b><select id="phExample" aria-label="${txt('cases')}">
      <option value="">${txt('cases')}</option>${[
        ['balanced', tr('平衡电阻', 'Balanced R')],
        ['unequal', tr('不平衡电阻', 'Unequal R')],
        ['inductive', tr('感性负载', 'Inductive')],
        ['capacitive', tr('容性负载', 'Capacitive')],
      ]
        .map(([k, t]) => '<option value="' + k + '">' + t + '</option>')
        .join('')}
    </select></div>
    <div class="phLoads"><span></span><span>R (Ω)</span><span>L (mH)</span><span>C (µF)</span><span>${tr('开路', 'Open')}</span>
    ${phases.map((k, i) => `<b id="branch${i}" style="color:${phaseColors[i]}"></b>${['r', 'l', 'c', 'open'].map((key) => `<input id="${key + i}" type="${key === 'open' ? 'checkbox' : 'number'}" step="any">`).join('')}`).join('')}</div>
    <div class="phBtns">${btn('phEqual', tr('第一行同步至全部', 'Copy first row to all'))}${btn('phReset', tr('恢复默认', 'Reset'))}</div>
    <p>${tr('L 或 C 填 0 表示省略该元件。电压、电流均为有效值，相角以电源 A 相为基准。', 'Zero L or C omits that part. RMS values, source phase A at 0°.')}</p>
    </div>
    <div class="phVisual"><div id="phMetrics"></div><div class="phPictures">
    <figure><figcaption>${tr('负载接线', 'Load wiring')}</figcaption><div id="phWiring"></div></figure>
    <figure><select id="phPlot" aria-label="${tr('三相视图', 'Phase view')}">
      <option value="vectors">${tr('相量 · 电源相电压与线电流', 'Phasors · supply U and line I')}</option>
      <option value="lineI">${tr('波形 · 线电流', 'Wave · line I')}</option>
      <option value="volts">${tr('波形 · 负载支路电压', 'Wave · branch U')}</option>
    </select><div id="phVectors"></div></figure>
    </div></div></div>
    <div role="alert" id="phError"></div>
    <div class="phTable" id="phTable"></div><p id="phNote"></p>
  `,
  )
  let result
  function fill() {
    $('lineV').value = s.line
    $('lineHz').value = s.hz
    $('lineSeq').value = s.seq
    s.loads.forEach((p, i) => {
      for (const k of ['r', 'l', 'c']) $(k + i).value = p[k]
      $('open' + i).checked = p.open
    })
    refresh()
  }
  function refresh() {
    $('phUrl').hidden = true
    for (const k of Three.connections) $('ph-' + k).setAttribute('aria-pressed', k === s.wiring)
    s.line = $('lineV').valueAsNumber
    s.hz = $('lineHz').valueAsNumber
    s.seq = $('lineSeq').value
    s.loads.forEach((p, i) => {
      const label = phaseLabels(s)[i]
      $('branch' + i).textContent = label
      p.open = $('open' + i).checked
      for (const k of ['r', 'l', 'c', 'open']) {
        $(k + i).setAttribute('aria-label', label + ' ' + k.toUpperCase())
        if (k !== 'open') p[k] = $(k + i).valueAsNumber
      }
    })
    $('phWiring').innerHTML = diagram(s)
    try {
      result = Three.solve(s)
      if (!external) phaseSession = structuredClone(s)
      $('phError').textContent = ''
      $('phMetrics').innerHTML = totals(s, result)
        .map(([k, v]) => `<div>${k}<strong>${v}</strong></div>`)
        .join('')
      const plot = $('phPlot').value
      $('phVectors').innerHTML = plot === 'vectors' ? vectors(result) : phaseWave(s, result, plot)
      $('phTable').innerHTML = metering(s, result)
      $('phNote').textContent =
        phaseSummary(s, result) +
        (plot === 'vectors'
          ? tr(
              '虚线为电源相电压，实线为线电流，两者分别缩放。',
              ' Dashed supply voltages and solid line currents use separate scales.',
            )
          : tr('波形为一个周期内的瞬时值。', ' Waves show instantaneous values over one cycle.'))
    } catch (e) {
      if (!Object.hasOwn(words, e.message)) throw e
      result = null
      for (const key of ['phMetrics', 'phTable', 'phNote', 'phVectors']) $(key).replaceChildren()
      $('phError').textContent = txt(e.message)
    }
    for (const id of ['phShare', 'phCsv', 'phReport']) $(id).disabled = !result
  }
  for (const k of Three.connections)
    $('ph-' + k).onclick = () => {
      s.wiring = k
      refresh()
    }
  $('phPlot').onchange = refresh
  document.querySelectorAll('.phConfig input,#lineSeq').forEach((input) => (input.oninput = refresh))
  $('phExample').onchange = (e) => {
    if (!e.target.value) return
    s.loads = Three.preset(e.target.value).loads
    e.target.value = ''
    fill()
  }
  $('phEqual').onclick = () => {
    s.loads = s.loads.map(() => ({ ...s.loads[0] }))
    fill()
  }
  $('phReset').onclick = () => {
    s = Three.preset()
    fill()
  }
  $('phCsv').onclick = () =>
    downloadText('ElectroLab-' + s.wiring + '.csv', phaseCSV(s, result), 'text/csv')
  $('phReport').onclick = () => phaseReport(s, result)
  $('phShare').onclick = () => {
    const url = $('phUrl')
    url.value = site + '#lab=three&data=' + encodeURIComponent(JSON.stringify(s))
    url.hidden = false
    url.focus()
    url.select()
  }
  fill()
}
$('three').onclick = () => openThree()
