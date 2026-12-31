'use strict'
function downloadText(name, data, mime) {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type: mime + ';charset=utf-8' }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
function tableHTML(columns, rows) {
  const line = (items, tag) =>
    '<tr>' + items.map((v) => '<' + tag + '>' + v + '</' + tag + '>').join('') + '</tr>'
  return (
    '<table><thead>' +
    line(columns, 'th') +
    '</thead><tbody>' +
    rows.map((row) => line(row, 'td')).join('') +
    '</tbody></table>'
  )
}
const paperStyle = `
*{box-sizing:border-box}body{margin:0 auto;max-width:810px;padding:32px 42px;font:14px/1.65 "Segoe UI","Microsoft YaHei",sans-serif;color:#172d46}
small{color:#47617c}header{display:flex;justify-content:space-between;color:#174dc0;letter-spacing:.6px;border-bottom:2px solid #2357cd;padding:0 0 8px}
h1{font-size:23px;margin:16px 0 10px}h2{font-size:16px;color:#204b95;margin:14px 0 5px;break-after:avoid}
p{margin:5px 0 9px}table{border-collapse:collapse;width:100%;font-size:12px;font-variant-numeric:tabular-nums}
th,td{padding:5px 6px;border-bottom:1px solid #d5deed;text-align:left;overflow-wrap:anywhere}th{background:#eef4ff;color:#1b457d}
tr,figure,.pair,.notes{break-inside:avoid}figure{margin:8px 0;text-align:center;border:1px solid #dce5ef;border-radius:8px;padding:8px}
svg{display:block;width:100%;height:auto;max-height:224px}figcaption{color:#435a77;font-size:12px}
.scopePrint img{display:block;width:100%;height:auto}
.scopePrint table{table-layout:fixed}
.scopePrint td,.scopePrint th{padding:4px;font-size:11px}
.scopePrint [contenteditable]{min-width:65%;max-width:100%}
@media print{.scopePrint{break-before:page}}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}.identity{display:flex;gap:12px;flex-wrap:wrap}
[contenteditable]{display:inline-block;border-bottom:1px solid #9aadc4;min-width:92px;min-height:1.5em;white-space:pre-wrap;overflow-wrap:anywhere;vertical-align:bottom}
.notes{display:block;min-height:52px;padding:6px;border:1px solid #c3d2e7}
footer{font-size:11px;color:#536787;margin-top:18px;border-top:1px solid #c3d2e7;padding-top:6px}
@page{size:A4;margin:15mm}
@media print{body{max-width:none;padding:0;font-size:10pt;print-color-adjust:exact}th,td{font-size:9pt}svg{max-height:48mm}}
@media print{
  body{line-height:1.48}
  h2{margin:10px 0 3px}
  h1{margin:11px 0 8px}
  .pair svg{max-height:44mm}
  th,td{padding:4px 5px}
  footer{margin-top:10px}
  .studyPage{break-before:page}
  .studyPage svg{max-height:95mm}
  .studyPage text{font-size:14px}
  .studyPage td,.studyPage th{padding:8px 5px}
  .studyBase svg{max-height:75mm}
}
@media screen and (max-width:550px){body{padding:12px;font-size:12px}td,th{padding:3px 2px;font-size:10px}.pair{grid-template-columns:1fr}}
`
function report(title, body, key) {
  const dialog = $('reportViewer'),
    frame = $('paper')
  const date = new Date().toLocaleDateString(en ? 'en-CA' : 'zh-CN')
  const heading = tr('仿真实验报告', 'Simulation report') + ' · ' + title
  const fields = [tr('姓名', 'Name'), tr('学号', 'Student ID'), tr('班级', 'Class')]
  const html = `<!doctype html><html lang="${en ? 'en' : 'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${heading}</title><style>${paperStyle}</style></head><body>
  <header><b>ElectroLab　/　APP_PACKAGE_VERSION</b><span>${date}</span></header><h1>${heading}</h1>
  <div class="identity">${fields.map((label) => `<label>${label} <span contenteditable="plaintext-only" aria-label="${label}"></span></label>`).join('')}</div>
  ${body}
  <h2>${tr('个人记录与误差分析', 'Observations and error analysis')}</h2>
  <div contenteditable="plaintext-only" class="notes" aria-label="${tr('个人记录', 'Notes')}"></div>
  <footer>${tr('数据来源为理想电路仿真。实际器件的公差、寄生参数和测量误差需另行验证。', 'Ideal circuit simulation. Verify tolerances, parasitics and instrument errors separately.')}</footer></body></html>`
  $('reportActions').innerHTML = `<strong>${txt('report')}</strong><span class="spacer"></span>
  <button id="htmlDownload" disabled>${tr('下载 HTML', 'Save HTML')}</button>
  <button class="primary" id="printReport" disabled>${tr('打印 / PDF', 'Print / PDF')}</button>
  <button id="dismissReport" aria-label="${txt('close')}">${icon('close')}</button>`
  frame.onload = () => {
    if (!frame.contentDocument?.querySelector('.notes')) return
    for (const field of frame.contentDocument.querySelectorAll('[data-theory]')) {
      field.oninput = () => {
        const raw = field.textContent.trim()
        const theory = Number(raw)
        const error = Math.abs((Number(field.dataset.theory) - theory) / theory) * 100
        field.closest('tr').lastElementChild.textContent = !raw ? '—'
          : !Number.isFinite(theory) ? tr('请输入数值', 'Enter a number')
          : !theory || !Number.isFinite(error) ? tr('未定义', 'Undefined') : round(error,5) + '%'
      }
    }
    $('htmlDownload').disabled = $('printReport').disabled = false
  }
  frame.srcdoc = html
  $('htmlDownload').onclick = () => {
    const snapshot = frame.contentDocument.documentElement.cloneNode(true)
    // Only copy plain student-entered text into the offline file.
    snapshot
      .querySelectorAll('[contenteditable]')
      .forEach((node) => (node.textContent = node.textContent))
    // The saved document is script-free. Freeze theory and error together.
    snapshot.querySelectorAll('[data-theory]').forEach(node => node.removeAttribute('contenteditable'))
    downloadText(
      'ElectroLab-' + key + '-report.html',
      '<!doctype html>' + snapshot.outerHTML,
      'text/html',
    )
  }
  $('printReport').onclick = () => frame.contentWindow.print()
  $('dismissReport').onclick = () => dialog.close()
  dialog.onclose = () => {
    frame.onload = null
    frame.srcdoc = ''
  }
  dialog.setAttribute('aria-label', heading)
  dialog.showModal()
}
const section = (title, content) => '<h2>' + title + '</h2>' + content
function phaseReport(s, r) {
  const delta = s.wiring === 'delta',
    labels = phaseLabels(s)
  const rows = s.loads.map((p, i) => [
    labels[i],
    p.r,
    p.l,
    p.c,
    p.open ? txt('opened') : phValue(r.z[i], 'Ω'),
  ])
  const law = delta
    ? tr(
        '支路承受线电压。线电流由相邻支路电流相减，例如 Iₐ = Iₐᵦ − I꜀ₐ。',
        'Each branch sees the line voltage. I_A = I_AB − I_CA.',
      )
    : s.wiring === 'yn'
      ? tr(
          '星点与电源中性点等电位。中线回流为三条线电流的相量和。',
          'The neutral fixes the star point. Return current is the phasor sum of the line currents.',
        )
      : tr(
          '星点悬浮。用 Uₙ′ = Σ(YₖUₖ)/ΣYₖ 求位移电压，再由各支路压差求电流。',
          'Floating star point. Compute U_N′ = Σ(Yk Uk)/ΣYk before solving branch currents.',
        )
  const balanced = s.loads.every((p) => !p.open && ['r', 'l', 'c'].every((k) => p[k] === s.loads[0][k]))
  const theory = balanced
    ? tr('平衡负载下，', 'For balanced loads, ') +
      (delta ? 'Uph = UL, IL = √3 Iph' : 'Uph = UL / √3, IL = Iph') +
      ' · ' +
      tr('线电流', 'Line current') +
      ' = ' +
      phNum(mag(r.lineI[0]), 'A')
    : tr('支路电压范围为 ', 'Branch voltages range from ') +
      phNum(Math.min(...r.volts.map(mag)), 'V') +
      tr(' 至 ', ' to ') +
      phNum(Math.max(...r.volts.map(mag)), 'V') +
      tr('。三条线电流的相量和为 ', '. The phasor sum of line currents is ') +
      phValue(r.neutral, 'A')
  const compare =
    tr(
      '保持电源与各支路阻抗不变，三种接法的总有功功率分别为',
      'Total active power with identical supply and branch impedances',
    ) +
    ' ' +
    Three.connections
      .map((wiring, i) => {
        const name = ['Yₙ', 'Y', 'Δ'][i]
        try {
          return name + ' ' + phNum(Three.solve({ ...s, wiring }).p, 'W')
        } catch (e) {
          if (e.message !== 'phaseFloating') throw e
          return name + ' —'
        }
      })
      .join(' · ')
  report(
    txt('three') + ' / ' + txt(s.wiring),
    section(
      tr('目的与原理', 'Objective and method'),
      '<p>' +
        tr(
          '分析接法和负载对线电流及功率的影响。',
          'Study how connections and loads affect current and power. ',
        ) +
        law +
        '</p>',
    ) +
      section(
        tr('电源与负载', 'Supply and loads'),
        `<p>${s.seq} · ${s.hz} Hz · ${tr('线电压', 'Line voltage')} ${s.line} V RMS · ${tr('电源相电压', 'Phase voltage')} ${phNum(mag(r.supply[0]), 'V')} RMS</p>` +
          tableHTML([tr('支路', 'Branch'), 'R (Ω)', 'L (mH)', 'C (µF)', 'Z'], rows) +
          `<div class="pair"><figure>${diagram(s)}<figcaption>${txt(s.wiring)}</figcaption></figure><figure>${vectors(r)}<figcaption>${tr('虚线为电源相电压，实线为线电流，分别归一化', 'Dashed supply U and solid line I, separately scaled')}</figcaption></figure></div>`,
      ) +
      section(
        tr('仿真数据 · 有效值，相角参考 A 相', 'RMS results · phase A reference'),
        metering(s, r) +
          '<p>' +
          totals(s, r)
            .map(([k, v]) => k + ' = ' + v)
            .join('　') +
          '</p>',
      ) +
      section(
        tr('结果分析', 'Interpretation'),
        '<p>' + theory + '</p><p>' + phaseSummary(s, r) + '</p><p>' + compare + '</p>',
      ),
    s.wiring,
  )
}
function circuitFigure() {
  const original = board.querySelector('g'),
    { x, y, width, height } = original.getBBox()
  const copy = original.cloneNode(true)
  copy.removeAttribute('transform')
  copy.querySelectorAll('#draftWire,#marquee').forEach((e) => e.remove())
  copy.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - 14} ${y - 14} ${width + 28} ${height + 28}">${copy.outerHTML}</svg>`
}
function measurementReport(r) {
  const {cfg} = boardScopeSettings(r)
  let capture
  try {
    capture = scopeCapture(r)
  } catch {
    return '<p>' + tr('时基过大，请缩小主示波器时基后生成波形。','Reduce the scope time base to include a plot.') + '</p>'
  }
  const view = scopeView(scopeSignals(r,capture,cfg), cfg)
  if (!view.traces.length) return ''
  const image = scopeImage(view,cfg).toDataURL('image/png')
  const refs = []
  const addReference = (key,value,unit) => {
    const name = key + ' (' + unit + ')'
    refs.push([name, round(value,7),
      `<span contenteditable="plaintext-only" data-theory="${value}" aria-label="${name}"></span>`, '—'])
  }
  for (const c of view.traces) {
    addReference(c.name+' RMS',c.stats.rms,c.unit)
    addReference(c.name+' pp',c.stats.pp,c.unit)
    if (c.stats.hz != null) addReference(c.name+' f',c.stats.hz,'Hz')
  }
  if (view.power) addReference(cfg.branch+' P',view.power.p,'W')
  return '<div class="scopePrint">' + section(txt('precisionScope'),
    `<figure><img alt="${txt('scope')}" src="${image}"><figcaption>${cursorText(view)}</figcaption></figure>` +
    '<p>' + tr('全窗采样','Full capture') + ' ' + fmt(view.times.at(-1),'s',5) +
    ' · ' + triggerText(view,cfg) + '</p>' +
    tableHTML(scopeColumns(),view.traces.map(scopeRow)) +
    (view.power ? '<p>' + cfg.branch + ' · ' + powerMetrics(view.power).map(x => x.join(' = ')).join('　') +
      '</p><small>' + powerNote(r,cfg.branch) + '</small>' : '')) +
    section(tr('理论值与相对误差','Theory and relative error'),
      '<p>' + tr('按表中单位填写理论值。相对误差 = |测量值 − 理论值| / |理论值| × 100%。',
        'Use the listed units. Relative error = |measured − theoretical| / |theoretical| × 100%.') + '</p>' +
      tableHTML([tr('测量项','Quantity'),tr('测量值','Measured'),tr('理论值','Theory'),tr('相对误差','Relative error')],refs)) +
    '</div>'
}
function circuitReport(study = null) {
  // Reports use the current snapshot, even if the main scope is frozen.
  let z
  try {
    z = study?.snapshot || solveBoard()
  } catch (e) {
    if (!study) return toast(txt(e.message))
  }
  const sources = d.parts.filter(source)
  const name = txt(circuitKind())
  const rows = d.parts
    .filter((p) => p.type !== 'G')
    .map((p) => {
      const t = p.type
      const val = limits[t]
        ? (t === 'F'
            ? waveName(p.shape) +
              ' · ' +
              fmt(p.value * 2, 'V', 6) +
              ' pp · ' +
              tr('偏置 ', 'Offset ') +
              fmt(p.offset, 'V', 5) +
              (p.shape === 'pwm' ? ' · ' + p.duty + '%' : '')
            : (t === 'O' ? '±' : t === 'Q' || t === 'T' ? 'β = ' : '') +
              fmt(p.value, unit[t], 6)) +
          (EL.isAC(p) ? ' · ' + fmt(p.f, 'Hz', 6) + ' ∠' + (p.phase || 0) + '°' : '') +
          (t === 'P' ? ' · ' + p.tap + '%' : '')
        : t === 'S'
          ? txt(p.closed ? 'closed' : 'opened')
          : '—'
      const read = (field, u) => {
        const value = EL.reading(z, field, p.id)
        return value == null ? '—' : fmt(value, u, 5)
      }
      const reference = t === 'O' ? ' · Vout / Iin(OUT)' : t === 'Q' || t === 'T' ? ' · VCE / IC' : ''
      return [p.id, txt(t) + reference, val, read('differences', 'V'), read('currents', 'A')]
    })
  const f = sources.find(EL.isAC)?.f || 0
  const base = z?.transient
    ? tr('电路与瞬态测量', 'Circuit and transient measurements')
    : tr('初始电路与稳态工作点', 'Circuit and steady-state operating point')
  const desc = z?.transient
    ? tr('上电起算 · 电压电流为时间窗内有效值 · ', 'From startup · Window RMS readings · ') +
      fmt(z.transient.span, 's', 6)
    : z?.periodic
      ? tr(
          '周期稳态 · 求解至第 127 次谐波，读数为近似有效值',
          'Periodic steady state · up to harmonic 127, approximate RMS readings',
        )
      : f
        ? (z?.tones ? tr('多频叠加', 'Superposition') : fmt(f, 'Hz', 6)) +
          ' · ' +
          tr(
            '发生器取峰峰值，其余交流源取峰值，表中读数为有效值',
            'Generator Vpp, other AC source peaks, RMS readings',
          )
        : 'DC · ' + tr('0 端至 1 端为正方向', 'Positive from pin 0 to pin 1')
  let content =
    section(
      tr('实验目的', 'Objective'),
      '<p>' +
        (z?.transient
          ? tr(
              '观察实际激励下的上电波形，比较两个测量点的电压。',
              'Compare startup voltages at the two probes using the configured sources.',
            )
          : study
            ? study.mode === 'step'
              ? tr(
                  '观察零初始储能下两个测量点对阶跃输入的响应。',
                  'Observe the zero-state step response at both probes.',
                )
              : tr(
                  '测量 CH2 相对 CH1 的幅频与相频特性。',
                  'Measure the gain and phase of CH2 relative to CH1.',
                )
            : tr(
                '用节点分析法计算工作点，对比各支路电压与电流。',
                'Use nodal analysis to compare branch voltages and currents.',
              )) +
        '</p>',
    ) +
    section(
      base,
      `<figure>${circuitFigure()}<figcaption>${desc} · CH1 = ${d.probes[0] || '—'} · CH2 = ${d.probes[1] || '—'}</figcaption></figure>` +
        tableHTML(['ID', txt('parts'), tr('参数', 'Value'), 'U', 'I'], rows),
    )
  if (study) {
    const { mode, rows: samples, index } = study,
      step = mode !== 'sweep'
    const cols = step
      ? ['t (s)', 'CH1 (V)', 'CH2 (V)']
      : ['f (Hz)', 'G (dB)', 'φ (°)', 'CH1 peak (V)', 'CH2 peak (V)']
    const devices = Studies.deviceColumns(study.snapshot)
    cols.push(...devices.map(([name]) => name))
    const sample = (i) =>
      [...samples[i], ...devices.map(([, v]) => v[i])].map((v) => (v == null ? '—' : round(v, 6)))
    const graph = $('trace').cloneNode(true)
    graph.setAttribute('viewBox', '0 0 ' + $('trace').clientWidth + ' ' + $('trace').clientHeight)
    graph.querySelectorAll('text').forEach((t) => {
      t.setAttribute('font-size', '11')
      t.setAttribute('fill', '#405675')
    })
    graph.querySelectorAll('[stroke="#314662"]').forEach((a) => a.setAttribute('stroke', '#d1dbea'))
    for (const [a, b] of [
      ['#68c2ff', '#1066b4'],
      ['#ffb754', '#ad5200'],
      ['#ebf1ff', '#5f7890'],
    ]) {
      graph.querySelectorAll('[stroke="' + a + '"]').forEach((n) => n.setAttribute('stroke', b))
      graph.querySelectorAll('[fill="' + a + '"]').forEach((n) => n.setAttribute('fill', b))
    }
    const end = samples.length - 1,
      selected = [
        ...new Set([
          0,
          Math.floor(end / 4),
          Math.floor(end / 2),
          Math.floor((3 * end) / 4),
          end,
          index,
        ]),
      ].sort((a, b) => a - b)
    content =
      '<div class="studyBase">' +
      content +
      '</div><div class="studyPage">' +
      section(
        txt(mode),
        `<p>${mode === 'transient' ? txt('transientNote') : step ? stepLabel() : tr('所有交流源同步扫频，发生器取基波，直流源的交流分量为零。增益为 20 log₁₀(|CH2| / |CH1|)。', 'Synchronous fundamental sweep, DC suppressed. Gain 20 log₁₀(|CH2| / |CH1|).')}</p><figure>${graph.outerHTML}<figcaption>${step ? 'CH1 / CH2' : 'G / φ'} · ${tr('蓝线 / 橙线', 'Blue / orange')} · ${samples.length} ${tr('个采样点', 'samples')}</figcaption></figure>` +
          tableHTML(
            cols.slice(0, 3),
            selected.map((i) => sample(i).slice(0, 3)),
          ) +
          (devices.length
            ? tableHTML(
                ['ID', 'U (V)', 'I (A)', tr('游标状态', 'Cursor state')],
                Object.keys(study.snapshot.transient.states).map((id, j) => {
                  const [u, i, region] = sample(index).slice(3 + j * 3, 6 + j * 3)
                  return [id, u, i, deviceStatus(study.snapshot.transient.deviceTypes[id], Number(region))]
                }),
              )
            : ''),
      ) +
      section(
        tr('游标读数', 'Cursor'),
        '<p>' +
          sample(index)
            .slice(0, 3)
            .map((v, i) => cols[i] + ' = ' + v)
            .join('　') +
          '</p>',
      ) +
      '</div>'
  } else {
    const [a, b] = z.signals
    const measured = z.signals.map(
      (v, i) =>
        'CH' +
        (i + 1) +
        ' = ' +
        (v
          ? z.tones || z.transient
            ? fmt(EL.reading(z, 'signals', i), 'V', 5) + ' RMS'
            : f
              ? phValue(v, 'V')
              : fmt(v[0], 'V', 5)
          : '—'),
    )
    if (z.periodic || z.transient)
      z.signals.forEach((s, i) => {
        if (s)
          measured.push(
            'CH' +
              (i + 1) +
              tr(' 平均值', ' mean') +
              ' = ' +
              fmt(EL.measure(z, 'signals', i).dc, 'V', 5),
          )
      })
    if (!z.transient && !z.tones && a && b && mag(a) > 1e-12 && mag(b) > 1e-12) {
      measured.push(txt('gain') + ' = ' + (20 * Math.log10(mag(b) / mag(a))).toFixed(3) + ' dB')
      if (f)
        measured.push(
          txt('phase') + ' = ' + (((phase(b) - phase(a) + 540) % 360) - 180).toFixed(2) + '°',
        )
    }
    const power = sources.reduce((sum, p) => sum + EL.supplied(z, p.id), 0)
    content += section(
      tr('结果分析', 'Results'),
      '<p>' +
        measured.join('　') +
        '</p><p>' +
        tr('电源输出有功功率', 'Active power supplied') +
        ' = ' +
        phNum(power, 'W') +
        (f && !z.tones && !z.transient
          ? ' · ' + tr('通道相量按峰值标注', 'Probe phasors use peak values')
          : '') +
        '</p>',
    )
  }
  if (!study) content += measurementReport(z)
  report(name + (study ? ' / ' + txt(study.mode) : ''), content, study?.mode || d.key)
}
$('report').onclick = () => circuitReport()
