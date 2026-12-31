'use strict'
const shapeIcon = (shape) =>
  ({
    sine: 'M-16 0C-11 -17 -5 -17 0 0S11 17 16 0',
    square: 'M-16 9H-10V-9H4V9H16',
    triangle: 'M-16 0L-8 -11 8 11 16 0',
    pwm: 'M-16 9H-12V-9H-4V9H7V-9H15V9',
  })[shape]
const waveName = (shape) => txt(shape === 'pwm' ? 'pulseWave' : shape)

// Cache only the plotted points for a solved snapshot. Cursor readings still
// use the exact requested time. Include both sides of pulse edges even on mobile.
function periodicTrace(r, i, duration, count) {
  const wave = r.periodic,
    g = wave.g
  const cache = (wave.traces ??= [])
  if (cache[i]?.duration === duration && cache[i].count === count) return cache[i].points
  const xs = Array.from({ length: count + 1 }, (_, j) => j / count)
  const start = g.phase / 360 || 0,
    cycles = g.f * duration
  const corners = g.shape === 'triangle' ? [0.25, 0.75] : [0, g.shape === 'pwm' ? g.duty / 100 : 0.5]
  for (let k = Math.floor(start); k <= start + cycles; k++) {
    for (const edge of corners) {
      const x = (k + edge - start) / cycles
      if (x > 0 && x < 1) xs.push(Math.max(0, x - 1e-9), Math.min(1, x + 1e-9))
    }
  }
  const points = xs.sort((a, b) => a - b).map((x) => [x, EL.sample(r, i, x * duration)])
  cache[i] = { duration, count, points }
  return points
}
function periodicPeak(r) {
  const wave = r.periodic
  if (wave.peak) return wave.peak
  let peak = 1e-12
  for (let i = 0; i < 2; i++) {
    if (!r.signals[i]) continue
    // Bound unrelated frequencies independently from the periodic trace.
    const varied = r.tones.some((t) => Math.abs(t.f / wave.g.f - Math.round(t.f / wave.g.f)) > 1e-8)
    if (varied) {
      const direct = Math.abs(wave.gains[i]) * (wave.g.value + Math.abs(wave.g.offset))
      peak = Math.max(peak, direct + wave.residuals.reduce((s, row) => s + EL.mag(row[i]), 0))
    } else {
      for (let j = 0; j < 512; j++)
        peak = Math.max(peak, Math.abs(EL.sample(r, i, j / (512 * wave.g.f))))
    }
  }
  return (wave.peak = peak)
}

function generatorPanel(p) {
  const field = (id, name, value, unit, min, max) =>
    `<label>${name}<span class="control"><input type="number" id="gen${id}" min="${min}" max="${max}" step="any" value="${value}"><small>${unit}</small></span></label>`
  return `<div class="generator">
    <div class="shapes">${EL.shapes.map((shape) => `<button data-shape="${shape}" aria-pressed="${p.shape === shape}"><svg viewBox="-20 -15 40 30" aria-hidden="true"><path d="${shapeIcon(shape)}"/></svg>${waveName(shape)}</button>`).join('')}</div>
    <div class="genFields">
      ${field('Hz', txt('frequency'), p.f, 'Hz', 0.1, 1e6)}
      ${field('Vpp', en ? 'Peak to peak' : '峰峰值', round(2 * p.value, 12), 'V', 0.02, 2000)}
      ${field('Offset', en ? 'Offset' : '偏置', p.offset, 'V', -1000, 1000)}
      ${field('Phase', en ? 'Phase' : '初相角', p.phase || 0, '°', -360, 360)}
    </div>
    <div id="pulseAdjust" ${p.shape === 'pwm' ? '' : 'hidden'}>
      <label class="label" for="genDuty">${en ? 'Duty cycle' : '占空比'}<span class="control"><input id="genDuty" type="number" step="any" min="1" max="99" value="${p.duty}"><small>%</small></span></label>
      <input id="dutySlider" type="range" min="1" max="99" step="1" value="${p.duty}" aria-label="${en ? 'Duty cycle' : '占空比'}">
    </div>
    <div id="generatorInfo"></div></div>`
}
function bindGenerator(p) {
  function refresh() {
    const duty = p.shape === 'pwm' ? p.duty : 50
    $('pulseAdjust').hidden = p.shape !== 'pwm'
    $('dutySlider').style.setProperty('--at', ((p.duty - 1) / 98) * 100 + '%')
    const width = ['pwm', 'square'].includes(p.shape)
    $('generatorInfo').innerHTML =
      `<span>${en ? 'Output' : '输出'} <b>${fmt(p.offset - p.value, 'V', 4)} … ${fmt(p.offset + p.value, 'V', 4)}</b></span><span>${width ? (en ? 'Pulse width' : '高电平时间') : en ? 'Period' : '周期'} <b>${fmt((width ? duty / 100 : 1) / p.f, 's', 5)}</b></span>`
  }
  function apply(k, val, slide = false) {
    if (p[k] === val) return
    if (!slide || !gesture) remember()
    if (slide) gesture = true
    p[k] = val
    refresh()
    update(true, true)
  }
  document.querySelectorAll('[data-shape]').forEach((btn) => {
    btn.onclick = () => {
      apply('shape', btn.dataset.shape)
      document
        .querySelectorAll('[data-shape]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.shape === p.shape))
    }
  })
  for (const [id, key] of Object.entries({
    Hz: 'f',
    Vpp: 'value',
    Offset: 'offset',
    Phase: 'phase',
    Duty: 'duty',
  })) {
    const input = $('gen' + id),
      factor = key === 'value' ? 2 : 1
    input.onkeydown = (e) => {
      if (e.key === 'Enter') input.blur()
    }
    input.onchange = () => {
      if (!Number.isFinite(input.valueAsNumber) || !input.validity.valid) {
        input.value = (p[key] || 0) * factor
        return toast(txt('range') + ' · ' + input.min + ' … ' + input.max)
      }
      if (key === 'duty') $('dutySlider').value = input.value
      apply(key, input.valueAsNumber / factor)
    }
  }
  const slider = $('dutySlider')
  slider.oninput = () => {
    $('genDuty').value = slider.value
    apply('duty', slider.valueAsNumber, true)
  }
  slider.onchange = slider.onblur = () => (gesture = null)
  refresh()
}

function openBench() {
  if (!result || dirty) return toast(txt(dirty ? 'waiting' : err || 'noresult'))
  const r = result
  const all = Object.keys(r.volts).filter((k) => r.volts[k])

  const branches = d.parts.filter((p) => EL.measure(r, 'currents', p.id))
  const options = (keys, selected) =>
    keys.map((k) => `<option ${k === selected ? 'selected' : ''} value="${k}">${k}</option>`).join('')
  const first = [d.probes[1], d.probes[0]].find((k) => r.volts[k]) || all[0]
  const black = d.parts.find((p) => p.type === 'G').id + ':0'
  showDialog(
    'bench',
    `<div class="studyBar"><div class="studyTabs">
    <button id="dmmTab" aria-pressed="true">${tr('数字万用表', 'Multimeter')}</button>
    <button id="spectrumTab" aria-pressed="false">${tr('频谱仪', 'Spectrum')}</button>
    <button id="powerTab">${tr('功率计', 'Power')}</button></div>
    <button id="saveSpectrum" hidden>${icon('download')}${txt('exportCsv')}</button></div>
    <div id="dmmBody">
      <div id="dmmScreen" class="instrumentScreen" aria-live="polite"></div>
      <div class="ranges">${['V', 'A', 'Ω'].map((unit, i) => `<button data-range="${i}" aria-pressed="${i === 0}" ${i === 1 && !branches.length ? 'disabled' : ''}>${unit}　${[tr('电压', 'Voltage'), tr('电流', 'Current'), tr('电阻', 'Resistance')][i]}</button>`).join('')}</div>
      <div class="leads" id="terminals">
        <label><b>+</b>${tr('红表笔', 'Positive')}<select id="positive">${options(all, first)}</select></label>
        <button id="swapLeads" title="${tr('交换表笔', 'Swap leads')}">⇄</button>
        <label><b>−</b>COM<select id="negative">${options(all, black)}</select></label>
      </div>
      <label id="branchLabel" hidden>${tr('测量支路', 'Branch')}<select id="branch">${options(
        branches.map((p) => p.id),
        active()?.id || branches.find((p) => p.type === 'R')?.id,
      )}</select></label>
      <p id="meterNote"></p>
    </div>
    <div id="spectrumBody" hidden>
      <div id="spectrumScreen" class="instrumentScreen"></div>
      <div class="spectrumControls"><select id="specChannel" aria-label="${tr('通道', 'Channel')}"><option value="0">CH1</option><option value="1">CH2</option></select>
        <input type="range" id="specCursor" min="0" step="1" aria-label="${tr('谱线游标', 'Spectral cursor')}">
        <output id="specIndex"></output></div>
      <p id="specNote"></p>
    </div>`,
  )
  if (r.transient) {
    $('spectrumTab').disabled = true
    document.querySelector('[data-range="2"]').disabled = true
  }
  let range = 0
  const plus = $('positive'),
    minus = $('negative')
  function measure() {
    $('terminals').hidden = range === 1
    $('branchLabel').hidden = range !== 1
    const unit = ['V', 'A', 'Ω'][range],
      a = plus.value,
      b = minus.value
    let primary,
      detail = '',
      note
    if (range === 2) {
      try {
        primary = fmt(EL.resistance(d, a, b), 'Ω', 6)
      } catch {
        primary = 'OL'
      }
      note = tr(
        '测量两点间的直流等效电阻。电压源短路，电流源开路，电容开路，电感短路。OL 表示开路或直流方程无唯一解。',
        'DC equivalent with voltage sources and inductors shorted, current sources and capacitors open. OL indicates an open or singular DC network.',
      )
    } else {
      const m =
        range === 0 ? EL.measure(r, 'volts', a, b) : EL.measure(r, 'currents', $('branch').value)
      primary = fmt(r.transient || r.f ? m?.rms : m?.dc, unit, 6)
      detail = `<div class="subRead"><span>DC <b>${fmt(m?.dc, unit, 5)}</b></span><span>AC RMS <b>${fmt(m?.ac, unit, 5)}</b></span></div>`
      note = range
        ? tr(
            '正方向为 0 端流入，电位器读数取 0 端支路。电流取自仿真，不改变接线。',
            'Positive current enters pin 0. For potentiometers this is the pin 0 branch. Wiring stays unchanged.',
          )
        : tr(
            '红表笔减 COM。主读数为总有效值，纯直流时保留正负号。换表笔不改变示波器探头。',
            'Positive minus COM. Total RMS for AC signals, signed voltage for DC. Leads are independent of scope probes.',
          )
    }
    $('dmmScreen').innerHTML =
      `<div class="instrumentLine"><span>${range === 1 ? $('branch').value : a + ' − ' + b}</span><span>${range === 2 ? 'Ω' : r.transient ? 'RMS · ' + fmt(r.transient.span, 's') : r.f ? 'AC + DC RMS' : 'DC'}</span></div><output id="dmmValue">${primary}</output>${detail}`
    if (r.transient)
      note = tr(
        '主读数为时间窗内的总有效值。DC 为带符号平均值，AC RMS 为去均值后的有效值。瞬态下停用电阻档和频谱。',
        'Window RMS. DC is the signed mean, AC RMS excludes the mean. Resistance and spectrum are unavailable in transient mode.',
      )
    $('meterNote').textContent =
      note +
      (range !== 2 && r.periodic
        ? tr(
            ' 非正弦交流按 127 次谐波近似。',
            ' Non-sinusoidal AC is approximated through harmonic 127.',
          )
        : '')
  }
  document.querySelectorAll('[data-range]').forEach(
    (b) =>
      (b.onclick = () => {
        range = Number(b.dataset.range)
        document
          .querySelectorAll('[data-range]')
          .forEach((x) => x.setAttribute('aria-pressed', x === b))
        measure()
      }),
  )
  plus.onchange = minus.onchange = $('branch').onchange = measure
  $('swapLeads').onclick = () => {
    const a = plus.value
    plus.value = minus.value
    minus.value = a
    measure()
  }
  measure()
  let rows = []
  const channel = $('specChannel'),
    cursor = $('specCursor')
  if (!r.signals[0] && r.signals[1]) channel.value = '1'
  function drawSpectrum() {
    const i = Number(channel.value),
      k = Number(cursor.value),
      row = rows[k],
      screen = $('spectrumScreen')
    if (!row) {
      screen.textContent = txt('choose')
      $('specIndex').textContent = '—'
      $('specNote').textContent = ''
      return
    }
    const max = Math.max(1e-12, ...rows.map((s) => s[1]))
    const visible = screen.clientWidth < 420 ? 8 : 16
    const start = Math.max(0, Math.min(k - visible / 2 + 1, rows.length - visible)),
      bars = rows.slice(start, start + visible)
    const step = 540 / bars.length
    const peak = rows[0][0] === 0 ? 1 : 0
    const fundamental = rows[peak]
    const harmonic =
      fundamental &&
      fundamental[1] > 1e-12 &&
      rows.every((s) => Math.abs(s[0] / fundamental[0] - Math.round(s[0] / fundamental[0])) < 1e-8)
    const thd = harmonic
      ? round((100 * Math.hypot(...rows.slice(peak + 1).map((s) => s[1]))) / fundamental[1], 4) + '%'
      : '—'
    const m = EL.measure(r, 'signals', i)
    const label = (j) => (j === 0 ? 'DC' : fmt(j, 'Hz', 5))
    screen.innerHTML = `<div class="instrumentLine"><span>CH${i + 1} · ${label(row[0])}</span><span id="specReading">${fmt(row[1], 'V', 5)} RMS</span></div>
      <svg id="specPlot" viewBox="0 0 560 178" role="img" aria-label="${tr('电压有效值频谱', 'Voltage RMS spectrum')}">
      ${[12, 47, 82, 117, 152].map((y) => `<path d="M10 ${y} H550" stroke="#273b4d"/>`).join('')}
      ${bars
        .map(([f, amp], j) => {
          const x = 10 + step * (j + 0.5),
            h = (140 * amp) / max,
            w = Math.min(42, step * 0.56),
            n = j + start
          return `<g data-bin="${n}"><title>${label(f)} · ${fmt(amp, 'V', 5)}</title>
          <rect x="${x - step / 2}" y="0" width="${step}" height="178" fill="${n === k ? '#ffffff12' : 'transparent'}"/>
          <rect x="${x - w / 2}" y="${152 - h}" width="${w}" height="${h}" rx="2" fill="${n === k ? 'white' : trace[i]}"/>
          <text x="${x}" y="170" text-anchor="middle" fill="#bdd0e0" font-size="${visible === 8 ? 21 : 12}">${f === 0 ? 'DC' : harmonic ? Math.round(f / fundamental[0]) : n + 1}</text></g>`
        })
        .join('')}</svg>
      <div class="subRead"><span>${tr('总有效值', 'Total RMS')} <b>${fmt(m.rms, 'V', 5)}</b></span><span>THD <b>${thd}</b></span></div>`
    $('specIndex').textContent = k + 1 + ' / ' + rows.length
    cursor.style.setProperty('--at', (100 * k) / Math.max(1, rows.length - 1) + '%')
    $('specNote').textContent =
      (harmonic
        ? tr(
            '横轴为谐波次数。THD 只计已求解的谐波，不含直流。',
            'Harmonic order. THD includes resolved harmonics only, excluding DC.',
          )
        : tr(
            '横轴为谱线序号。无基波或含非整数倍频率时不显示 THD。',
            'Line index. THD requires a fundamental and integer harmonics.',
          )) + tr(' 点击谱线或移动游标读数。', ' Click a bar or move the cursor to inspect.')
    $('specPlot').onclick = (e) => {
      const bin = e.target.closest('[data-bin]')
      if (bin) {
        cursor.value = bin.dataset.bin
        drawSpectrum()
      }
    }
  }
  function spectrum() {
    const i = Number(channel.value)
    rows = EL.spectrum(r, i)
    cursor.max = Math.max(0, rows.length - 1)
    cursor.value = Math.max(
      0,
      rows.findIndex((row) => row[0] > 0),
    )
    cursor.disabled = rows.length < 2
    $('saveSpectrum').disabled = !rows.length
    drawSpectrum()
  }
  channel.onchange = spectrum
  cursor.oninput = drawSpectrum
  $('saveSpectrum').onclick = () =>
    downloadText(
      'ElectroLab-CH' + (1 + Number(channel.value)) + '-spectrum.csv',
      ['frequency_Hz,voltage_rms_V,phase_deg', ...rows.map((x) => x.join(',')), ''].join('\r\n'),
      'text/csv',
    )
  function tab(spec) {
    $('dmmBody').hidden = spec
    $('spectrumBody').hidden = $('saveSpectrum').hidden = !spec
    $('dmmTab').setAttribute('aria-pressed', !spec)
    $('spectrumTab').setAttribute('aria-pressed', spec)
    if (spec) spectrum()
  }
  $('dmmTab').onclick = () => tab(false)
  $('spectrumTab').onclick = () => tab(true)
  $('powerTab').onclick = () => openPrecisionScope('power')
}
