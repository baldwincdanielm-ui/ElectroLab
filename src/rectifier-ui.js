'use strict'
// A separate bench: the linear board and its saved snapshot never enter this solver.
const openRect = (() => {
  const { defaults, ranges, solve, validate } = Rectifier
  const keys = Object.keys(ranges)
  let session = { ...defaults }
  const modeText = (mode) =>
    mode === 'bridge' ? tr('桥式全波', 'Full bridge') : tr('半波', 'Half wave')
  const pathName = (s, p) =>
    !p.on ? tr('截止', 'Off') : s.mode === 'half' ? 'D1' : p.vin > 0 ? 'D1 + D2' : 'D3 + D4'
  const pct = (n) => (n == null ? '—' : round(100 * n, 4) + '%')
  function diagram(s, p) {
    const bridge = s.mode === 'bridge'
    const muted = '#92a3b8',
      active = 'var(--phase-b, #008368)',
      load = 'var(--phase-a, #bd580c)'
    const color = p.on ? active : muted
    const output = p.vout > 0 ? load : muted
    const wire = (d, stroke) => `<path d="${d}" stroke="${stroke}" fill="none" stroke-width="2.2"/>`
    const label = (x, y, text, fill = 'var(--axis-label, #435875)') =>
      `<text x="${x}" y="${y}" fill="${fill}">${text}</text>`
    const dot = (x, y, fill) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${fill}"/>`
    function diode(n, x, y, angle, length, enabled, dx, dy) {
      const ink = enabled ? active : muted
      return `<g transform="translate(${x} ${y}) rotate(${angle})">
        ${wire('M-' + length + ' 0H' + length, ink)}
        <path d="M-9 -10V10L8 0Z" fill="${ink}"/>${wire('M8 -11V11', ink)}
        </g>${label(x + dx, y + dy, 'D' + n, enabled ? active : 'var(--axis-label, #546881)')}`
    }
    const pos = p.on && p.vin > 0,
      neg = p.on && p.vin < 0
    const parts = bridge
      ? wire('M22 68V28H144 M22 104V144H144', color) +
        // A (top) and B (bottom) are the AC terminals. The negative return jumps over B.
        wire('M86 86V137a7 7 0 0 0 0 14V176H318 M202 86H220V28H318', output) +
        diode(1, 173, 57, 45, 41, pos, 17, -9) +
        diode(2, 115, 115, 45, 41, pos, -17, 13) +
        diode(3, 173, 115, -45, 41, neg, 18, 15) +
        diode(4, 115, 57, -45, 41, neg, -16, -10) +
        dot(144, 28, color) +
        dot(144, 144, color) +
        dot(202, 86, output) +
        dot(86, 86, output) +
        label(144, 18, 'A') +
        label(144, 163, 'B') +
        label(209, 76, '+', load) +
        label(74, 91, '−')
      : wire('M22 68V28H96 M22 104V176H318', color) +
        diode(1, 146, 28, 0, 50, pos, 0, -15) +
        wire('M196 28H318', output) +
        label(211, 18, '+', load) +
        label(211, 168, '−')
    return `<svg viewBox="0 0 354 192" text-anchor="middle" font-size="13" font-weight="600" role="img" aria-label="${modeText(s.mode)} · ${pathName(s, p)}">
      ${parts}
      <rect x="44" y="21" width="35" height="14" fill="var(--bg, white)" stroke="${color}" stroke-width="2"/>
      ${label(61, 14, 'Rₛ')}<circle cx="22" cy="86" r="18" fill="var(--bg, white)" stroke="${color}" stroke-width="2"/>
      ${wire('M10 86Q16 72 22 86T34 86', 'var(--ch1, #3569d8)')}${label(45, 64, 'Uᵢ', 'var(--ch1, #3569d8)')}
      ${
        s.c
          ? wire('M253 28V96M237 96H269M237 104H269M253 104V176', output) +
            dot(253, 28, output) +
            dot(253, 176, output) +
            label(279, 105, 'C')
          : ''
      }
      ${wire('M318 28V80H310V124H326V80H318M318 124V176', output)}
      ${label(340, 106, 'R')}${label(318, 17, 'Uₒ', load)}
      </svg>`
  }

  const W = 640,
    left = 74,
    right = 620
  function chart(s, z, zoom, marker) {
    const print = !!marker
    const ink = print ? '#405675' : '#bdcde6'
    const grid = print ? '#dbe3ed' : '#2e405b'
    const colors = print ? ['#245ed1', '#b54c00', '#058369'] : ['#78b2ff', '#ffba60', '#50dec3']
    const time = 2 / s.hz
    const X = (t) => left + ((right - left) * t) / time
    const scale = zoom ? Math.max(z.max - z.dc, z.dc - z.min) || 1 : Math.SQRT2 * s.rms
    const Y = (v) => 86 - (66 * v) / scale
    const I = (i) => 240 - (61 * i) / (z.peakI || 1)
    const horizontal = (y, val) => `<path stroke="${grid}" d="M${left} ${y}H${right}"/>
      <text x="${left - 9}" y="${y + 4}" text-anchor="end">${val}</text>`
    let axes = ''
    for (let n = 0; n <= 8; n++) {
      const t = (time * n) / 8,
        x = X(t)
      axes += `<path stroke="${grid}" d="M${x} 14V158 M${x} 172V240"/>`
      if (n % 2 === 0)
        axes += `<text x="${x}" y="260" text-anchor="middle">${round(t * 1e3, 4)}</text>`
    }
    for (let n = -2; n <= 2; n++) axes += horizontal(Y((scale * n) / 2), fmt((scale * n) / 2, 'V'))
    axes += horizontal(I(0), '0 A') + horizontal(I(z.peakI || 1), fmt(z.peakI || 1, 'A'))
    const trace = (color, y) => {
      const points = z.samples.map((p) => X(p.t).toFixed(2) + ',' + y(p).toFixed(2))
      return `<polyline stroke="${color}" stroke-linejoin="round" stroke-width="2.3" points="${points.join(' ')}" fill="none"/>`
    }
    const at = (p) => [zoom ? null : Y(p.vin), Y(p.vout - (zoom ? z.dc : 0)), I(p.i)]
    const cursor = (p) =>
      `<path stroke="${ink}" stroke-dasharray="4 3" d="M${X(p.t)} 10V242"/>` +
      at(p)
        .map((y, n) =>
          y == null
            ? ''
            : `<circle fill="${colors[n]}" stroke="${print ? 'white' : '#152337'}" stroke-width="1.6" cx="${X(p.t)}" cy="${y}" r="4.5"/>`,
        )
        .join('')
    const html = `<svg viewBox="0 0 ${W} 272" role="img" aria-label="${tr('两个电源周期的电压与导通电流', 'Voltage and path current over two source cycles')}"
      fill="${ink}" font-family="Consolas, monospace" font-size="12">
      ${axes}<text x="46" y="260">ms</text>
      ${zoom ? '' : trace(colors[0], (p) => Y(p.vin))}
      ${trace(colors[1], (p) => Y(p.vout - (zoom ? z.dc : 0)))}
      ${trace(colors[2], (p) => I(p.i))}
      <g id="rcCursor">${marker ? cursor(marker) : ''}</g></svg>`
    return { html, cursor }
  }
  function metrics(z) {
    return [
      [tr('直流分量', 'DC output'), fmt(z.dc, 'V', 5)],
      [tr('纹波峰峰值', 'Ripple p-p'), fmt(z.ripple, 'V', 4)],
      [tr('纹波频率', 'Ripple freq.'), z.rippleHz ? fmt(z.rippleHz, 'Hz', 5) : '—'],
      [tr('导通峰值电流', 'Peak path I'), fmt(z.peakI, 'A', 4)],
      [tr('输出有效值', 'Output RMS'), fmt(z.rms, 'V', 5)],
      [tr('纹波系数', 'Ripple factor'), pct(z.rippleFactor)],
      [tr('负载平均电流', 'Mean load I'), fmt(z.loadI, 'A', 4)],
      [tr('负载功率', 'Load power'), fmt(z.power, 'W', 4)],
    ]
  }
  function comparison(s, z) {
    const rows = [s, { ...s, mode: s.mode === 'half' ? 'bridge' : 'half' }]
    if (s.c) rows.push({ ...s, c: 0 })
    return tableHTML(
      [tr('接法', 'Circuit'), 'C (µF)', 'U DC', 'U pp', 'I pk', tr('导通占比', 'On time %')],
      rows.map((v, n) => {
        const m = n ? solve(v, false) : z
        return [
          modeText(v.mode),
          v.c,
          fmt(m.dc, 'V', 5),
          fmt(m.ripple, 'V', 4),
          fmt(m.peakI, 'A', 4),
          pct(m.duty),
        ]
      }),
    )
  }
  function caption(s) {
    return (
      tr(
        '周期稳态，单管恒压降。每次导通串联 ',
        'Periodic steady state, constant drop. Series diodes per path ',
      ) +
      (s.mode === 'half' ? 1 : 2) +
      tr(' 只二极管。', '.')
    )
  }
  function readings(s, p) {
    return `${fmt(p.t, 's', 5)}　Uᵢ ${fmt(p.vin, 'V', 5)}　Uₒ ${fmt(p.vout, 'V', 5)}　Iᴅ ${fmt(p.i, 'A', 4)}　${pathName(s, p)}`
  }
  function makeReport(s, z, p, compare, zoom, limit) {
    let design = ''
    if (limit > 0 && Number.isFinite(limit)) {
      const choice = Rectifier.sizeFilter(s, limit)
      const value =
        choice.error === 'blocked'
          ? tr('无输出', 'No output')
          : choice.error === 'limit'
            ? tr('至 10 000 µF 仍不满足', 'No match up to 10,000 µF')
            : choice.c
              ? tr('最小 E6 电容 ', 'Smallest E6 value ') +
                choice.c +
                ' µF · U pp ' +
                fmt(choice.ripple, 'V', 4)
              : tr('无需滤波', 'No filter needed')
      design =
        '<p>' + tr('设计目标', 'Design target') + ' · U pp ≤ ' + limit + ' V　' + value + '</p>'
    }
    const list = metrics(z)
    const line = (row) => row.map(([title, v]) => title + ' = ' + v).join('　')
    report(
      txt('rect') + ' / ' + modeText(s.mode),
      section(
        tr('电路与参数', 'Circuit and parameters'),
        `<p>${s.rms} V RMS · ${s.hz} Hz · Rₛ = ${s.rs} Ω · Vf = ${s.vf} V · R = ${s.r} Ω · C = ${s.c} µF</p>
        <p>${caption(s)}</p>
        <div style="display:grid;grid-template-columns:35% 65%;align-items:center">
        ${diagram(s, p)}${chart(s, z, zoom, p).html}</div>
        <p>${zoom ? tr('橙线为输出减去直流分量，绿线为整流通路电流，横轴为 ms。', 'Orange ripple (output minus DC), green path current. Time in ms.') : tr('蓝线为输入，橙线为输出，绿线为整流通路电流，横轴为 ms。', 'Blue input, orange output, green path current. Time in ms.')}</p>
        <p>${txt('cursor')} · ${readings(s, p)}</p>`,
      ) +
        section(
          tr('稳态读数', 'Steady-state readings'),
          '<p>' + line(list.slice(0, 4)) + '</p><p>' + line(list.slice(4)) + '</p>',
        ) +
        section(
          tr('接法与滤波对照', 'Topology and filtering'),
          compare +
            design +
            '<p>' +
            tr(
              '首行为当前设置。纹波系数 = 交流分量有效值 / 直流分量。导通占比为整流通路有电流的时间占比。',
              'First row shows current settings. Ripple factor = AC RMS / DC. On time counts either conducting path.',
            ) +
            '</p>',
        ),
      'rectifier',
    )
  }

  function csv(s, z) {
    const head =
      'mode,input_rms_V,hz,Rs_ohm,Vf_V,R_ohm,C_uF,time_s,vin_V,vout_V,path_A,load_A,conducting_diodes'
    const prefix = [s.mode, ...keys.map((k) => s[k])]
    return (
      [
        head,
        ...z.samples.map((p) =>
          [
            ...prefix,
            p.t,
            p.vin,
            p.vout,
            p.i,
            p.vout / s.r,
            !p.on ? 'off' : s.mode === 'half' ? 'D1' : p.vin > 0 ? 'D1+D2' : 'D3+D4',
          ].join(','),
        ),
      ].join('\r\n') + '\r\n'
    )
  }
  function readLink(args) {
    const v = { ...defaults }
    if (args.has('mode')) v.mode = args.get('mode')
    for (const k of keys) {
      if (!args.has(k)) continue
      const str = args.get(k)
      if (!str.trim() || str.length > 32) throw Error('rectRange')
      v[k] = Number(str)
    }
    validate(v)
    return v
  }
  return function (args) {
    const s = args ? readLink(args) : { ...session }
    if ($('dialog').open) $('dialog').close()
    const labels = {
      rms: tr('输入有效值', 'AC RMS') + ' (V)',
      hz: tr('频率', 'Frequency') + ' (Hz)',
      rs: tr('源内阻', 'Source') + ' Rₛ (Ω)',
      vf: tr('单管压降', 'Diode') + ' Vf (V)',
      r: tr('负载', 'Load') + ' R (Ω)',
      c: tr('滤波', 'Filter') + ' C (µF)',
    }
    const button = (id, label, style = '') =>
      `<button id="rc${id}" class="${style}">${label}</button>`
    const field = (k) => {
      const [lo, hi] = ranges[k]
      return `<label>${labels[k]}<input type="number" id="rc-${k}" min="${lo}" max="${hi}" step="any" required
        title="${lo} – ${hi}" aria-describedby="rcError"></label>`
    }
    showDialog(
      'rect',
      `
      <div class="rcTools">
        <div class="studyTabs">${button('half', modeText('half'))}${button('bridge', modeText('bridge'))}</div>
        <button id="rcSizer" aria-expanded="false" aria-controls="rcDesign">${tr('按纹波选电容', 'Size capacitor')}</button>
        <div class="phBtns">${button('Reset', tr('恢复默认', 'Reset'))}${button('Share', txt('share'))}
          ${button('Csv', txt('exportCsv'))}${button('Report', txt('report'), 'primary')}</div>
      </div>
      <div id="rcDesign" hidden>
        <label>${tr('纹波峰峰值上限', 'Ripple p-p limit')} <input type="number" id="rcTarget" step="any" min="0" value="0.5"> V</label>
        <span id="rcChoice" role="status"></span>
        ${button('Apply', tr('应用', 'Apply'), 'primary')}
      </div>
      <div id="rcTransfer" hidden>
        <label for="rcUrl">${tr('复制参数给同学，或粘贴同学的参数后点「载入」。', 'Copy these settings or paste another set and choose Load.')}</label>
        <div class="phBtns"><input id="rcUrl" spellcheck="false">
        ${button('Copy', tr('复制', 'Copy'))}${button('Load', tr('载入', 'Load'))}</div>
        <span id="rcMessage" role="status"></span></div>
      <div class="rcGrid">
        <section class="rcLeft">
          <div id="rcDiagram"></div>
          <div id="rcState"></div>
          <div class="rcFields">${keys.map(field).join('')}</div>
          <div class="rcCaps">${[0, 47, 470, 2200]
            .map(
              (c) => `<button data-cap="${c}">${c ? c + ' µF' : tr('无滤波', 'No filter')}</button>`,
            )
            .join('')}</div>
          <div id="rcError" role="alert"></div>
        </section>
        <section class="rcRight">
          <div class="rcScope">
            <div class="rcLegend"><b id="rcVin">Uᵢ ${tr('输入', 'Input')}</b>
              <b id="rcVout"></b><b>Iᴅ ${tr('通路电流', 'Path current')}</b>
              <label><input type="checkbox" id="rcZoom">${tr('放大纹波', 'Zoom ripple')}</label></div>
            <div id="rcChart"></div>
            <div class="rcRead" id="rcRead"></div>
          </div>
          <div class="rcScrub"><input id="rcTime" type="range" aria-label="${txt('cursor')}" min="0" step="1">
            ${button('Peak', tr('电流峰值', 'Peak I'))}${button('Low', tr('电压谷值', 'Min V'))}</div>
          <div id="rcMetrics"></div>
        </section>
      </div>
      <div id="rcCompare"></div>
      <p id="rcHint"></p>`,
    )
    let z,
      graph,
      selected,
      timeFraction = 0
    const slider = $('rcTime')
    const zoom = $('rcZoom')
    const area = $('rcChart')
    function seek(index) {
      selected = z.samples[index]
      timeFraction = (selected.t * s.hz) / 2
      slider.value = index
      slider.style.setProperty('--at', (100 * index) / slider.max + '%')
      const text = readings(s, selected)
      slider.setAttribute('aria-valuetext', text)
      $('rcRead').textContent = text
      $('rcCursor').innerHTML = graph.cursor(selected)
      $('rcDiagram').innerHTML = diagram(s, selected)
      const charging = selected.i > selected.vout / s.r
      const state = selected.on
        ? pathName(s, selected) + tr(' 导通', ' on')
        : tr('二极管截止', 'Diodes off')
      $('rcState').textContent = !z.peakI
        ? tr('输入峰值未超过通路压降', 'Input peak below path threshold')
        : state +
          (!s.c
            ? ''
            : charging
              ? tr(' · 电容充电', ' · C charging')
              : selected.vout
                ? tr(' · 电容放电', ' · C discharging')
                : tr(' · 电容已放空', ' · C empty'))
    }
    function move(f) {
      const a = z.samples,
        t = (f * 2) / s.hz
      let lo = 0,
        hi = a.length - 1
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (a[mid].t < t) lo = mid
        else hi = mid
      }
      seek(t - a[lo].t < a[hi].t - t ? lo : hi)
    }
    function drawChart() {
      graph = chart(s, z, zoom.checked)
      area.innerHTML = graph.html
      $('rcVin').hidden = zoom.checked
      $('rcVout').textContent = zoom.checked
        ? tr('纹波 Uₒ − U DC', 'Ripple Uₒ − DC')
        : tr('Uₒ 输出', 'Uₒ Output')
    }
    function extreme(k) {
      const a = z.samples
      let idx = 0
      for (let j = 1; j < a.length; j++)
        if (k === 'i' ? a[j].i > a[idx].i : a[j].vout < a[idx].vout) idx = j
      seek(idx)
    }
    function suggest() {
      if ($('rcDesign').hidden) return
      const limit = $('rcTarget').valueAsNumber
      const choice = $('rcChoice'),
        apply = $('rcApply')
      apply.disabled = true
      if (!z || !(limit > 0 && Number.isFinite(limit))) {
        choice.textContent = z ? tr('请输入正数。', 'Enter a positive limit.') : txt('rectRange')
        return
      }
      const answer = Rectifier.sizeFilter(s, limit)
      if (answer.error) {
        choice.textContent =
          answer.error === 'blocked'
            ? tr('二极管不导通，请检查输入与压降。', 'No conduction. Check input and diode drop.')
            : tr('至 10 000 µF 仍不满足。', 'No match up to 10,000 µF.')
        return
      }
      const cap = answer.c
        ? tr('最小 E6 规格', 'Smallest E6') + ' (1–10 000 µF) · ' + answer.c + ' µF'
        : tr('无需滤波', 'No filter needed')
      choice.textContent =
        cap + '　U pp ' + fmt(answer.ripple, 'V', 4) + '　I pk ' + fmt(answer.peakI, 'A', 4)
      apply.disabled = s.c === answer.c
      apply.onclick = () => {
        $('rc-c').value = answer.c
        refresh(true)
      }
    }
    $('rcSizer').onclick = () => {
      const panel = $('rcDesign')
      panel.hidden = !panel.hidden
      $('rcSizer').setAttribute('aria-expanded', !panel.hidden)
      suggest()
    }
    $('rcTarget').oninput = suggest
    function refresh(jump = false) {
      $('rcTransfer').hidden = true
      for (const mode of ['half', 'bridge'])
        $('rc' + mode).setAttribute('aria-pressed', s.mode === mode)
      let error = ''
      for (const k of keys) {
        const field = $('rc-' + k)
        s[k] = field.valueAsNumber
        const small = k === 'c' && s.c > 0 && s.c < 0.001
        field.setCustomValidity(small ? '0 / 0.001 – 10000 µF' : '')
        if (small && !error) error = 'C · 0 / 0.001 – 10000 µF'
        field.setAttribute('aria-invalid', !field.validity.valid)
        if (!field.validity.valid && !error) error = labels[k] + ' · ' + ranges[k].join(' – ')
      }
      for (const b of document.querySelectorAll('[data-cap]'))
        b.setAttribute('aria-pressed', Number(b.dataset.cap) === s.c)
      for (const id of ['rcShare', 'rcCsv', 'rcReport', 'rcZoom', 'rcPeak', 'rcLow', 'rcTime'])
        $(id).disabled = !!error
      $('rcError').textContent = error
      if (error) {
        z = null
        suggest()
        for (const id of [
          'rcRead',
          'rcDiagram',
          'rcState',
          'rcChart',
          'rcMetrics',
          'rcCompare',
          'rcHint',
        ])
          $(id).replaceChildren()
        return
      }
      z = solve(s)
      suggest()
      if (!args) session = { ...s }
      slider.max = z.samples.length - 1
      drawChart()
      if (jump) extreme('i')
      else move(timeFraction)
      $('rcMetrics').innerHTML = metrics(z)
        .map(([name, value]) => `<div>${name}<strong>${value}</strong></div>`)
        .join('')
      $('rcCompare').innerHTML = comparison(s, z)
      $('rcHint').textContent =
        caption(s) +
        tr(
          ' 首行为当前设置。拖动波形游标查看导通路径，勾选「放大纹波」可去掉输出直流分量。',
          ' First row shows current settings. Drag to inspect conduction. Zoom ripple subtracts the DC output.',
        )
    }
    function fill() {
      for (const k of keys) $('rc-' + k).value = s[k]
      refresh(true)
    }
    for (const k of keys) $('rc-' + k).oninput = () => refresh()
    for (const mode of ['half', 'bridge'])
      $('rc' + mode).onclick = () => {
        s.mode = mode
        refresh(true)
      }
    for (const b of document.querySelectorAll('[data-cap]'))
      b.onclick = () => {
        $('rc-c').value = b.dataset.cap
        refresh(true)
      }
    slider.oninput = () => seek(slider.valueAsNumber)
    zoom.onchange = () => {
      drawChart()
      move(timeFraction)
    }
    $('rcPeak').onclick = () => extreme('i')
    $('rcLow').onclick = () => extreme('vout')
    $('rcReset').onclick = () => {
      Object.assign(s, defaults)
      zoom.checked = false
      $('rcTarget').value = '0.5'
      fill()
    }
    function pointer(e) {
      if (!z) return
      const box = area.querySelector('svg').getBoundingClientRect()
      move((((e.clientX - box.left) * W) / box.width - left) / (right - left))
    }
    area.onpointerdown = (e) => {
      area.setPointerCapture(e.pointerId)
      pointer(e)
    }
    area.onpointermove = (e) => {
      if (area.hasPointerCapture(e.pointerId)) pointer(e)
    }
    $('rcShare').onclick = () => {
      const url = $('rcUrl')
      // Offline copies share a portable fragment, never an absolute file path.
      url.value =
        (location.protocol === 'file:' || location.hostname === 'electrolab.invalid'
            ? ''
            : location.href.split('#')[0]) +
        '#' +
        new URLSearchParams({ lab: 'rect', ...s })
      $('rcTransfer').hidden = false
      $('rcMessage').textContent = ''
      url.focus()
      url.select()
    }
    $('rcCopy').onclick = async () => {
      const url = $('rcUrl'),
        message = $('rcMessage')
      url.focus()
      url.select()
      try {
        await navigator.clipboard.writeText(url.value)
        message.textContent = txt('copied')
      } catch {
        message.textContent = txt('manual')
      }
    }
    $('rcLoad').onclick = () => {
      const fragment = $('rcUrl').value.trim().split('#').at(-1)
      try {
        const fields = new URLSearchParams(fragment)
        if (
          fragment.length > 640 ||
          fields.get('lab') !== 'rect' ||
          !['mode', ...keys].every((k) => fields.has(k))
        )
          throw Error('file')
        Object.assign(s, readLink(fields))
      } catch {
        $('rcMessage').textContent = txt('invalidLink')
        return
      }
      fill()
    }
    $('rcCsv').onclick = () => downloadText('ElectroLab-' + s.mode + '.csv', csv(s, z), 'text/csv')
    $('rcReport').onclick = () =>
      makeReport(
        s,
        z,
        selected,
        $('rcCompare').innerHTML,
        zoom.checked,
        $('rcDesign').hidden ? null : $('rcTarget').valueAsNumber,
      )
    fill()
  }
})()
$('rect').onclick = () => openRect()
