'use strict'
// Keep the compact toolbar as the source of shared commands, including
// their disabled states, shortcuts and file-picker actions.
;(() => {
  const band = $('ribbon')
  const tabs = $('ribbonTabs')
  const panel = $('ribbonGroups')
  const quickBar = $('quickAccess')
  const fileTitle = $('circuitName')
  const status = $('simState')
  const groups = {
    home: [
      ['剪贴板|Clipboard', 'pasteParts', ['copyParts', 'duplicate', 'del']],
      ['编辑|Edit', 'pointer', 'wire', ['box', 'rotate', 'reset']],
      ['常用元件|Components', '+R', '+C', '+L', '+G'],
      ['仿真|Simulate', 'run', 'cases'],
      ['测量|Measure', 'scopeTools', 'bench', 'analyze'],
      ['输出|Output', 'report', 'share'],
    ],
    file: [
      ['电路文件|Circuit', 'fresh', 'load', 'save'],
      ['输出|Export', 'share', 'report'],
      ['示例|Samples', 'cases'],
    ],
    insert: [
      ['电源|Sources', '+AC', '+DC', ['+I', '+J'], '+F'],
      ['无源元件|Passive', '+R', '+C', '+L', '+P'],
      ['控制|Controls', '+S', '+G', 'wire'],
      ['半导体|Devices', ['+D', '+E', '+Z'], ['+Q', '+T', '+O'], ['+M', '+H']],
      ['仪表|Meters', ['+U', '+A']],
    ],
    design: [
      ['布线|Wiring', 'pointer', 'wire', '+G', 'box'],
      ['编辑|Edit', 'rotate', 'duplicate', 'del'],
      ['原理图|Schematic', 'gridToggle', 'fit', 'focusBoard'],
      ['实验|Labs', 'cases', 'three', 'rect'],
    ],
    sim: [
      ['运行控制|Simulation', 'run', 'reset'],
      ['信号源|Sources', '+F', '+AC', '+DC'],
      ['分析工具|Analysis', 'analyze', 'scopeTools', 'bench'],
      ['专用实验|Labs', 'three', 'rect', 'cases'],
    ],
    measure: [
      ['示波器|Oscilloscope', 'scopeTools', 'cursor', 'enlarge'],
      ['放置探头|Probes', 'ch1', 'ch2'],
      ['仪器|Instruments', 'bench', 'power', 'analyze'],
      ['表头|Meters', '+U', '+A'],
      ['记录|Record', 'report'],
    ],
    view: [
      ['缩放|Zoom', 'bigger', 'smaller', 'fit'],
      ['面板|Panes', 'leftPane', 'rightPane', 'focusBoard', 'enlarge'],
      ['显示|Display', 'gridToggle', 'theme'],
    ],
    help: [
      ['入门|Learn', 'help', 'cases'],
      ['界面|Interface', 'lang', 'theme'],
    ],
  }
  const names = {
    home: '开始|Home',
    file: '文件|File',
    insert: '插入|Insert',
    design: '电路设计|Circuit',
    sim: '仿真|Simulation',
    measure: '测量|Measure',
    view: '视图|View',
    help: '帮助|Help',
  }
  const commands = {
    pasteParts: 'paste 粘贴|Paste',
    copyParts: 'duplicate 复制|Copy',
    duplicate: 'duplicate 创建副本|Duplicate',
    del: 'trash 删除|Delete',
    rotate: 'rotate 旋转|Rotate',
    pointer: 'pointer 选择|Select',
    wire: 'wire 导线|Wire',
    box: 'box 框选|Marquee',
    reset: 'reset 复位|Reset',
    run: 'play 运行|Run',
    cases: 'book 实验案例|Examples',
    scopeTools: 'pulse 示波器|Scope',
    bench: 'meter 万用表|Meter',
    analyze: 'chart 分析|Analyze',
    report: 'report 实验报告|Report',
    share: 'share 分享电路|Share',
    fresh: 'plus 新建|New',
    load: 'folder 打开|Open',
    save: 'save 保存|Save',
    gridToggle: 'dots 网格|Grid',
    fit: 'fit 适应窗口|Fit',
    focusBoard: 'expand 专注模式|Focus',
    three: 'three 三相电路|3-phase',
    rect: 'rect 整流实验|Rectifier',
    cursor: 'cross 固定游标|Cursor',
    enlarge: 'expand 放大波形|Expand',
    ch1: 'cross 通道 1|CH1',
    ch2: 'cross 通道 2|CH2',
    power: 'meter 功率计|Power',
    bigger: 'plus 放大|Zoom in',
    smaller: 'minus 缩小|Zoom out',
    leftPane: 'leftPane 元件库|Library',
    rightPane: 'rightPane 属性栏|Properties',
    theme: 'moon 明暗主题|Theme',
    help: 'help 使用帮助|Help',
    lang: 'more 切换语言|Language',
    undo: 'undo 撤销|Undo',
    redo: 'redo 重做|Redo',
  }
  const colors = {
    pasteParts: '#996112',
    del: '#ad3a2c',
    wire: '#13705d',
    run: '#177042',
    cases: '#a04c22',
    scopeTools: '#196783',
    bench: '#9a6212',
    analyze: '#6b519f',
    report: '#255794',
    share: '#15796b',
    pointer: '#2359a6',
    ch1: '#0c74a9',
    ch2: '#a65f0b',
    power: '#18795b',
    rotate: '#367350',
    save: '#6b4a94',
  }
  const partNames = {
    R: '电阻|Resistor',
    L: '电感|Inductor',
    C: '电容|Capacitor',
    G: '接地|Ground',
    AC: '交流源|AC',
    DC: '直流源|DC',
    I: '直流电流|DC current',
    J: '交流电流|AC current',
    F: '信号源|Generator',
    M: 'N-MOS|N-MOS',
    H: 'P-MOS|P-MOS',
    T: 'PNP|PNP',
    Q: 'NPN|NPN',
  }
  const local = (s) => s.split('|')[+en]
  let tab = 'home'

  function command(key, quick = false) {
    const part = key.startsWith('+') ? key.slice(1) : null
    const [glyph, ...label] = part ? [] : commands[key].split(' ')
    const name = part ? (partNames[part] ? local(partNames[part]) : txt(part)) : local(label.join(' '))
    const graphic = part ? tileSvg(part) : icon(glyph)
    return (
      '<button type="button" title="' +
      name +
      '" aria-label="' +
      name +
      '" data-command="' +
      key +
      '" style="--color:' +
      (colors[key] || '#3d596e') +
      '">' +
      graphic +
      (quick ? '' : '<span>' + name + '</span>') +
      '</button>'
    )
  }

  function setFolded(folded) {
    document.body.classList.toggle('ribbonFolded', folded)
    const button = $('foldRibbon')
    button.setAttribute('aria-expanded', !folded)
    button.title = button.ariaLabel = folded
      ? tr('展开功能区', 'Expand ribbon')
      : tr('折叠功能区', 'Collapse ribbon')
  }
  function showGroup() {
    panel.dataset.tab = tab
    for (const item of tabs.querySelectorAll('[data-section]')) {
      item.setAttribute('aria-pressed', item.dataset.section === tab)
    }
    panel.innerHTML = groups[tab]
      .map(([label, ...keys]) => {
        const items = keys
          .map((k) =>
            Array.isArray(k)
              ? '<div class="rstack">' + k.map((t) => command(t)).join('') + '</div>'
              : command(k),
          )
          .join('')
        return `<div class="rgroup" role="group" aria-label="${local(label)}"><div class="rcommands">${items}</div><small>${local(label)}</small></div>`
      })
      .join('')
    panel.scrollLeft = 0
    sync()
  }
  function showBand() {
    band.ariaLabel = tr('功能区', 'Ribbon')
    quickBar.innerHTML = ['save', 'undo', 'redo'].map((key) => command(key, true)).join('')
    quickBar.querySelector('[data-command="save"]').id = 'quickSave'
    tabs.innerHTML =
      ['file', 'home', 'insert', 'design', 'sim', 'measure', 'view', 'help']
        .map(
          (k) => `<button data-section="${k}" aria-controls="ribbonGroups">${local(names[k])}</button>`,
        )
        .join('') + `<button id="foldRibbon" aria-controls="ribbonGroups">${icon('chevron')}</button>`
    setFolded(document.body.classList.contains('ribbonFolded'))
    showGroup()
  }

  function sync() {
    if (compactLayout.matches) return
    const stamp = $('title').textContent + '   ·   ' + tr('原理图', 'Schematic')
    if (fileTitle.textContent !== stamp) fileTitle.textContent = stamp
    if (status.textContent !== $('live').textContent) status.textContent = $('live').textContent
    status.className = $('live').className
    for (const b of document.querySelectorAll('[data-command]')) {
      const key = b.dataset.command
      const orig = $(key)
      const isPart = key.startsWith('+')
      if (key === 'power') b.disabled = !result || dirty
      else if (key === 'duplicate') b.disabled = $('copyParts').disabled
      else b.disabled = !isPart && (!orig || orig.disabled)
      if (isPart || orig?.hasAttribute('aria-pressed')) {
        const on = isPart ? mode === key.slice(1) : orig.getAttribute('aria-pressed') === 'true'
        b.setAttribute('aria-pressed', on)
        b.classList.toggle('ron', on)
      }
      if (key === 'run') {
        const label = running ? tr('暂停仿真', 'Pause') : tr('运行仿真', 'Run')
        if (b.title !== label) {
          b.innerHTML = icon(running ? 'pause' : 'play') + '<span>' + label + '</span>'
          b.title = b.ariaLabel = label
          b.style.setProperty('--color', running ? '#ac5e18' : '#107953')
        }
      }
    }
  }
  function act(e) {
    const b = e.target.closest('button')
    if (!b) return
    if (b.id === 'foldRibbon') {
      setFolded(!document.body.classList.contains('ribbonFolded'))
      return
    }
    if (b.dataset.section) {
      tab = b.dataset.section
      setFolded(false)
      showGroup()
      return
    }
    const key = b.dataset.command
    if (!key) return
    if (key.startsWith('+')) tool(key.slice(1))
    else if (key === 'power') openPrecisionScope('power')
    else if (key === 'duplicate') {
      if (copyParts(true)) pasteParts()
    } else $(key)?.click()
  }
  band.onclick = quickBar.onclick = act
  tabs.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    const items = Array.from(tabs.querySelectorAll('[data-section]'))
    const current = items.indexOf(e.target)
    if (current < 0) return
    e.preventDefault()
    const i =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? items.length - 1
          : (current + items.length + (e.key === 'ArrowLeft' ? -1 : 1)) % items.length
    items[i].focus()
    items[i].click()
  }
  $('lang').addEventListener('click', showBand)
  compactLayout.addEventListener('change', sync)
  // Changes can also come from the canvas, keyboard, undo or a shared link.
  const obs = new MutationObserver(sync)
  for (const id of [
    'live',
    'fields',
    'title',
    'toolState',
    'undo',
    'redo',
    'copyParts',
    'pasteParts',
    'cursor',
    'leftPane',
    'rightPane',
    'focusBoard',
    'gridToggle',
    'pointer',
    'wire',
    'box',
    'ch1',
    'ch2',
    'enlarge',
  ]) {
    obs.observe($(id), {
      attributes: true,
      childList: true,
      attributeFilter: ['disabled', 'aria-pressed'],
    })
  }
  showBand()
})()
