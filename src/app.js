'use strict'
const $ = (id) => document.getElementById(id),
  { mag, phase, source, pins, unit, limits } = EL
const paths = {
  moon: 'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
  sun: 'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
  more: 'M4 11h2v2H4zM11 11h2v2h-2zM18 11h2v2h-2z',
  cross: 'M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M12 1v6M12 17v6M1 12h6M17 12h6M12 12h.1',
  dots: 'M5 5h.2M12 5h.2M19 5h.2M5 12h.2M12 12h.2M19 12h.2M5 19h.2M12 19h.2M19 19h.2',
  schema: 'M3 6h5v4H3zM16 14h5v4h-5zM8 8h5v8h3M13 8h7M4 16h5',
  search: 'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
  chevron: 'M6 9l6 6 6-6',
  leftPane: 'M3 4h18v16H3zM9 4v16',
  rightPane: 'M3 4h18v16H3zM15 4v16',
  check: 'M3 12l6 6L21 6',
  download: 'M12 3V15M7 10L12 15L17 10 M4 15V20H20V15',
  rect: 'M2 12H6M6 5V19L17 12Z M17 5V19M17 12H22',
  three:
    'M12 4V12M12 12L4 18M12 12L20 18M9 4a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M1 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M17 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  report: 'M5 2H14L19 7V22H5Z M14 2V7H19 M8 12H16M8 16H14',
  chart: 'M3 3V20H22M6 8H10Q13 8 15 12T21 16',
  share: 'M9 12H15 M10 6H8A6 6 0 0 0 8 18H10 M14 6H16A6 6 0 0 1 16 18H14',
  book: 'M3 5Q8 3 12 6Q17 3 21 5V20Q16 18 12 21Q7 18 3 20Z M12 6V21',
  plus: 'M5 12H19M12 5V19',
  minus: 'M5 12H19',
  folder: 'M3 18V5H10L12 8H21V11H6L3 19H19L21 11',
  save: 'M4 3H16L21 8V21H4Z M8 3V10H16V3 M8 21V15H17V21',
  grid: 'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
  sliders: 'M3 6H8M12 6H21 M3 17H14M18 17H21 M8 3H12V9H8Z M14 14H18V20H14Z',
  undo: 'M9 5L3 11L9 17M3 11H14Q21 11 21 19',
  redo: 'M15 5L21 11L15 17M21 11H10Q3 11 3 19',
  reset: 'M4 4V10H10 M4 10A8 8 0 1 1 5 17',
  pulse: 'M2 12H7L10 4L14 20L17 12H22',
  meter: 'M3 18A10 10 0 1 1 21 18Z M12 15L17 9M6 12H7M12 7V8',
  box: 'M4 8V4H8 M11 4H13 M16 4H20V8 M20 11V13 M20 16V20H16 M13 20H11 M8 20H4V16 M4 13V11',
  duplicate: 'M9 9H20V21H9Z M5 15H3V3H14V5',
  paste: 'M8 5H5V21H19V5H16 M9 3H15V7H9Z M9 12H15 M9 16H13',
  wire: 'M3 15H8V20H3ZM16 4H21V9H16Z M8 17H12V6H16',
  pointer: 'M5 3L20 12L13 14L10 21Z',
  fit: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15 M9 12H15 M12 9V15',
  expand: 'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
  help: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9C9 5 16 5 15 9Q15 11 12 12V13M12 17V17.2',
  idea: 'M9 17C9 14 5 14 5 9A7 7 0 1 1 19 9C19 14 15 14 15 17Z M10 21H14',
  rotate: 'M4 8V3M4 8H9M4 8A9 9 0 1 1 4 16M10 10H15V15H10Z',
  trash: 'M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
  close: 'M5 5L19 19M19 5L5 19',
  pause: 'M8 5V19 M16 5V19',
  play: 'M6 4L20 12L6 20Z',
}
const icon = (k) =>
  '<svg viewBox="0 0 24 24" fill="' +
  (k === 'play' ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="' +
  (k === 'pause' ? 4 : 1.8) +
  '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>'
const words = {
  scopeTools: '测量|Measure',
  precisionScope: '示波器与功率计|Oscilloscope & power meter',
  light: '切换浅色工作台|Use light workbench',
  dark: '切换深色工作台|Use dark workbench',
  viewTools: '缩放、网格与重置|Zoom, grid and reset',
  files: '文件|File',
  startBoard: '从一个元件开始|Start with a component',
  startHint: '选择电源，再点击画布放置|Pick a source, then click to place it',
  standby: '等待接线|Ready',
  hold: '固定游标，方向键微调|Hold cursor, adjust with arrow keys',
  release: '释放游标|Release cursor',
  waveHelp:
    '示波器波形，点击固定游标，左右键移动，Esc 释放|Scope trace. Click to pin, arrow keys to move, Escape to release',
  benchGuide:
    '点击「仪器」打开万用表和频谱仪。点击波形固定游标，左右方向键微调，按 Esc 释放。右上角的日月图标可切换明暗模式。|Open Tools for the multimeter and spectrum analyzer. Click a trace to pin the cursor, use the arrow keys to move it and Esc to release. Toggle the workbench theme at the top right.',
  selectTool: '选择|Select',
  search: '搜索元件|Find components',
  noMatches: '未找到匹配元件|No matching components',
  findPart: '定位元件|Locate component',
  gridToggle: '显示网格 (G)|Show grid (G)',
  leftPane: '显示元件库|Show library',
  rightPane: '显示属性与测量|Show inspector and measurements',
  focusBoard: '切换画布专注模式 (F)|Focus schematic (F)',
  schematic: '原理图|Schematic',
  timeBase: '时基|Time base',
  split: '拖动调整示波器高度，双击还原|Drag to resize scope, double-click to reset',
  stored: '已自动保存|Autosaved locally',
  notStored: '自动保存失败|Autosave failed',
  shared: '分享副本 · 请另存|Shared copy · Save to keep',
  desktop: '下载客户端|Download',
  winDownloads: '下载 ElectroLab|Get ElectroLab',
  rect: '整流实验|Rectifier',
  rectRange: '请检查输入范围。|Check the input ranges.',
  three: '三相实验|Three-phase',
  report: '实验报告|Report',
  tools: '测量与调节|Meters & controls',
  pot: '电位器分压|Potentiometer',
  meters: '伏安法测电阻|Ohm’s law',
  F: '函数发生器|Generator',
  instruments: '仪器|Tools',
  bench: '数字万用表与频谱仪|Multimeter and spectrum analyzer',
  sine: '正弦|Sine',
  triangle: '三角|Triangle',
  square: '方波|Square',
  pulseWave: 'PWM|PWM',
  oneGenerator:
    '每个电路支持一个非正弦发生器，其余源请选择正弦或直流|Use one non-sinusoidal generator. Other sources can be sine or DC.',
  pwm: 'PWM 低通滤波|PWM low-pass',
  pwmTip:
    '调节 F1 的占空比，比较输入脉宽和输出平均值。在仪器中查看滤波前后的谐波。|Adjust F1 duty and compare input pulses to output mean. Inspect the harmonics in Tools.',
  waveStep:
    '发生器从零跃升至峰峰值的一半，忽略偏置、波形与初相角。|Generators step from zero to half Vpp without offset, waveform or phase.',
  baseSweep: '函数发生器仅取基波。|Generators contribute only their fundamental.',
  mix: '交直流叠加|AC + DC superposition',
  mixTip:
    '调节 V2，观察 CH2 的直流偏置。三个电阻相等时，输出为两路输入之和的三分之一。|Adjust V2 to shift CH2. With equal resistors the output is one third of the sum of both inputs.',
  box: '框选 (B 或 Shift 拖动)|Box select (B or Shift-drag)',
  B: '框选|Box select',
  dragBox: '拖动框选元件与节点|Drag to select components and junctions',
  copyParts: '复制选区 (Ctrl+C)|Copy selection (Ctrl+C)',
  pasteParts: '粘贴 (Ctrl+V)|Paste (Ctrl+V)',
  copied: '已复制，可粘贴到其他电路|Copied. Paste here or in another circuit.',
  duplicate: '复制一组|Duplicate',
  groupHint: '拖动任一选中元件可移动整组。|Drag a selected part to move the group.',
  conflict:
    '理想电压源形成回路，请检查并联接线或加入串联电阻|Ideal voltage source loop. Check parallel connections or add series resistance.',
  initialPhase: '初相角 (°)|Initial phase (°)',
  syncStep: '所有源同时从零升至设定值|All sources step from zero to their set values',
  parallel: '恒流源与并联 RC|Parallel RC',
  potTip:
    '调节 P1 的滑片，观察 U1 电压。并联负载后再比较。|Adjust P1 and read U1. Add a parallel load to compare.',
  metersTip:
    '调节 I1，用 U1 电压除以 A1 电流，求出 R1。|Vary I1. Divide U1 by A1 to find the resistance.',
  parallelTip:
    '改变 J1 的频率，观察并联 RC 两端电压。两探头等电位。|Vary J1 frequency and read the voltage across the parallel RC. Both probes share one potential.',
  I: '直流电流源|DC current',
  J: '交流电流源|AC current',
  A: '电流表|Ammeter',
  U: '电压表|Voltmeter',
  P: '电位器|Pot',
  Ival: '电流|Current',
  Jval: '峰值电流|Peak current',
  Pval: '总电阻|Resistance',
  tap: '滑片位置|Wiper',
  tapHelp:
    '0% 接 1 端，100% 接 0 端。电流读数取 0 端流入值。|0% at pin 1, 100% at pin 0. Current is measured at pin 0.',
  AHelp: '理想电流表串联接入，内阻为零。|Ideal zero-resistance ammeter. Connect in series.',
  UHelp: '理想电压表并联接入，内阻无限大。|Ideal open-circuit voltmeter. Connect in parallel.',
  analysis: '分析|Analyze',
  transient: '瞬态分析|Transient',
  timeLive: '瞬态仿真|Transient',
  transientOnly: '含半导体元件，请使用瞬态分析。|Use transient analysis for semiconductor circuits.',
  tooLong:
    '时间窗过长，请缩短到最高频率的 24 个周期以内。|Shorten the window to at most 24 cycles of the fastest source.',
  unstable:
    '器件状态未收敛，请检查开关反馈与接线。|Device states did not converge. Check switching feedback and wiring.',
  transientNote:
    '零初始储能，按实际源波形从上电时刻计算。跳变前后保留同一时刻的两个读数。|Zero initial energy. Sources use their actual waveforms. A repeated time marks the two sides of a pulse edge.',
  diode: '二极管半波整流|Diode rectifier',
  diodeTip:
    '改变 C1，观察上电充电和截止期间的放电。选中 D1 可调整导通压降。|Change C1 to compare startup and discharge. Select D1 to adjust the forward drop.',
  dimmer: 'PWM 调光|PWM dimmer',
  dimmerTip:
    '改变 F1 占空比，观察 E1 平均电流。CH1 测栅极，CH2 测漏极。|Vary F1 duty to change E1 mean current. CH1 measures gate voltage, CH2 drain voltage.',
  emitter: '共射极放大器|Common-emitter amplifier',
  emitterTip: 'Q1 的 β 为 100，输出围绕 6 V 反相摆动。试着把 β 调到 200，观察削顶。|With β = 100 the inverted output swings about 6 V. Try β = 200 to see clipping.',
  highside: 'PNP 高端开关|PNP high-side switch',
  highsideTip: 'F1 输出低电平时 T1 导通。把 R1 改成 100 kΩ，观察 T1 从饱和区进入放大区。|A low F1 turns T1 on. Set R1 to 100 kΩ to move from saturation to active operation.',
  inverting: '反相放大器|Inverting amplifier',
  invertingTip: '增益约为 −R2/R1。调低 O1 的限幅电压，观察波峰和波谷。|Gain ≈ −R2/R1. Lower the O1 limit to clip both peaks.',
  noninverting: '同相放大器|Non-inverting amplifier',
  noninvertingTip: '增益约为 1 + R2/R1。改变反馈电阻 R2，比较两个通道。|Gain ≈ 1 + R2/R1. Adjust the feedback resistor R2 and compare channels.',
  zener: '稳压二极管稳压电路|Zener regulator',
  zenerTip: '把 V1 从 9 V 调到 5 V，观察 Z1 退出反向击穿后输出如何变化。|Reduce V1 from 9 V to 5 V to see Z1 leave breakdown.',
  inverter: '互补 MOS 反相器|CMOS inverter',
  inverterTip: '移动瞬态游标，观察 H1 与 M1 如何交替导通。|Move the transient cursor to see H1 and M1 alternate.',
  devices: '半导体|Semiconductors',
  D: '二极管|Diode',
  E: '发光二极管|LED',
  M: 'N 沟道 MOS 管|N-MOSFET',
  H: 'P 沟道 MOS 管|P-MOSFET',
  Z: '稳压二极管|Zener diode',
  Q: 'NPN 三极管|NPN transistor',
  T: 'PNP 三极管|PNP transistor',
  O: '运算放大器|Op amp',
  Hval: '源栅阈值|Source–gate threshold',
  Zval: '反向击穿电压|Breakdown voltage',
  Qval: '电流增益 β|Current gain β',
  Tval: '电流增益 β|Current gain β',
  Oval: '对称限幅电压 ±|Symmetric limit ±',
  HHelp: '0 漏极 D · 1 源极 S · 2 栅极 G。源极电压比栅极高出阈值时导通，导通电阻 0.1 Ω。|0 drain · 1 source · 2 gate. On at 0.1 Ω when VSG exceeds the threshold.',
  ZHelp: '0 阳极 · 1 阴极。稳压时阴极接高电位，串联限流电阻。反向动态电阻 5 Ω，正向压降 0.7 V。|0 anode · 1 cathode. For regulation, bias the cathode positive and use a series resistor. 5 Ω in breakdown, 0.7 V forward.',
  QHelp: '0 集电极 C · 1 发射极 E · 2 基极 B。基极比发射极高 0.65 V 后导通。读数为 VCE 和流入集电极的电流。|0 collector · 1 emitter · 2 base. Conducts above VBE = 0.65 V. Readings show VCE and current into C.',
  THelp: '0 集电极 C · 1 发射极 E · 2 基极 B。发射极比基极高 0.65 V 后导通。读数为 VCE 和流入集电极的电流。|0 collector · 1 emitter · 2 base. Conducts above VEB = 0.65 V. Readings show VCE and current into C.',
  OHelp: '0 输出 · 1 反相 − · 2 同相 +。内置对称电源，开环增益 10 万，输出电阻 1 Ω。测量输出对地电压和流入输出端的电流。|0 output · 1 inverting − · 2 non-inverting +. Internal rails, gain 100,000, 1 Ω output. Readings show output to ground and current into OUT.',
  Dval: '正向压降|Forward drop',
  Eval: '正向压降|Forward drop',
  Mval: '栅源阈值|Gate threshold',
  DHelp:
    '0 端为阳极，横线侧为阴极。导通电阻 1 Ω，截止电阻 10 GΩ。|Anode at pin 0, cathode at the bar. 1 Ω on, 10 GΩ off.',
  EHelp:
    '0 端为阳极，横线侧为阴极。导通电阻 10 Ω，截止电阻 10 GΩ。亮度仅示意平均电流。|Pin 0 is the anode, bar is the cathode. 10 Ω on, 10 GΩ off. Glow indicates mean current.',
  MHelp:
    '0 漏极 D · 1 源极 S · 2 栅极 G。简化开关，栅源电压高于阈值时为 0.1 Ω，否则为 100 GΩ。不含体二极管。|0 drain · 1 source · 2 gate. Switch model, 0.1 Ω above threshold, 100 GΩ otherwise. No body diode.',
  studies: '电路分析|Circuit analysis',
  sweep: '扫频 · 波特图|Bode plot',
  step: '阶跃响应|Step response',
  needAC:
    '扫频需要交流电源。可选择 RC 低通实验。|Choose an AC source for the sweep, e.g. the RC low-pass example.',
  needProbes: '请先在示波器上连接 CH1 和 CH2。|Connect both scope probes first.',
  noGain:
    '探头信号为零，无法绘制增益和相位。请检查探头位置。|Zero probe signal. Check both probe locations.',
  initial:
    '初始状态无解或不唯一。请检查电容短接、电感开路时的接线。|Initial state is singular. Check the circuit with capacitors shorted and inductors open.',
  precision:
    '结果未通过数值检查。请缩短时间或检查元件参数。|Numerical check failed. Try a shorter duration or check the component values.',
  band: '频率应在 0.1 Hz 至 1 MHz 之间，且起点小于终点。|Use increasing frequencies from 0.1 Hz to 1 MHz.',
  duration: '时长应在 1 ns 至 1,000,000 s 之间。|Duration must be between 1 ns and 1,000,000 s.',
  fromHz: '起点 (Hz)|Start (Hz)',
  toHz: '终点 (Hz)|Stop (Hz)',
  span: '时长|Duration',
  refresh: '重算|Recalculate',
  exportCsv: '导出 CSV|Export CSV',
  setFreq: '应用到所有交流源|Set all AC frequencies',
  cursor: '测量游标|Measurement cursor',
  sweepNote:
    '交流源同步扫频，直流源的交流分量为零。增益和相位差以 CH1 为参考。|All AC sources sweep together with zero AC contribution from DC sources. Gain and phase reference CH1.',
  stepNote:
    '初始储能为零，开关保持原状态，交流源按峰值阶跃，忽略初相角。|Zero initial energy and fixed switches. AC steps use peak values regardless of phase.',
  share: '分享电路|Share circuit',
  linkNote:
    '链接包含元件参数、接线和探头位置。拿到链接的人可以查看和修改自己的副本。|Anyone with this link can view the components, wiring and probes, and edit their own copy.',
  copy: '复制链接|Copy link',
  copied: '已复制|Copied',
  manual: '请手动复制选中的链接|Copy the selected URL manually',
  longLink:
    '电路较大，部分应用可能截断链接。建议同时保存 JSON 文件。|This long link may be truncated. Save a JSON copy as well.',
  preview:
    '已打开分享副本。修改后请保存文件，原有电路会保留。|Shared copy. Save edits to a file. Your previous circuit is preserved.',
  invalidLink:
    '链接无效或不完整，已保留原电路。|Invalid or incomplete link. Your previous circuit is unchanged.',
  feedback: '在 GitHub 反馈问题或建议|Give feedback on GitHub',
  cases: '实验案例|Examples',
  fresh: '新建电路|New circuit',
  save: '保存|Save',
  open: '打开|Open',
  parts: '元件库|Components',
  help: '操作指南|Quick guide',
  scope: '示波器|Scope',
  measure: '测量结果|Measurements',
  properties: '元件属性|Properties',
  run: '运行仿真|Run',
  pause: '暂停仿真|Pause',
  on: '稳态仿真|Live',
  off: '已暂停|Paused',
  bad: '待检查|Check',
  undo: '撤销 (Ctrl+Z)|Undo (Ctrl+Z)',
  redo: '重做 (Ctrl+Y)|Redo (Ctrl+Y)',
  reset: '重置当前实验|Reset this circuit',
  pointer: '选择 / 移动 (Esc)|Select / move (Esc)',
  wire: '连接导线 (W)|Wire (W)',
  in: '放大|Zoom in',
  out: '缩小|Zoom out',
  fit: '适应画布|Fit circuit',
  large: '切换示波器大小|Expand or shrink scope',
  del: '删除|Delete',
  rot: '旋转|Rotate',
  sources: '电源|Sources',
  passive: '无源元件|Passive',
  links: '开关与连接|Connections',
  AC: '交流电源|AC source',
  DC: '直流电源|DC source',
  R: '电阻|Resistor',
  L: '电感|Inductor',
  C: '电容|Capacitor',
  G: '接地|Ground',
  S: '开关|Switch',
  W: '导线|Wire',
  lp: 'RC 低通滤波器|RC low-pass',
  hp: 'RC 高通滤波器|RC high-pass',
  rlc: 'RLC 串联谐振|Series RLC',
  dc: '直流分压电路|DC divider',
  switch: '开关与分压|Switched divider',
  blank: '自定义电路|Custom circuit',
  lpTip:
    '增大电容或提高信号频率，观察输出波形如何衰减、滞后。|Increase capacitance or frequency to see more attenuation and phase lag.',
  hpTip:
    '提高信号频率，观察输出幅值如何逐渐接近输入幅值。|Increase frequency and watch the output approach the input amplitude.',
  rlcTip:
    '调节信号频率，观察接近谐振时电容两端的电压。|Vary frequency to inspect capacitor voltage near resonance.',
  dcTip:
    '改变两只电阻的比值，观察输出电压随之变化。|Change the resistor ratio and observe the output voltage.',
  switchTip:
    '双击开关切换通断，观察输出节点相对地的电位。|Double-click the switch to see the output potential relative to ground.',
  blankTip:
    '点击元件后在画布放置。依次点击两个端点连线，连接地线并设置探头。|Place parts, click two terminals to connect, add ground and set probes.',
  guide: '实验提示|Lab notes',
  strength: '幅值（峰值）|Peak voltage',
  voltage: '电压|Voltage',
  current: '电流|Current',
  frequency: '频率|Frequency',
  Cval: '电容量|Capacitance',
  Rval: '电阻值|Resistance',
  Lval: '电感量|Inductance',
  rms: '有效值|RMS',
  gain: '电压增益|Gain',
  phase: '相位差|Phase shift',
  amp: '峰值|Peak',
  time: '时间|Time',
  auto: '自动时基|Auto time',
  probe: '点击导线或端点设置探头|Pick a wire or terminal for',
  channels: '点击后在画布选择测量点|Click to pick a node',
  connect: '点击端点、导线或空白处起线|Start at a pin, wire or empty point',
  next: '点空白处转弯，点端点或导线完成，双击留端|Click for bends, pin or wire to finish, double-click for a free end',
  place: '点击画布放置|Click the canvas to place',
  empty:
    '选择画布中的元件调整参数，或从元件库添加新元件。|Select a part to edit its values or add one from the library.',
  closed: '已闭合|Closed',
  opened: '已断开|Open',
  toggle: '切换开关|Toggle switch',
  gref: '所有接地端共用 0 V 参考点。|All grounds share the 0 V reference.',
  removeWire: '删除导线|Delete wire',
  none: '未接探头|No probe',
  source: '请至少放置一个电源|Add at least one source',
  ground: '请添加接地端并连线|Add and connect a ground terminal',
  short: '电源两端短接，请检查接线|Source shorted. Check wiring.',
  floating: '存在悬空节点或方程无唯一解，请检查接线|Floating node or singular circuit. Check wiring.',
  range: '数值超出允许范围|Value outside supported range',
  file: '无法读取该电路文件|Invalid circuit file',
  saved: '已导出电路文件|Circuit exported',
  limit: '元件或导线数量已到上限|Circuit size limit reached',
  occupied: '这里已有元件，请换个位置|Position occupied',
  noresult: '接好电路后显示波形|Connect the circuit to see traces',
  choose: '点击 CH1 或 CH2 选择测量点|Click CH1 or CH2 to select a probe',
  close: '关闭|Close',
  undoable: '切换后可用撤销返回原电路。|Use Undo to return to the previous circuit.',
  guide6:
    '按 / 搜索元件，回车选中第一项。属性栏右上角可按编号定位元件。G 切换网格，F 切换专注模式。桌面布局可收起侧栏，拖动示波器上边缘调节高度，双击还原。窄屏可横向滑动元件栏。|Press / to search and Enter to pick the first match. Locate a part by ID in Properties. G toggles the grid and F focuses the board. On desktop, toggle side panels or drag the scope divider. Double-click to reset it. On phones, swipe the parts strip.',
  guide1:
    '拖入元件，或点选后点击画布。按 W 从端点、导线或空白处起线。单击空白处转弯，点导线可分支，双击空白处或按 Enter 留下自由端。交叉不自动连接。|Drag parts onto the board. W starts wiring at pins, wires or empty points. Click to bend, click a wire to branch, double-click or press Enter for a free end. Crossings stay separate.',
  guide2:
    '拖动空白处平移，滚轮缩放。按 B 或按住 Shift 拖动框选，再拖动选中元件移动整组。Ctrl+A 全选，Ctrl+C / V 复制粘贴，R 旋转单个元件，Delete 删除，Esc 取消。|Drag to pan, scroll to zoom. B or Shift-drag selects a group. Drag a selected part to move it. Ctrl+A selects all, Ctrl+C/V copies and pastes. R rotates one part, Delete removes, Esc cancels.',
  guide3:
    '点击示波器的 CH1 或 CH2，再选导线或端点，测量该点对地电压。增益、相位差按 CH2 相对 CH1 计算。悬停波形可读数。|Choose CH1 or CH2, then a wire or terminal. Both voltages use ground as reference. Gain and phase compare CH2 to CH1. Hover for samples.',
  guide4:
    '支持多个电压源与电流源。函数发生器使用峰峰值，其余交流源使用峰值。混合频率时通道显示总有效值。点击测量结果旁的「分析」，查看扫频、阶跃响应或瞬态分析，导出 CSV。|Combine voltage and current sources. Generators use peak-to-peak voltage. Other AC sources use peaks. Mixed frequencies show total RMS. Select Analyze in Measurements for Bode plots, step response, transients and CSV export.',
  guide5:
    '自由画布可保存 JSON。整流实验可比较半波和桥式整流，按纹波上限选择滤波电容。三相实验台用线电压有效值，选择 Y 四线、Y 三线或 Δ，点击分享电路后复制链接保存。实验报告可直接填写空白字段，再下载 HTML 或打印为 PDF。|Save the board as JSON. In Rectifier, compare half wave and bridge circuits or size a filter by ripple. Three-phase uses line RMS voltages and Y with neutral, floating Y or delta. Copy a link to preserve it. Fill blank report fields, then save HTML or print to PDF.',
  waiting: '已暂停，运行后更新测量|Paused. Resume for new readings.',
  ideal: '稳态仿真|Steady state',
  below: '范围|Range',
  uncertain: '无有效读数|No reading',
  rename: '点击保存电路|Download circuit',
  sample: '示例|Example',
  switchHint: '双击开关符号也可切换通断。|Double-click the symbol to toggle.',
}
let en = false,
  d = EL.example('lp'),
  view = { x: 0, y: 0, z: 1 },
  origin = structuredClone(d),
  selected = 'C1',
  groupIds = [],
  clipboard = null,
  bends = [],
  line = -1
const txt = (k) => (words[k] || k).split('|')[en ? 1 : 0] || k,
  storage = 'electrolab.v1'
const part = (id) => d.parts.find((p) => p.id === id),
  active = () => part(selected),
  selection = () => (groupIds.length ? groupIds : selected ? [selected] : [])
try {
  const saved = JSON.parse(localStorage.getItem(storage))
  if (saved) {
    d = clean(saved.circuit)
    en = !!saved.en
    origin = clean(saved.origin)
    selected = part(saved.selected)?.id || d.parts[0]?.id || null
  }
} catch {}
function clean(data) {
  const x = EL.validate(data)
  if (![...EL.cases, 'blank'].includes(x.key)) throw Error('file')
  return {
    key: x.key,
    parts: x.parts.map(
      ({ id, type, x, y, value, rot, f, phase, closed, tap, shape, duty, offset }) => ({
        id,
        type,
        x,
        y,
        rot,
        value: limits[type] ? value : undefined,
        f: EL.isAC({ type }) ? f : undefined,
        ...(type === 'F' ? { shape, duty, offset } : {}),
        phase: EL.isAC({ type }) ? phase : undefined,
        tap: type === 'P' ? tap : undefined,
        closed: type === 'S' ? closed : undefined,
      }),
    ),
    wires: x.wires,
    junctions: x.junctions?.map(({ id, x, y }) => ({ id, x, y })),
    probes: x.probes,
  }
}
let result,
  err = '',
  running = true,
  dirty = false,
  mode = '',
  startPin = null,
  drag = null,
  hover = null,
  held = null,
  movePoint = null,
  undo = [],
  redo = [],
  gesture = null
let toastTimer
function toast(t) {
  clearTimeout(toastTimer)
  $('toast').textContent = t
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 2300)
}
function persist() {
  const state = $('storageStatus')
  if (sharedView) {
    state.textContent = txt('shared')
    return
  }
  try {
    localStorage.setItem(storage, JSON.stringify({ circuit: d, origin, en, selected }))
    state.innerHTML = icon('check') + txt('stored')
  } catch {
    state.textContent = txt('notStored')
  }
}
function snap() {
  return JSON.stringify({ d, origin, selected, groupIds })
}
function remember(s = snap()) {
  undo.push(s)
  if (undo.length > 80) undo.shift()
  redo = []
}
function changeHistory(a, b) {
  if (!a.length) return
  b.push(snap())
  ;({ d, origin, selected, groupIds } = JSON.parse(a.pop()))
  line = -1
  cancel()
  autoFit()
  update()
}
function replace(x, reset = false) {
  remember()
  d = x
  groupIds = []
  if (!reset) origin = structuredClone(x)
  selected =
    part('O1')?.id ||
    part('Q1')?.id ||
    part('T1')?.id ||
    part('Z1')?.id ||
    part('H1')?.id ||
    part('F1')?.id ||
    part('D1')?.id ||
    part('P1')?.id ||
    part('C1')?.id ||
    part('R2')?.id ||
    d.parts[0]?.id ||
    null
  line = -1
  cancel()
  autoFit()
  update()
}
const round = (v, n = 3) => Number(v.toPrecision(n)).toString()
const prefix = [
  [-12, 'p'],
  [-9, 'n'],
  [-6, 'µ'],
  [-3, 'm'],
  [0, ''],
  [3, 'k'],
  [6, 'M'],
  [9, 'G'],
]
const scaleFor = (v) =>
  v === 0 ? 0 : Math.min(9, Math.max(-12, 3 * Math.floor((Math.log10(Math.abs(v)) + 1e-9) / 3)))
const fmt = (v, u = '', n = 3) => {
  if (v == null || !Number.isFinite(v)) return '—'
  if (Math.abs(v) < 1e-13) v = 0
  let s = scaleFor(v)
  return round(v / 10 ** s, n) + ' ' + prefix.find((x) => x[0] === s)[1] + u
}
const unitVal = (p, k) => (k === 'f' ? p.f : p.value)
const colors = ['#2284ec', '#e68a18'],
  trace = ['#57caff', '#ffb856']
const flip = (p) => p.rot % 2
function deviceStatus(type, region) {
  if (type === 'O')
    return [tr('线性', 'Linear'), tr('正限幅', '+Limit'), tr('负限幅', '−Limit')][region]
  if (type === 'Q' || type === 'T')
    return [tr('截止', 'Off'), tr('放大', 'Active'), tr('饱和', 'Sat.'), tr('反偏', 'Reverse')][region]
  if (type === 'Z' && region === 2) return tr('击穿', 'Breakdown')
  return region ? tr('导通', 'On') : tr('截止', 'Off')
}
function pinTitle(pin) {
  const type = part(pin.split(':')[0])?.type
  const name = EL.pinNames[type]?.[Number(pin.at(-1))]
  return name ? pin + ' · ' + name : pin
}
const compSymbol = (type, closed = true, tile = false, rot = 0, shape = 'pwm') => {
  if (type === 'O') {
    const scale = tile ? 'scale(1 .55)' : ''
    return '<path transform="' + scale + '" d="M-48 -24H-26 M-48 24H-26 M-26 -38L34 0L-26 38Z M34 0H48 M-18 -15H-8 M-18 15H-8 M-13 10V20"/>'
  }
  if (type === 'Q' || type === 'T') {
    const arrow = type === 'Q' ? 'M14 -3L22 0L18 8' : 'M14 3L9 10L18 11'
    return '<path d="M-48 0H-22L-6 12 M6 12L22 0H48 M-20 12H20 M0 12V' +
      (tile ? 25 : 48) + ' ' + arrow + '"/>'
  }
  const shapes = {
    Z: 'M-48 0H48 M-14 -17L14 0L-14 17Z M6 -22L14 -17V17L22 22',
    D: 'M-48 0H48 M-14 -17L14 0L-14 17Z M14 -17V17',
    E: 'M-48 0H48 M-13 -13L10 0L-13 13Z M10 -13V13 M6 -10L18 -22L12 -21M18 -22L17 -16 M16 -6L28 -18L22 -17M28 -18L27 -12',
    M:
      'M-48 0H-16V6 M48 0H16V6 M-23 6H-10 M-6 6H6 M10 6H23 M-19 13H19 M0 13V' +
      (tile ? 25 : 48) +
      ' M16 0H0V5 ' + (type === 'H' ? 'M-4 3L0 -2L4 3' : 'M-4 -2L0 3L4 -2'),
    P: 'M-48 0H-26M26 0H48 M-26 -9H26V9H-26Z M0 -' + (tile ? 26 : 48) + 'V-10M-5 -17L0 -10L5 -17',
    R: 'M-48 0H-26M26 0H48 M-26 -10H26V10H-26Z',
    C: 'M-48 0H-6M6 0H48 M-6 -21V21M6 -21V21',
    L: 'M-48 0H-32' + 'a8 10 0 0 1 16 0'.repeat(4) + 'H48',
    G: 'M0 0V21M-18 21H18M-12 28H12M-5 35H5',
    S: 'M-48 0H-19M19 0H48 M-15 0L15 ' + (closed ? '0' : '-22'),
    W: 'M-44 13H0V-13H44',
  }
  if (['I', 'J', 'A', 'U'].includes(type)) {
    const symbol = {
      A: 'M-9 10L0 -10L9 10M-5 2H5',
      U: 'M-9 -10L0 10L9 -10',
      I: 'M0 13V-13M-6 -5L0 -13L6 -5',
      J: 'M-5 13V-13M-11 -5L-5 -13L1 -5M8 11C-2 6 18 -5 8 -11',
    }[type]
    const angle = tile ? 0 : ['A', 'U'].includes(type) ? -90 * rot : -90
    return (
      '<path d="M-48 0H-21M21 0H48"/><circle r="21" fill="white"/><path transform="rotate(' +
      angle +
      ')" d="' +
      symbol +
      '"/>'
    )
  }
  if (type === 'F')
    return (
      '<path d="M-48 0H-24M24 0H48"/><circle r="24" fill="white"/><path transform="rotate(' +
      (tile ? 0 : -90 * rot) +
      ')" d="' +
      shapeIcon(shape) +
      '"/>'
    )
  if (type === 'AC' || type === 'DC') {
    const rad = tile ? 21 : 25
    return (
      '<path d="M-48 0H-' +
      rad +
      'M' +
      rad +
      ' 0H48"/><circle r="' +
      rad +
      '" fill="white"/><path transform="rotate(' +
      (tile ? 0 : -90) +
      ')" d="' +
      (type === 'AC' ? 'M-15 0C-10 -19 -5 -19 0 0S10 19 15 0' : 'M-6 -10H6M0 -16V-4M-6 10H6') +
      '"/>'
    )
  }
  return (
    '<path d="' +
    shapes[type === 'H' ? 'M' : type] +
    '"/>' +
    (type === 'S' ? '<circle cx="-17" r="3" fill="white"/><circle cx="17" r="3" fill="white"/>' : '')
  )
}
function tileSvg(t) {
  let ends =
    t === 'G'
      ? [[0, -16]]
      : t === 'W'
        ? [
            [-44, 13],
            [44, -13],
          ]
        : [
            [-48, 0],
            [48, 0],
          ]
  if (['M', 'H', 'Q', 'T'].includes(t)) ends.push([0, 25])
  if (t === 'O') ends = [[48, 0], [-48, -13.2], [-48, 13.2]]
  return (
    '<svg viewBox="-56 -28 112 56"><g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="3.6" transform="translate(0 ' +
    (t === 'G' ? -16 : 0) +
    ')">' +
    compSymbol(t, false, true) +
    '</g>' +
    ends
      .map(
        ([x, y]) =>
          '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="4.2" fill="white" stroke="#2868ea" stroke-width="3"/>',
      )
      .join('') +
    '</svg>'
  )
}
function labels() {
  document.documentElement.lang = en ? 'en' : 'zh-CN'
  document.title = 'ElectroLab · ' + (en ? 'Circuit Lab' : '电路实验室')
  document.querySelectorAll('[data-t],[data-icon]').forEach((e) => {
    e.innerHTML = (e.dataset.icon ? icon(e.dataset.icon) : '') + (e.dataset.t ? txt(e.dataset.t) : '')
    if (e.dataset.tip) e.title = e.ariaLabel = txt(e.dataset.tip)
    if (e.dataset.t && e.tagName === 'BUTTON' && !e.dataset.tip)
      e.title = e.ariaLabel = txt(e.dataset.t)
  })
  document.querySelectorAll('[data-i]').forEach((e) => (e.innerHTML = icon(e.dataset.i)))
  const compactLabels = en
    ? ['Labs', '3-phase', 'Rectifier', 'Report']
    : ['案例', '三相', '整流', '报告']
  document.querySelectorAll('.labs button').forEach((b, i) => (b.dataset.short = compactLabels[i]))
  renderTheme()
  $('wave').title = $('wave').ariaLabel = txt('waveHelp')
  $('lang').textContent = en ? '中' : 'EN'
  $('filter').placeholder = $('filter').ariaLabel = txt('search')
  $('lang').ariaLabel = $('lang').title = en ? '切换至中文' : 'Switch to English'
  $('selector').ariaLabel = $('selector').title = txt('findPart')
  $('split').ariaLabel = $('split').title = txt('split')
  $('board').ariaLabel = txt('schematic')
  $('time').ariaLabel = txt('timeBase')
  renderLibrary()
  const time = $('time'),
    old = time.value
  time.innerHTML =
    '<option value="0">' +
    txt('auto') +
    '</option>' +
    [0.000001, 0.00001, 0.0001, 0.001, 0.01, 0.1, 1, 10]
      .map((n) => '<option value="' + n + '">' + fmt(n, 's') + '/div</option>')
      .join('')
  time.value = old || '0'
}
words.components = '基础元件|Basic parts'
words.links = '连接|Connections'
function showDialog(title, body) {
  $('dialog').classList.toggle('precisionDialog', title === 'precisionScope')
  $('dialog').classList.toggle('benchDialog', title === 'bench')
  $('dialog').classList.toggle('rectDialog', title === 'rect')
  $('dialog').classList.toggle('phaseDialog', title === 'three')
  $('dialog').classList.toggle('study', title === 'studies')
  $('dialog').setAttribute('aria-label', txt(title))
  $('dialogBody').innerHTML =
    '<h2>' +
    txt(title) +
    '<span class="spacer"></span><button id="close" aria-label="' +
    txt('close') +
    '">' +
    icon('close') +
    '</button></h2>' +
    body
  $('close').onclick = () => $('dialog').close()
  $('dialog').showModal()
}
$('cases').onclick = () => {
  showDialog(
    'cases',
    EL.cases
      .map(
        (k) =>
          '<button class="option" data-key="' +
          k +
          '">' +
          icon(['dc', 'switch'].includes(k) ? 'wire' : 'pulse') +
          '<span><b>' +
          txt(k) +
          '</b><span class="small">' +
          txt(k + 'Tip') +
          '</span></span></button>',
      )
      .join('') +
      '<p>' +
      txt('undoable') +
      '</p>',
  )
  document.querySelectorAll('[data-key]').forEach(
    (b) =>
      (b.onclick = () => {
        $('dialog').close()
        replace(EL.example(b.dataset.key))
      }),
  )
}
$('dialog').onclick = (e) => {
  if (e.target === $('dialog')) e.target.close()
}
const site = 'https://baldwincdanielm-ui.github.io/ElectroLab/'
const repo = 'https://github.com/baldwincdanielm-ui/ElectroLab'
// Only show downloads on the hosted site. No network calls on startup.
if (location.protocol === 'https:' && location.hostname !== 'electrolab.invalid') {
  $('desktop').hidden = false
  $('desktop').onclick = () => {
    const version = 'APP_PACKAGE_VERSION'
    const base = repo + '/releases/download/v' + version + '/'
    const win = base + 'ElectroLab-' + version
    showDialog(
      'winDownloads',
      `
      <p>Windows 10 / 11 · x64 · v${version}</p>
      <div class="downloadChoices">
        <a href="${win}-Setup-x64.exe">${icon('download')}${tr('下载安装包', 'Get installer')} (.exe)</a>
        <a href="${win}-Portable-x64.zip">${tr('免安装版', 'Portable')} (.zip)</a>
      </div>
      <p>${tr('安装到当前用户，开始菜单可启动。免安装版请完整解压，再运行 ElectroLab.exe。两者均需 WebView2。', 'Install for the current user and launch from Start, or extract the whole ZIP and run ElectroLab.exe. Both require WebView2.')}</p>
      <p>${tr('程序未签名。请核对发布页和 SHA-256。网页版进度请先保存为 JSON，再在客户端打开。', 'Unsigned build. Verify the release and SHA-256. Transfer your browser circuit using Save and Open (JSON).')}</p>
      <div class="downloadLinks">
        <a href="${repo}/releases/tag/v${version}" target="_blank" rel="noopener">${tr('版本说明', 'Release notes')} ↗</a>
        <a href="${base}SHA256SUMS.txt">SHA-256</a>
        <a href="${base}ElectroLab.html">${tr('其他系统 · 离线 HTML', 'Other systems · Offline HTML')}</a>
      </div>`,
    )
  }
}
const feedbackLink = () =>
  '<a class="feedback" target="_blank" rel="noopener noreferrer" href="' +
  repo +
  '/issues/new/choose">' +
  txt('feedback') +
  ' ↗</a>'
$('help').onclick = () =>
  showDialog(
    'help',
    [6, 1, 2, 3, 'benchGuide', 4, 5]
      .map(
        (i) =>
          '<p>' +
          txt(i === 'benchGuide' ? i : sharedView && i === 5 ? 'preview' : 'guide' + i) +
          '</p>',
      )
      .join('') + feedbackLink(),
  )

// Fragment-only snapshot. The circuit schema uses ASCII IDs and numeric values.
let sharedView = false
function circuitLink() {
  const snapshot = clean(d)
  const base64 = btoa(JSON.stringify(snapshot))
  return site + '#v1=' + base64.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}
function openSnapshot() {
  const hash = location.hash
  if (!hash.startsWith('#v1=') && !hash.startsWith('#lab=')) return
  try {
    let copy, study
    if (hash.startsWith('#lab=')) {
      const args = new URLSearchParams(hash.slice(1))
      const key = args.get('lab')
      study = args.get('view')
      if (key === 'three') return openThree(args)
      if (key === 'rect') return openRect(args)
      if (!EL.cases.includes(key)) throw Error('invalidLink')
      copy = EL.example(key)
    } else {
      if (hash.length > 140000 || !/^#v1=[A-Za-z0-9_-]+$/.test(hash)) throw Error('invalidLink')
      const data = atob(hash.slice(4).replaceAll('-', '+').replaceAll('_', '/'))
      copy = clean(JSON.parse(data))
    }
    sharedView = true
    if ($('dialog').open) $('dialog').close()
    running = true
    replace(copy)
    toast(txt('preview'))
    if (['step', 'sweep', 'transient'].includes(study)) openStudy(study)
  } catch {
    toast(txt('invalidLink'))
  }
}
$('share').onclick = () => {
  const url = circuitLink()
  showDialog(
    'share',
    '<p>' +
      txt('linkNote') +
      '</p>' +
      '<div class="shareBox"><input id="shareUrl" readonly aria-label="' +
      txt('share') +
      '"><button class="primary" id="copyLink">' +
      txt('copy') +
      '</button></div>' +
      '<p role="status" id="copyStatus">' +
      (url.length > 2000 ? txt('longLink') : '') +
      '</p>' +
      feedbackLink(),
  )
  const input = $('shareUrl')
  input.value = url
  input.onclick = () => input.select()
  $('copyLink').onclick = async () => {
    const button = $('copyLink'),
      status = $('copyStatus')
    try {
      await navigator.clipboard.writeText(url)
      button.textContent = txt('copied')
    } catch {
      input.focus()
      input.select()
      status.textContent = txt('manual')
    }
  }
}
$('fresh').onclick = () => replace(EL.example('blank'))
$('reset').onclick = () => replace(structuredClone(origin), true)
$('undo').onclick = () => changeHistory(undo, redo)
$('redo').onclick = () => changeHistory(redo, undo)
$('lang').onclick = () => {
  en = !en
  labels()
  update(false, false)
}
$('save').onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'ElectroLab-' + d.key + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
$('load').onclick = () => $('file').click()
$('file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  try {
    if (file.size > 100000) throw Error()
    replace(clean(JSON.parse(await file.text())))
  } catch {
    toast(txt('file'))
  }
  e.target.value = ''
}
const board = $('board'),
  surface = $('surface')
let factor = 1
function dimensions() {
  const w = surface.clientWidth,
    h = surface.clientHeight
  factor = Math.min(w / 700, h / 400) * view.z || 1
  return { w, h, cx: w / 2 - view.x * factor, cy: h / 2 - view.y * factor - 6 }
}
function autoFit() {
  const coords = [
    ...Editor.items(d),
    ...d.wires.flatMap((w) => (w[2] || []).map(([x, y]) => ({ x, y }))),
  ]
  const xx = coords.map((p) => p.x * 24),
    yy = coords.map((p) => p.y * 24)
  let minX = Math.min(...xx),
    maxX = Math.max(...xx),
    minY = Math.min(...yy),
    maxY = Math.max(...yy)
  view = { x: 0, y: 0, z: 1 }
  if (!xx.length) return
  view.x = (minX + maxX) / 2
  view.y = (minY + maxY) / 2
  view.z = Math.min(1, 700 / (maxX - minX + 290), 400 / (maxY - minY + 195))
}
function pos(e) {
  const { cx, cy } = dimensions(),
    r = board.getBoundingClientRect()
  return [(e.clientX - r.left - cx) / factor, (e.clientY - r.top - cy) / factor]
}
const pixels = (pt) => pt.map((v) => v * 24)
const terminal = (pin) => pixels(Editor.terminal(d, pin))
const pathFor = (w) =>
  'M' +
  Editor.route(d, w)
    .map((pt) => pixels(pt).join(' '))
    .join(' L')
const draftPath = () =>
  pathFor([startPin.pin || startPin.point, movePoint, bends.length ? bends : undefined])
const gridPoint = (pt) => pt.map((v) => Math.max(-100, Math.min(100, Math.round(v / 24))))
// The grid and components share the same origin, including fractional zoom.
// Keep the pattern outside the circuit group so reports only copy the drawing.
function draftingGrid(cx, cy, spacing) {
  const step = spacing < 9 ? spacing * 5 : spacing
  const pitch = 5 * step
  const marks = [0, 1, 2, 3, 4].map((i) => (i + 0.5) * step)
  const lines = marks.map((p, i) =>
    `<path stroke="var(--${i ? 'minor' : 'major'})" stroke-width="${i ? 0.85 : 1.2}"
      d="M${p} 0V${pitch}M0 ${p}H${pitch}"/>`,
  )
  const dots = marks.flatMap((x) =>
    marks.map((y) => `<circle cx="${x}" cy="${y}" r="${step < 15 ? 0.7 : 1.12}" fill="var(--snap)"/>`),
  )
  return `<defs><pattern id="draftPitch" patternUnits="userSpaceOnUse"
    x="${cx - step / 2}" y="${cy - step / 2}" width="${pitch}" height="${pitch}">
    ${lines.join('')}${dots.join('')}</pattern></defs>
    <rect id="draftGrid" width="100%" height="100%" fill="url(#draftPitch)"/>`
}
function draw() {
  const { cx, cy } = dimensions()
  board.classList.toggle('compact', factor < 0.77)
  const grid = draftingGrid(cx, cy, factor * 24)
  $('pct').textContent = Math.round(view.z * 100) + '%'
  let s =
    '<g transform="translate(' +
    cx +
    ' ' +
    cy +
    ') scale(' +
    factor +
    ')" fill="none" stroke="#334966" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">'
  for (const [i, w] of d.wires.entries()) {
    const path = pathFor(w),
      highlighted = i === line || (groupIds.length && Editor.internal(w, groupIds))
    s +=
      '<g data-line="' +
      i +
      '"><path d="' +
      path +
      '" stroke="transparent" stroke-width="15"/><path d="' +
      path +
      '" stroke="' +
      (highlighted ? '#2064ff' : '#405777') +
      '" stroke-width="' +
      (highlighted ? 4 : 2.6) +
      '"/></g>'
  }
  if (startPin && movePoint)
    s +=
      '<path id="draftWire" pointer-events="none" d="' +
      draftPath() +
      '" stroke="#2765ff" stroke-dasharray="6 6"/>'
  for (const p of d.parts) {
    const g = p.type === 'G',
      v = flip(p),
      sel = selection().includes(p.id),
      src = source(p)
    const a = g ? 29 : v ? (p.type === 'O' ? 41 : 33) : 54,
      b = g ? 27 : v ? 54 : (p.type === 'O' ? 41 : 32)
    let textX = v ? (p.x <= 0 ? -46 : 46) : 0,
      textY = v ? -5 : -35
    if (p.type === 'O' && !v) textY = -46
    if (['M', 'H', 'Q', 'T'].includes(p.type)) {
      if (v) textX = p.rot === 1 ? 46 : -46
      else textX = 45
    }
    if (p.type === 'P') {
      if (v) textX = p.rot === 1 ? -46 : 46
      else textX = 40
    }
    const h = g ? 17 : 0
    s += '<g data-id="' + p.id + '" transform="translate(' + p.x * 24 + ' ' + p.y * 24 + ')">'
    s +=
      '<rect x="' +
      -a +
      '" y="' +
      (-b + h) +
      '" width="' +
      a * 2 +
      '" height="' +
      b * 2 +
      '" rx="4" fill="' +
      (sel ? '#eaf2ff' : 'transparent') +
      '" stroke="' +
      (sel ? '#628efb' : 'none') +
      '" stroke-width="1.5" stroke-dasharray="5 4"/>'
    if (p.type === 'E' && result?.transient) {
      const current = EL.measure(result, 'currents', p.id).dc
      if (current > 1e-6)
        s +=
          '<circle class="emission" r="23" fill="#ffb122" stroke="none" opacity="' +
          Math.min(0.88, Math.sqrt(current / 0.02)) +
          '"/>'
    }
    s +=
      '<g transform="rotate(' +
      p.rot * 90 +
      ')" stroke="' +
      (sel ? '#1e5cfa' : '#20395b') +
      '" stroke-width="3.2">' +
      compSymbol(p.type, p.closed, false, p.rot, p.shape) +
      '</g>'
    if (!g) {
      const anchor = v ? (textX < 0 ? 'end' : 'start') : 'middle'
      let val = limits[p.type] ? fmt(p.value, unit[p.type]) : txt(p.closed ? 'closed' : 'opened')
      if (p.type === 'F') val = waveName(p.shape) + (p.shape === 'pwm' ? ' ' + p.duty + '%' : '')
      if (p.type === 'M' || p.type === 'H') val = 'Vₜ ' + val
      if (p.type === 'Q' || p.type === 'T') val = 'β ' + round(p.value)
      if (p.type === 'O') val = '±' + val
      if (p.type === 'Z') val = 'Vᴢ ' + val
      if (p.type === 'P') val += ' · ' + p.tap + '%'
      if (p.type === 'A' || p.type === 'U') {
        const z = EL.reading(result, p.type === 'A' ? 'currents' : 'differences', p.id)
        val = z != null && !dirty ? fmt(z, p.type === 'A' ? 'A' : 'V', 4) : '—'
      }
      s +=
        '<g stroke="none" text-anchor="' +
        anchor +
        '" fill="' +
        (sel ? '#205df4' : '#142e50') +
        '" font-size="18" font-weight="650"><text x="' +
        textX +
        '" y="' +
        textY +
        '">' +
        p.id +
        '</text><text x="' +
        textX +
        '" y="' +
        (v ? textY + 23 : p.type === 'O' ? 56 : 33) +
        '" font-size="16" font-weight="500" fill="#3e5574">' +
        val +
        '</text>'
      if (EL.isAC(p))
        s +=
          '<text x="' +
          textX +
          '" y="' +
          (v ? textY + 44 : 55) +
          '" font-size="16" font-weight="500" fill="#3e5574">' +
          fmt(p.f, 'Hz') +
          (p.phase ? ' ∠' + round(p.phase, 4) + '°' : '') +
          '</text>'
      s += '</g>'
    }
    s += '</g>'
  }
  const probes = []
  for (let [i, pin] of d.probes.entries()) {
    if (!pin) continue
    let [x, y] = terminal(pin),
      p = part(pin.split(':')[0]) || { type: 'G', rot: 0 }
    let tagY = y + (y <= 0 ? -38 : 38),
      tagX = x + (flip(p) || p.type === 'G' ? 0 : pin.endsWith('0') ? -38 : 38)
    if (flip(p) && (p.type === 'Q' || p.type === 'T') && !pin.endsWith('2')) {
      tagX += 52
      tagY = y + Math.sign(y - p.y * 24) * 38
    }
    const corner = d.wires.find(
      (w) =>
        !w[2] &&
        w.includes(pin) &&
        !['G', undefined].includes(part(w.find((e) => e !== pin).split(':')[0])?.type),
    )
    if (corner && flip(p) && p.type !== 'G') {
      const other = corner.find((k) => k !== pin),
        q = part(other.split(':')[0])
      if (!flip(q) && Math.abs(terminal(other)[1] - y) <= 72) {
        y = terminal(other)[1]
        tagY = y + (y <= 0 ? -32 : 32)
      }
    }
    if (flip(p) && source(p)) tagY = y + Math.sign(terminal(pin)[1] - p.y * 24) * 38
    if (probes.some((t) => Math.hypot(t[0] - tagX, t[1] - tagY) < 46)) tagX += 68
    probes.push([tagX, tagY])
    const reading = dirty ? null : EL.reading(result, 'signals', i)
    const probeInk = i ? '#ab5806' : '#0965c8'
    const probeBg = i ? '#ffecd0' : '#e0efff'
    s +=
      '<g stroke="' +
      colors[i] +
      '"><path pointer-events="none" d="M' +
      x +
      ' ' +
      y +
      'L' +
      tagX +
      ' ' +
      tagY +
      '" stroke-width="1.7"/><circle style="cursor:crosshair" data-corner="' +
      i +
      '" cx="' +
      x +
      '" cy="' +
      y +
      '" r="4" fill="' +
      colors[i] +
      '"/></g><g data-probe="' +
      i +
      '" style="cursor:pointer" transform="translate(' +
      tagX +
      ' ' +
      tagY +
      `)" stroke="none" fill="${probeInk}" text-anchor="middle">
      <rect x="-31" y="-17" width="62" height="34" rx="6" fill="${probeBg}"/>
      <text font-size="12" font-weight="700" y="-3">CH${i+1} ${result?.transient || result?.f ? 'RMS' : 'DC'}</text>
      <text font-size="12" y="11">${fmt(reading,'V')}</text></g>`
  }
  for (const pin of [...d.parts.flatMap(pins), ...(d.junctions || []).map((p) => p.id + ':0')]) {
    const [x, y] = terminal(pin),
      marked = pin === startPin?.pin || groupIds.includes(pin.split(':')[0]),
      linked = d.wires.some((w) => w.includes(pin))
    s +=
      '<g data-pin="' +
      pin +
      '"><title>' +
      pinTitle(pin) +
      '</title><circle class="pin" cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      (marked ? 7 : 4.6) +
      '" stroke="' +
      (linked ? '#405777' : '#1d68f5') +
      '" stroke-width="2.1" fill="' +
      (marked ? '#2064ff' : linked ? '#405777' : 'white') +
      '"/><circle cx="' +
      x +
      '" cy="' +
      y +
      '" r="11" fill="transparent" stroke="none"/></g>'
  }
  if (drag?.box) {
    const [x, y] = drag.box,
      [u, v] = drag.end
    s += `<rect id="marquee" pointer-events="none" x="${Math.min(x, u)}" y="${Math.min(y, v)}" width="${Math.abs(x - u)}" height="${Math.abs(y - v)}" fill="#4285ff22" stroke="#347bfa" stroke-width="1.5" stroke-dasharray="6 4"/>`
  }
  board.innerHTML = grid + s + '</g>'
  board.classList.toggle('drawing', !!mode)
  $('mode').textContent =
    mode === 'B'
      ? txt('dragBox')
      : mode === 'W'
        ? txt(startPin ? 'next' : 'connect')
        : mode.startsWith('CH')
          ? txt('probe') + ' ' + mode
          : mode
            ? txt('place') + ' · ' + txt(mode)
            : ''
  $('toolState').innerHTML =
    icon(
      mode === 'B'
        ? 'box'
        : mode === 'W'
          ? 'wire'
          : mode.startsWith('CH')
            ? 'pulse'
            : mode
              ? 'plus'
              : 'pointer',
    ) + (mode ? txt(mode) : txt('selectTool'))
  $('copyParts').disabled = !selection().length || groupIds.length === 1
  $('pasteParts').disabled = !clipboard
  $('emptyBoard').hidden = !!d.parts.length || !!d.wires.length || !!mode
  const pressed = (button, state) => {
    button.classList.toggle('active', state)
    button.setAttribute('aria-pressed', state)
  }
  pressed($('pointer'), !mode)
  pressed($('wire'), mode === 'W')
  pressed($('box'), mode === 'B')
  document.querySelectorAll('#tiles .tile').forEach((b) => pressed(b, b.dataset.type === mode))
  for (let i = 1; i <= 2; i++) pressed($('ch' + i), mode === 'CH' + i)
}
function cancel() {
  mode = ''
  startPin = null
  bends = []
  movePoint = null
  drag = null
}
function tool(m) {
  const same = mode === m
  cancel()
  mode = same ? '' : m
  draw()
}
function place(t, xy) {
  if (d.parts.length >= 60) return toast(txt('limit'))
  const [x, y] = xy.map((v) => Math.max(-100, Math.min(100, Math.round(v / 24))))
  if (Editor.items(d).some((p) => p.x === x && p.y === y)) return toast(txt('occupied'))
  let id,
    n = 1
  do {
    id = (['AC', 'DC'].includes(t) ? 'V' : t) + n++
  } while (part(id))
  let p = {
    id,
    type: t,
    x,
    y,
    rot: ['M', 'H', 'Q', 'T', 'F', 'AC', 'DC', 'C', 'I', 'J', 'P', 'U'].includes(t) ? 1 : 0,
  }
  if (limits[t])
    p.value = {
      D: 0.7,
      E: 2,
      M: 2.5,
      H: 2.5,
      Q: 100,
      T: 100,
      O: 12,
      Z: 5.1,
      R: 1000,
      C: 1e-7,
      L: 0.01,
      AC: 5,
      DC: 9,
      I: 0.01,
      J: 0.01,
      P: 10000,
    }[t]
  if (EL.isAC(p)) p.f = 1000
  if (t === 'F')
    Object.assign(p, {
      value: 2.5,
      phase: 0,
      offset: 2.5,
      duty: 40,
      shape: d.parts.some((q) => q.type === 'F' && q.shape !== 'sine') ? 'sine' : 'pwm',
    })
  if (t === 'P') p.tap = 50
  if (t === 'S') p.closed = false
  remember()
  d.parts.push(p)
  selected = id
  groupIds = []
  line = -1
  if (source(p) && !d.probes[0]) d.probes[0] = pins(p)[0]
  cancel()
  update()
}
function remove() {
  if (line < 0 && !selection().length) return
  remember()
  Editor.erase(d, selection(), line)
  groupIds = []
  selected = null
  line = -1
  cancel()
  update()
}
function rotate() {
  let p = active()
  if (!p || p.type === 'G') return
  remember()
  p.rot = (p.rot + 1) % 4
  update()
}
function toggle() {
  let p = active()
  if (p?.type === 'S') {
    remember()
    p.closed = !p.closed
    update()
  }
}
$('tiles').onclick = (e) => {
  const group = e.target.closest('[data-group]')?.dataset.group
  if (group) {
    if (collapsed.has(group)) collapsed.delete(group)
    else collapsed.add(group)
    renderLibrary()
    $('tiles')
      .querySelector('[data-group="' + group + '"]')
      ?.focus({ preventScroll: true })
    return
  }
  const t = e.target.closest('[data-type]')?.dataset.type
  if (t) tool(t)
}
$('tiles').ondragstart = (e) => {
  let t = e.target.closest('[data-type]')?.dataset.type
  if (!t || t === 'W') return e.preventDefault()
  e.dataTransfer.setData('application/x-electrolab', t)
}
board.ondragover = (e) => e.preventDefault()
board.ondrop = (e) => {
  e.preventDefault()
  const t = e.dataTransfer.getData('application/x-electrolab')
  if (EL.types.includes(t)) place(t, pos(e))
}
$('pointer').onclick = () => {
  cancel()
  draw()
}
$('wire').onclick = () => tool('W')
$('box').onclick = () => tool('B')
$('copyParts').onclick = () => copyParts()
$('pasteParts').onclick = pasteParts
for (let i = 1; i <= 2; i++)
  $('ch' + i).onclick = () => {
    expandScope(false)
    tool('CH' + i)
  }
function selectItems(ids) {
  line = -1
  selected = ids.length === 1 && part(ids[0]) ? ids[0] : null
  groupIds = selected ? [] : ids
}
function copyParts(quiet = false) {
  if (!selection().length) return
  const clip = Editor.copy(d, selection())
  if (!clip.parts.length && !clip.wires.length) return
  clipboard = clip
  $('pasteParts').disabled = false
  if (!quiet) toast(txt('copied'))
  return true
}
function pasteParts() {
  if (!clipboard) return
  try {
    const next = Editor.paste(d, clipboard)
    remember()
    d = next.d
    selectItems(next.ids)
    cancel()
    autoFit()
    update()
  } catch (e) {
    toast(txt(e.message))
  }
}
function finishWire(end) {
  try {
    const next = Editor.connect(d, startPin, end, bends)
    if (next) {
      remember()
      d = next
    }
    cancel()
    update()
  } catch (e) {
    toast(txt(e.message))
  }
}
function wireClick(pin, wire, point) {
  const target = pin
    ? { pin }
    : wire != null
      ? Editor.tap(
          d,
          +wire,
          point.map((v) => v / 24),
        )
      : { point: gridPoint(point) }
  if (!startPin) {
    mode = 'W'
    startPin = target
    movePoint = target.point || Editor.terminal(d, pin || target.pin)
    draw()
    return
  }
  if (pin || wire != null) return finishWire(target)
  if (bends.length && Editor.same(bends.at(-1), target.point)) {
    bends.pop()
    return finishWire(target)
  }
  if (bends.length >= 32) return toast(txt('limit'))
  bends.push(target.point)
  movePoint = target.point
  draw()
}
let lastSwitch = 0,
  lastSwitchId = null
board.onpointerdown = (e) => {
  if (e.button !== 0 || drag) return
  const on = (k) => e.target.closest('[data-' + k + ']')?.dataset[k],
    pin = on('pin') || (on('corner') != null ? d.probes[+on('corner')] : null),
    wire = on('line'),
    id = on('id'),
    probe = on('probe')
  const point = pos(e)
  if (mode === 'B' || (!mode && e.shiftKey)) {
    board.setPointerCapture(e.pointerId)
    drag = { box: point, end: point, pid: e.pointerId }
    draw()
    return
  }
  if (mode.startsWith('CH')) {
    let at = pin || (wire != null ? d.wires[wire][0] : null)
    if (at) {
      remember()
      d.probes[+mode[2] - 1] = at
      cancel()
      update()
    }
    return
  }
  if (mode && mode !== 'W') return place(mode, point)
  if (probe != null) return tool('CH' + (+probe + 1))
  const nodeId = pin && !part(pin.split(':')[0]) ? pin.split(':')[0] : null
  if ((pin && !nodeId) || mode === 'W') return wireClick(pin, wire, point)
  const targetId = nodeId || id
  const now = performance.now()
  const doubleSwitch = id && part(id)?.type === 'S' && lastSwitchId === id && now - lastSwitch < 430
  lastSwitchId = doubleSwitch ? null : id
  lastSwitch = now
  if (!targetId || !groupIds.includes(targetId)) selectItems(targetId ? [targetId] : [])
  line = wire != null ? +wire : -1
  if (doubleSwitch) {
    toggle()
    return
  }
  if (wire == null) {
    board.setPointerCapture(e.pointerId)
    drag = {
      id: targetId,
      pin: nodeId ? pin : null,
      x: e.clientX,
      y: e.clientY,
      p: { ...view },
      original: d,
      pre: snap(),
      pid: e.pointerId,
    }
  }
  draw()
  properties()
  persist()
}
board.onpointermove = (e) => {
  if (startPin) {
    const pin = e.target.closest('[data-pin]')?.dataset.pin
    const wire = e.target.closest('[data-line]')?.dataset.line
    const target = pin
      ? { pin }
      : wire != null
        ? Editor.tap(
            d,
            +wire,
            pos(e).map((v) => v / 24),
          )
        : { point: gridPoint(pos(e)) }
    movePoint = target.point || Editor.terminal(d, target.pin)
    $('draftWire')?.setAttribute('d', draftPath())
    return
  }
  if (!drag || drag.pid !== e.pointerId) return
  if (drag.box) {
    drag.end = pos(e)
    const [x, y] = drag.box,
      [u, v] = drag.end
    selectItems(
      Editor.items(d)
        .filter((p) => (p.x * 24 - x) * (p.x * 24 - u) <= 0 && (p.y * 24 - y) * (p.y * 24 - v) <= 0)
        .map((p) => p.id),
    )
    draw()
    return
  }
  const dx = (e.clientX - drag.x) / factor,
    dy = (e.clientY - drag.y) / factor
  if (drag.id) {
    d =
      Editor.move(drag.original, selection(), Math.round(dx / 24), Math.round(dy / 24)) || drag.original
  } else {
    view.x = drag.p.x - dx
    view.y = drag.p.y - dy
  }
  draw()
}
board.onpointerup = board.onpointercancel = (e) => {
  if (!drag || drag.pid !== e.pointerId) return
  if (drag.box) {
    cancel()
    draw()
    properties()
    persist()
    return
  }
  if (drag.id && drag.pre === snap()) {
    d = drag.original
    if (drag.pin && e.type !== 'pointercancel') {
      const pin = drag.pin
      drag = null
      wireClick(pin, null, pos(e))
      return
    }
  }
  if (drag.id && drag.pre !== snap()) {
    if (e.type === 'pointercancel' || Editor.occupied(d, selection())) {
      d = drag.original
      if (e.type !== 'pointercancel') toast(txt('occupied'))
    } else remember(drag.pre)
    update(false, false)
  }
  drag = null
}

function zoom(f, pointer = null) {
  const before = pointer && pos(pointer)
  view.z = Math.max(0.12, Math.min(3, view.z * f))
  if (pointer) {
    const after = pos(pointer)
    view.x += before[0] - after[0]
    view.y += before[1] - after[1]
  }
  draw()
}
$('smaller').onclick = () => zoom(1 / 1.2)
$('bigger').onclick = () => zoom(1.2)
$('fit').onclick = () => {
  autoFit()
  draw()
}
board.onwheel = (e) => {
  e.preventDefault()
  zoom(e.deltaY > 0 ? 1 / 1.1 : 1.1, e)
}
document.onkeydown = (e) => {
  if ($('dialog').open || $('reportViewer').open || ['INPUT', 'SELECT'].includes(e.target.tagName))
    return
  const k = e.key.toLowerCase()
  if (drag && k !== 'escape') return
  if (e.ctrlKey || e.metaKey) {
    if (k === 'a') {
      e.preventDefault()
      cancel()
      selectItems(Editor.items(d).map((p) => p.id))
      draw()
      properties()
    }
    if (k === 'c' && !window.getSelection().toString() && copyParts()) e.preventDefault()
    if (k === 'v' && clipboard) {
      e.preventDefault()
      pasteParts()
    }
    if (k === 'd' && copyParts(true)) {
      e.preventDefault()
      pasteParts()
    }
    if (k === 'z' || k === 'y') {
      e.preventDefault()
      $(k === 'y' || e.shiftKey ? 'redo' : 'undo').click()
    }
    if (k === 's') {
      e.preventDefault()
      $('save').click()
    }
    if (k === 'o') {
      e.preventDefault()
      $('load').click()
    }
    return
  }
  if (k === '/' && $('filter').getClientRects().length) {
    e.preventDefault()
    $('filter').focus()
  }
  if (e.altKey || e.repeat) return
  if (k === 'g') $('gridToggle').click()
  if (k === 'f') $('focusBoard').click()
  if (k === 'escape') {
    if (drag?.original) d = drag.original
    if (drag?.box) {
      selectItems([])
      properties()
    }
    if (!mode && groupIds.length) {
      selectItems([])
      properties()
    }
    holdAt(null)
    toggleView('focusBoard', false)
    cancel()
    expandScope(false)
    draw()
  }
  if (k === 'b') tool('B')
  if (startPin && k === 'enter') {
    e.preventDefault()
    if (bends.length) finishWire({ point: bends.pop() })
    else if (!Editor.same(movePoint, startPin.point || Editor.terminal(d, startPin.pin)))
      finishWire({ point: movePoint })
  }
  if (startPin && (k === 'backspace' || k === 'delete')) {
    e.preventDefault()
    bends.pop()
    draw()
    return
  }
  if (k === 'w') tool('W')
  if (k === 'r') rotate()
  if (k === 'delete' || k === 'backspace') remove()
}
const preset = {
  D: [0.2, 0.3, 0.6, 0.7],
  E: [1.8, 2, 2.2, 3.2],
  M: [1, 1.8, 2.5, 4],
  H: [1, 1.8, 2.5, 4],
  Z: [3.3, 5.1, 9.1, 12],
  Q: [50, 100, 150, 200],
  T: [50, 100, 150, 200],
  O: [3.3, 5, 12, 15],
  I: [0.001, 0.005, 0.01, 0.02],
  P: [1000, 5000, 10000, 50000],
  C: [1e-8, 4.7e-8, 1e-7, 1e-6],
  L: [0.001, 0.01, 0.1, 1],
  R: [100, 1000, 4700, 10000],
  DC: [3, 5, 9, 12],
  AC: [1, 3, 5, 10],
  f: [100, 500, 1000, 5000],
}
function properties() {
  const area = $('fields'),
    p = active()
  const selector = $('selector')
  selector.replaceChildren(...d.parts.map((item) => new Option(item.id, item.id)))
  if (!p) selector.add(new Option('—', ''), 0)
  selector.value = p?.id || ''
  selector.disabled = !d.parts.length
  if (groupIds.length) {
    const count = d.parts.filter((p) => groupIds.includes(p.id)).length
    const nodes = groupIds.length - count
    const lone = nodes === 1 && !count
    area.innerHTML =
      '<strong>' +
      (en ? count + ' parts · ' + nodes + ' junctions' : count + ' 个元件 · ' + nodes + ' 个节点') +
      '</strong><p>' +
      txt('groupHint') +
      '</p><div class="ops"><button id="duplicate">' +
      icon('duplicate') +
      txt('duplicate') +
      '</button><button id="del">' +
      icon('trash') +
      txt('del') +
      '</button></div>'
    if (lone) {
      $('duplicate').hidden = true
      area.querySelector('p').textContent = en
        ? 'Drag the junction to move it. Click to start a branch.'
        : '拖动节点调整位置，单击可从这里接线。'
    }
    $('duplicate').onclick = () => {
      if (copyParts(true)) pasteParts()
    }
    $('del').onclick = remove
    return
  }
  if (line >= 0) {
    area.innerHTML =
      '<div class="propHead"><div class="partIcon">' +
      tileSvg('W') +
      '</div><strong>' +
      txt('W') +
      '</strong></div><p>' +
      d.wires[line].slice(0, 2).join(' ↔ ') +
      '</p><div class="ops"><button id="del">' +
      icon('trash') +
      txt('removeWire') +
      '</button></div>'
    $('del').onclick = remove
    return
  }
  if (!p) {
    area.innerHTML = '<div class="empty">' + txt('empty') + '</div>'
    return
  }
  const t = p.type,
    keys = t === 'F' || !limits[t] ? [] : EL.isAC(p) ? [t, 'f'] : [t]
  const form = (k) => {
    const [lo, hi] = limits[k],
      val = unitVal(p, k),
      s = scaleFor(val)
    const label = k === 'f' ? 'frequency' : k === 'AC' ? 'strength' : k === 'DC' ? 'voltage' : k + 'val'
    let opts = prefix
      .filter(([i]) => i >= scaleFor(lo) && i <= scaleFor(hi))
      .map(
        ([i, pr]) =>
          '<option value="' + i + '" ' + (s === i ? 'selected' : '') + '>' + pr + unit[k] + '</option>',
      )
      .join('')
    return (
      '<label class="label" for="num' +
      k +
      '">' +
      txt(label) +
      '</label><div class="control"><input id="num' +
      k +
      '" type="number" step="any" value="' +
      round(val / 10 ** s, 10) +
      '"><select aria-label="Unit ' +
      k +
      '" id="unit' +
      k +
      '">' +
      opts +
      '</select></div>' +
      '<input aria-label="' +
      txt(label) +
      '" type="range" id="range' +
      k +
      '" min="' +
      Math.log10(lo) +
      '" max="' +
      Math.log10(hi) +
      '" step="0.005" value="' +
      Math.log10(val) +
      '">' +
      (keys.length === 1
        ? '<div class="presets">' +
          preset[k]
            .map(
              (n) =>
                '<button data-value="' +
                n +
                '" class="' +
                (Math.abs(n - val) < n * 1e-8 ? 'chosen' : '') +
                '">' +
                fmt(n, unit[k]).replace(' ', '') +
                '</button>',
            )
            .join('') +
          '</div>'
        : '')
    )
  }
  area.innerHTML =
    `<div class="propHead"><div class="partIcon">${tileSvg(t)}</div>
       <strong>${txt(t)}</strong><span class="partPose">${t === 'G' ? '0 V' : p.rot * 90 + '°'}</span></div>` +
    (t === 'F' ? generatorPanel(p) : keys.map(form).join('')) +
    (t !== 'F' && EL.isAC(p)
      ? `<label class="label" for="numPhase">${txt('initialPhase')}</label>
      <div class="control"><input type="number" id="numPhase" min="-360" max="360" step="any" value="${p.phase || 0}"></div>`
      : '') +
    (t === 'P'
      ? `<label class="label" for="tap">${txt('tap')} <output id="tapValue">${p.tap}%</output></label><input id="tap" type="range" min="0" max="100" step="1" value="${p.tap}"><div class="small">${txt('tapHelp')}</div>`
      : '') +
    (EL.semiconductor(p) || ['A', 'U'].includes(t) ? '<p class="empty">' + txt(t + 'Help') + '</p>' : '') +
    (t === 'S'
      ? '<button id="toggle" class="primary">' +
        txt(p.closed ? 'closed' : 'opened') +
        ' · ' +
        txt('toggle') +
        '</button><p class="empty">' +
        txt('switchHint') +
        '</p>'
      : '') +
    (t === 'G' ? '<div class="empty">' + txt('gref') + '</div>' : '') +
    (!source(p) && t !== 'G' ? '<div class="readout" id="readout"></div>' : '') +
    (!['G','U'].includes(t) ? '<button id="probeCurrent">' + icon('pulse') +
      (en ? 'Current trace' : '测量电流波形') + '</button>' : '') +
    '<div class="ops">' +
    (t === 'G' ? '' : '<button id="rotate">' + icon('rotate') + txt('rot') + '</button>') +
    '<button id="del">' +
    icon('trash') +
    txt('del') +
    '</button></div>'
  if ($('probeCurrent')) $('probeCurrent').onclick = () => openPrecisionScope('current', p.id)
  if (t === 'F') bindGenerator(p)
  else if (EL.isAC(p)) {
    const field = $('numPhase')
    field.onkeydown = (e) => {
      if (e.key === 'Enter') field.blur()
    }
    field.onchange = () => {
      const angle = field.valueAsNumber
      if (!Number.isFinite(angle) || Math.abs(angle) > 360) {
        field.value = p.phase || 0
        return toast(txt('range') + ' · −360° … 360°')
      }
      if (angle === (p.phase || 0)) return
      remember()
      p.phase = angle
      update(true, true)
    }
  }
  if ($('rotate')) $('rotate').onclick = rotate
  $('del').onclick = remove
  if ($('toggle')) $('toggle').onclick = toggle
  if (t === 'P') {
    const tap = $('tap')
    tap.style.setProperty('--at', p.tap + '%')
    tap.oninput = () => {
      if (!gesture) remember()
      gesture = true
      p.tap = Number(tap.value)
      tap.style.setProperty('--at', p.tap + '%')
      $('tapValue').textContent = p.tap + '%'
      update(true, true)
    }
    tap.onchange = tap.onblur = () => (gesture = null)
  }
  for (const k of keys) {
    const box = $('num' + k),
      u = $('unit' + k),
      r = $('range' + k),
      [lo, hi] = limits[k]
    const colorTrack = () =>
      r.style.setProperty('--at', (100 * (+r.value - r.min)) / (r.max - r.min) + '%')
    colorTrack()
    function commit(v, sliding = false, keepUnit = false) {
      const num = Number(v.toPrecision(12))
      if (!Number.isFinite(num) || num < lo || num > hi) {
        toast(txt('below') + ' ' + fmt(lo, unit[k]) + ' – ' + fmt(hi, unit[k]))
        u.value = scaleFor(unitVal(p, k))
        box.value = round(unitVal(p, k) / 10 ** Number(u.value), 10)
        return
      }
      if (num === unitVal(p, k)) return
      if (!sliding || !gesture) remember()
      if (sliding) gesture = true
      p[k === 'f' ? 'f' : 'value'] = num
      if (!keepUnit) u.value = scaleFor(num)
      box.value = round(num / 10 ** Number(u.value), 10)
      r.value = Math.log10(num)
      colorTrack()
      document
        .querySelectorAll('[data-value]')
        .forEach((b) => b.classList.toggle('chosen', Math.abs(+b.dataset.value - num) < num * 1e-8))
      update(true, true)
    }
    box.onchange = u.onchange = () => commit(Number(box.value) * 10 ** Number(u.value), false, true)
    box.onkeydown = (e) => {
      if (e.key === 'Enter') box.blur()
    }
    r.oninput = () => commit(Math.min(hi, Math.max(lo, +round(10 ** Number(r.value), 3))), true)
    r.onchange = r.onblur = () => (gesture = null)
    if (keys.length === 1)
      document
        .querySelectorAll('[data-value]')
        .forEach((b) => (b.onclick = () => commit(+b.dataset.value)))
  }
  readout()
}
function readout() {
  const area = $('readout'),
    p = active()
  if (!area || !p) return
  area.innerHTML = ['voltage', 'current']
    .map((k, i) => {
      const z = EL.reading(result, i ? 'currents' : 'differences', p.id)
      return (
        '<div><span class="small">' +
        txt(k) +
        (result?.f || result?.transient ? ' RMS' : '') +
        '</span><b>' +
        (!dirty && z != null ? fmt(z, i ? 'A' : 'V') : '—') +
        '</b></div>'
      )
    })
    .join('')
}
function meter() {
  let [a, b] = result?.signals || [],
    f = result?.f,
    mixed = result?.tones,
    good = !mixed && a && b && mag(a) > 1e-12 && !dirty
  const row = (k, v, cl = '') =>
    '<div class="row ' + cl + '"><span>' + k + '</span><strong>' + (dirty ? '—' : v) + '</strong></div>'
  if (result?.transient && !dirty) {
    const ch = [0, 1].map((i) => EL.measure(result, 'signals', i))
    const led = d.parts.find((p) => p.type === 'E')
    $('meter').innerHTML =
      ch
        .map((m, i) =>
          row(
            '<span class="pill ' + (i ? 'amber' : '') + '">CH' + (i + 1) + ' RMS</span>',
            fmt(m?.rms, 'V', 4),
          ),
        )
        .join('') +
      row(en ? 'Time window' : '时间窗', fmt(result.transient.span, 's', 5), 'sep') +
      row('CH2 ' + (en ? 'mean' : '平均值'), fmt(ch[1]?.dc, 'V', 5)) +
      (led
        ? row(
            led.id + (en ? ' mean current' : ' 平均电流'),
            fmt(EL.measure(result, 'currents', led.id).dc, 'A', 5),
          )
        : row(
            'CH2 ' + (en ? 'peak-to-peak' : '峰峰值'),
            ch[1] ? fmt(Math.max(...result.signals[1]) - Math.min(...result.signals[1]), 'V', 5) : '—',
          ))
    return
  }
  let display = (z) => (!z ? '—' : fmt(f ? mag(z) : z[0], 'V', 4))
  let delta = good && f && mag(b) > 1e-12 ? ((phase(b) - phase(a) + 540) % 360) - 180 : null
  let gain = good
    ? mag(b) < 1e-12
      ? '−∞ dB'
      : (20 * Math.log10(mag(b) / mag(a))).toFixed(2) + ' dB'
    : '—'
  if (result?.periodic && !dirty) {
    const g = result.periodic.g
    const ch = [0, 1].map((i) => EL.measure(result, 'signals', i))
    $('meter').innerHTML =
      ch
        .map((m, i) =>
          row(
            '<span class="pill ' + (i ? 'amber' : '') + '">CH' + (i + 1) + ' RMS</span>',
            fmt(m?.rms, 'V', 4),
          ),
        )
        .join('') +
      row(g.id + ' · ' + waveName(g.shape), fmt(g.f, 'Hz', 5), 'sep') +
      ch.map((m, i) => row('CH' + (i + 1) + (en ? ' mean' : ' 平均值'), fmt(m?.dc, 'V', 5))).join('')
    return
  }
  $('meter').innerHTML =
    [a, b]
      .map((v, i) =>
        row(
          '<span class="pill ' +
            (i ? 'amber' : '') +
            '">CH' +
            (i + 1) +
            ' ' +
            (mixed ? 'RMS' : txt(f === 0 ? 'voltage' : 'amp')) +
            '</span>',
          mixed && v ? fmt(EL.reading(result, 'signals', i), 'V', 4) : display(v),
        ),
      )
      .join('') +
    row(
      txt('frequency'),
      mixed
        ? mixed.length <= 2
          ? mixed.map((t) => (t.f ? fmt(t.f, 'Hz') : 'DC')).join(' + ')
          : mixed.length + (en ? ' bands' : ' 个分量')
        : result
          ? f
            ? fmt(f, 'Hz')
            : 'DC'
          : '—',
      'sep',
    ) +
    row(txt('gain'), gain) +
    row(txt('phase'), delta == null ? '—' : delta.toFixed(2) + '°')
}
const scopeLeft = 52,
  scopeRight = 22
const wave = $('wave'),
  ctx = wave.getContext('2d')
function scopeDuration(r) {
  const fastest = r?.periodic?.fastest || r?.tones?.at(-1).f || r?.f
  return r?.transient?.span || Number($('time').value) * 10 ||
    (r?.f ? Math.min(3 / r.f, 12 / fastest) : 0.01)
}
function plot() {
  const w = wave.clientWidth,
    h = wave.clientHeight,
    ratio = window.devicePixelRatio || 1
  if (!w || !h) return
  if (wave.width !== Math.round(w * ratio) || wave.height !== Math.round(h * ratio)) {
    wave.width = Math.round(w * ratio)
    wave.height = Math.round(h * ratio)
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  ctx.clearRect(0, 0, w, h)
  const x0 = scopeLeft,
    y0 = 12,
    W = w - x0 - scopeRight,
    H = h - y0 - 32,
    mid = y0 + H / 2
  const signals = result?.signals || []
  const tones = result?.tones || (result ? [result] : [])
  const fastest = result?.periodic?.fastest || tones.at(-1)?.f || 0
  const max = result?.transient
      ? result.transient.peak
      : result?.periodic
        ? periodicPeak(result)
        : Math.max(
            1e-12,
            ...signals.map((z, i) => (!z ? 0 : tones.reduce((sum, t) => sum + mag(t.signals[i]), 0))),
          ),
    limit = max === 1e-12 ? 1 : +round(max * 1.2, 3)
  const duration = scopeDuration(result)
  $('divisions').textContent = result && signals.some(Boolean) ? fmt(duration / 10, 's') + '/div' : ''
  const timeScale = scaleFor(duration / 2),
    timeUnit = prefix.find((p) => p[0] === timeScale)[1] + 's'
  function stroke(x, y, u, v, c, th = 1) {
    ctx.strokeStyle = c
    ctx.lineWidth = th
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.stroke()
  }
  ctx.font = '12px Consolas,monospace'
  ctx.fillStyle = '#93a6bc'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= 20; i++) {
    const x = x0 + (i * W) / 20
    stroke(x, y0, x, y0 + H, i % 2 ? '#182430' : '#263442')
    ctx.textAlign = 'center'
    if (i % (W < 680 ? 4 : 2) === 0)
      ctx.fillText(
        round((i * duration) / 20 / 10 ** timeScale, 3) + (i === 20 ? ' ' + timeUnit : ''),
        x - (i === 20 ? 7 : 0),
        y0 + H + 17,
      )
  }
  for (let j = -4; j <= 4; j++) {
    let y = mid - (j * H) / 8
    stroke(x0, y, w - scopeRight, y, j === 0 ? '#506276' : j % 2 ? '#182430' : '#263442')
    ctx.textAlign = 'right'
    if (j % 2 === 0) ctx.fillText(fmt((limit * j) / 4, 'V'), x0 - 8, y, 43)
  }
  const sample = (i, t) => EL.sample(result, i, t)
  const tooMany = fastest * duration > W / (result?.periodic ? 18 : 5)
  const unavailable = dirty || !result || !signals.some(Boolean) || tooMany
  if (unavailable) held = null
  $('tooltip').setAttribute('aria-live', held == null ? 'off' : 'polite')
  $('cursor').disabled = unavailable
  $('cursor').setAttribute('aria-pressed', held != null)
  $('cursor').title = $('cursor').ariaLabel = txt(held == null ? 'hold' : 'release')
  $('tooltip').style.display = 'none'
  if (unavailable) {
    ctx.textAlign = 'center'
    ctx.fillStyle = '#c9dcf2'
    ctx.fillText(
      dirty
        ? txt('waiting')
        : !result
          ? txt(err || 'noresult')
          : tooMany
            ? en
              ? 'Reduce time per division'
              : '时基过大，请减小每格时间'
            : txt('choose'),
      w / 2,
      mid - 12,
      W,
    )
    return
  }
  signals.forEach((z, i) => {
    if (!z) return
    ctx.beginPath()
    const count = Math.ceil(Math.max(W, 30 * fastest * duration))
    const points = result.transient
      ? result.transient.rows.map((row) => [row[0] / duration, row[i + 1]])
      : result.periodic
        ? periodicTrace(result, i, duration, count)
        : null
    for (let j = 0; j < (points?.length || count + 1); j++) {
      const at = points ? points[j][0] : j / count
      const y = mid - ((points ? points[j][1] : sample(i, duration * at)) * H) / (2 * limit)
      ctx.lineTo(x0 + at * W, y)
    }
    ctx.strokeStyle = trace[i]
    ctx.lineWidth = 2.1
    ctx.stroke()
  })
  const marker = held == null ? hover : x0 + held * W
  if (marker != null && marker >= x0 && marker <= w - scopeRight) {
    const t = (duration * (marker - x0)) / W
    ctx.setLineDash([4, 3])
    stroke(marker, y0, marker, y0 + H, '#d7e7ffbb')
    ctx.setLineDash([])
    const tip = $('tooltip')
    tip.style.display = 'block'
    // Keep the readout on the opposite side of the trace near a peak.
    const above = signals.reduce((sum, z, i) => sum + (z ? sample(i, t) : 0), 0) > 0
    tip.style.top = above ? 'auto' : y0 + 'px'
    tip.style.bottom = above ? '32px' : 'auto'
    tip.style.left = marker < w / 2 ? marker + 10 + 'px' : 'auto'
    tip.style.right = marker < w / 2 ? 'auto' : w - marker + 10 + 'px'
    tip.innerHTML =
      fmt(t, 's', 4) +
      signals
        .map((z, i) => {
          if (!z) return ''
          const v = sample(i, t)
          ctx.fillStyle = trace[i]
          ctx.beginPath()
          ctx.arc(marker, mid - (v * H) / (2 * limit), 4, 0, Math.PI * 2)
          ctx.fill()
          return (
            '<br><span style="color:' + trace[i] + '">CH' + (i + 1) + ' ' + fmt(v, 'V', 4) + '</span>'
          )
        })
        .join('')
  }
}
wave.onpointermove = (e) => {
  if (held != null) return
  hover = e.clientX - wave.getBoundingClientRect().left
  plot()
}
wave.onpointerleave = () => {
  if (held != null) return
  hover = null
  plot()
}
// Keep the same horizontal division when the instrument resizes.
function holdAt(value) {
  held = value == null ? null : Math.min(1, Math.max(0, value))
  if (held != null && scopeSettings?.board === d) {
    const cfg = scopeSettings.cfg
    cfg.cursors[0] = held
    cfg.zoom = 1
    cfg.edge = 'off'
  }
  hover = null
  plot()
}
$('cursor').onclick = () => {
  holdAt(held == null ? 0.5 : null)
  if (held != null) wave.focus({ preventScroll: true })
}
wave.onclick = (e) => {
  if ($('cursor').disabled) return
  wave.focus({ preventScroll: true })
  holdAt(
    (e.clientX - wave.getBoundingClientRect().left - scopeLeft) /
      (wave.clientWidth - scopeLeft - scopeRight),
  )
}
wave.onkeydown = (e) => {
  if ($('cursor').disabled) return
  if (e.key === 'Escape' && held != null) {
    e.stopPropagation()
    holdAt(null)
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    $('cursor').click()
  }
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
    e.preventDefault()
    const step = (e.shiftKey ? 0.05 : 0.005) * (e.key === 'ArrowLeft' ? -1 : 1)
    holdAt(e.key === 'Home' ? 0 : e.key === 'End' ? 1 : (held ?? 0.5) + step)
  }
}
$('time').onchange = () => (EL.needsTransient(d) ? update(true, true) : plot())
function expandScope(expand) {
  document.querySelector('.scope').classList.toggle('big', expand)
  $('enlarge').setAttribute('aria-pressed', expand)
}
$('enlarge').onclick = () => expandScope(!document.querySelector('.scope').classList.contains('big'))
$('run').onclick = () => {
  running = !running
  update(false, false)
}
function solveBoard() {
  return EL.needsTransient(d)
    ? Studies.simulate(d, Number($('time').value) * 10 || undefined)
    : EL.solve(d)
}
function update(keepFields = false, changed = true) {
  if (running) {
    dirty = false
    err = ''
    try {
      result = solveBoard()
    } catch (ex) {
      result = null
      err = words[ex.message] ? ex.message : 'file'
    }
  } else if (changed) {
    dirty = true
    result = null
    err = ''
  }
  d.probes.forEach((pin, i) => {
    const ch = $('ch' + (i + 1))
    const node = document.createElement('span')
    node.textContent = pin || '—'
    ch.replaceChildren('CH' + (i + 1), node)
    ch.title = ch.ariaLabel = 'CH' + (i + 1) + ' · ' + (pin || txt('none')) + ' · ' + txt('channels')
  })
  const live = $('live')
  const standby = running && !d.parts.length
  live.className = 'live' + (!running || standby ? ' off' : err ? ' error' : '')
  live.textContent = txt(
    standby ? 'standby' : !running ? 'off' : err ? 'bad' : result?.transient ? 'timeLive' : 'on',
  )
  $('run').innerHTML = icon(running ? 'pause' : 'play') + txt(running ? 'pause' : 'run')
  $('run').classList.toggle('paused', !running)
  $('run').title =
    txt(running ? 'pause' : 'run') + ' · ' + txt(EL.needsTransient(d) ? 'timeLive' : 'ideal')
  $('run').setAttribute('aria-label', $('run').title)
  $('status').textContent = dirty ? txt('waiting') : !standby && err ? txt(err) : ''
  const key = circuitKind()
  $('title').textContent = txt(key)
  $('counts').textContent = en
    ? `${d.parts.length} parts  ·  ${d.wires.length} wires`
    : `${d.parts.length} 个元件  ·  ${d.wires.length} 条导线`
  const target = landmark(key)
  const targetLabel = key === 'rlc' ? (en ? 'Resonance' : '谐振频率') : en ? 'Cutoff' : '截止频率'
  const available = target && target >= limits.f[0] && target <= limits.f[1]
  $('guide').innerHTML =
    '<h3>' +
    icon('idea') +
    txt('guide') +
    '</h3>' +
    txt(key + 'Tip') +
    (target
      ? '<button id="targetFreq" ' +
        (available ? '' : 'disabled') +
        ' title="' +
        (en ? 'Set source frequency' : '点击将电源调至此频率') +
        '">' +
        targetLabel +
        ' ' +
        fmt(target, 'Hz', 4) +
        '<span>↗</span></button>'
      : '')
  if (available) $('targetFreq').onclick = () => setSourceFrequency(target)
  $('undo').disabled = !undo.length
  $('redo').disabled = !redo.length
  draw()
  if (!keepFields) properties()
  else readout()
  meter()
  plot()
  persist()
}
function setSourceFrequency(f) {
  remember()
  const ac = d.parts.filter(EL.isAC)
  for (const v of ac) v.f = f
  selectItems([ac[0].id])
  line = -1
  cancel()
  running = true
  update()
}
function stepLabel() {
  const sources = d.parts.filter(source),
    v = sources[0]
  return (
    (sources.length > 1 ? txt('syncStep') : '0 → ' + fmt(v.value, unit[v.type])) +
    ' · ' +
    txt('stepNote') +
    (sources.some((p) => p.type === 'F') ? ' ' + txt('waveStep') : '')
  )
}
function circuitKind() {
  const model = EL.example(d.key)
  const isOriginal =
    d.parts.length === model.parts.length &&
    model.parts.every((p) => part(p.id)?.type === p.type) &&
    JSON.stringify(d.wires) === JSON.stringify(model.wires)
  return isOriginal ? d.key : 'blank'
}
function landmark(key) {
  const presetCircuit = ['lp', 'hp', 'rlc', 'pwm'].includes(key)
  return presetCircuit
    ? 1 /
        (2 *
          Math.PI *
          (key === 'rlc'
            ? Math.sqrt(part('L1').value * part('C1').value)
            : part('R1').value * part('C1').value))
    : null
}

// The workbench keeps view settings separate from circuit files and shared snapshots.
const themeKey = 'electrolab.workbench'
let paper = true
try {
  const preference = localStorage.getItem(themeKey)
  paper = preference ? preference === 'paper' : !localStorage.getItem(storage)
  if (!preference) localStorage.setItem(themeKey, paper ? 'paper' : 'night')
} catch {}
function renderTheme() {
  document.body.classList.toggle('paper', paper)
  $('theme').innerHTML = icon(paper ? 'moon' : 'sun')
  $('theme').ariaLabel = $('theme').title = txt(paper ? 'dark' : 'light')
}
$('theme').onclick = () => {
  paper = !paper
  renderTheme()
  try {
    localStorage.setItem(themeKey, paper ? 'paper' : 'night')
  } catch {}
}
const phone = matchMedia('(max-width:690px)')
function disclosure(button, list) {
  const show = (open) => {
    button.setAttribute('aria-expanded', open)
    list.classList.toggle('open', open)
  }
  button.onclick = () => show(!list.classList.contains('open'))
  document.addEventListener('click', (e) => {
    if (!button.contains(e.target)) show(false)
  })
  document.addEventListener('focusin', (e) => {
    if (!list.contains(e.target) && e.target !== button) show(false)
  })
  document.addEventListener(
    'keydown',
    (e) => {
      if (list.classList.contains('open') && e.key === 'Escape') {
        e.stopPropagation()
        show(false)
        button.focus()
      }
    },
    true,
  )
  phone.addEventListener('change', () => show(false))
}
disclosure($('fileMenu'), $('fileList'))
disclosure($('viewMenu'), $('viewList'))
const collapsed = new Set()
const compactLayout = matchMedia('(max-width:930px)')
compactLayout.addEventListener('change', renderLibrary)
function renderLibrary() {
  const compact = compactLayout.matches
  const q = compact ? '' : $('filter').value.trim().toLowerCase()
  const library = [
    ['sources', 'AC', 'DC', 'I', 'J', 'F'],
    ['components', 'R', 'C', 'L', 'S'],
    ['devices', ...EL.devices],
    ['tools', 'P', 'A', 'U', 'G'],
    ['links', 'W'],
  ]
  let count = 0
  $('tiles').innerHTML = library
    .map(([group, ...types]) => {
      const matches = types.filter((t) =>
        (
          t +
          ' ' +
          words[t] +
          (t === 'O' ? ' 运放 opamp op-amp operational amplifier' : '') +
          (t === 'T' || t === 'Q' ? ' bjt 晶体管' : '') +
          (t === 'F'
            ? ' pwm sine square triangle pulse waveform signal 信号源 正弦 方波 三角波 脉冲'
            : '')
        )
          .toLowerCase()
          .includes(q),
      )
      if (!matches.length) return ''
      count += matches.length
      const folded = !compact && !q && collapsed.has(group)
      const heading =
        group === 'links'
          ? ''
          : `<button class="group" data-group="${group}" aria-expanded="${!folded}" ${q ? 'disabled' : ''}>${icon('chevron')}${txt(group)}</button>`
      return (
        heading +
        (folded
          ? ''
          : matches
              .map(
                (t) =>
                  `<button draggable="${t !== 'W'}" class="tile${mode === t ? ' active' : ''}" data-type="${t}" aria-pressed="${mode === t}">${tileSvg(t)}${txt(t)}<span class="partCode" aria-hidden="true">${t}</span></button>`,
              )
              .join(''))
      )
    })
    .join('')
  $('total').textContent = count
  $('noMatches').hidden = count > 0
}
$('filter').oninput = renderLibrary
$('filter').onkeydown = (e) => {
  if (e.key === 'Escape') {
    e.preventDefault()
    $('filter').value = ''
    renderLibrary()
    $('filter').blur()
  } else if (e.key === 'Enter') {
    const item = $('tiles').querySelector('[data-type]')
    if (item) {
      item.click()
      $('filter').blur()
    }
  }
}
$('selector').onchange = (e) => {
  const p = part(e.target.value)
  if (!p) return
  cancel()
  selectItems([p.id])
  line = -1
  view.x = p.x * 24
  view.y = p.y * 24
  view.z = Math.max(view.z, 1)
  draw()
  properties()
  persist()
  $('selector').blur()
}
const workspace = document.querySelector('main')
function toggleView(id, enabled) {
  if (id === 'focusBoard' && enabled) expandScope(false)
  $(id).setAttribute('aria-pressed', enabled)
  workspace.classList.toggle(id, enabled)
}
for (const id of ['gridToggle', 'leftPane', 'rightPane', 'focusBoard']) {
  toggleView(id, id !== 'focusBoard')
  $(id).onclick = () => toggleView(id, !workspace.classList.contains(id))
}
const divider = $('split')
function sizeScope(percent) {
  const value = Math.min(55, Math.max(22, Math.round(percent)))
  divider.setAttribute('aria-valuenow', value)
  workspace.style.setProperty('--scope-height', value + '%')
}
divider.setAttribute('aria-valuemin', 22)
divider.setAttribute('aria-valuemax', 55)
sizeScope(38)
divider.onpointerdown = (e) => {
  if (e.button === 0) divider.setPointerCapture(e.pointerId)
}
divider.onpointermove = (e) => {
  if (!divider.hasPointerCapture(e.pointerId)) return
  const box = workspace.getBoundingClientRect()
  sizeScope((100 * (box.bottom - e.clientY)) / box.height)
}
divider.ondblclick = () => sizeScope(38)
divider.onkeydown = (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault()
    sizeScope(+divider.getAttribute('aria-valuenow') + (e.key === 'ArrowUp' ? 3 : -3))
  }
}
function setCoordinates(x, y) {
  $('coords').textContent = 'X: ' + x + '    Y: ' + y
}
board.addEventListener('pointermove', (e) => setCoordinates(...pos(e).map((v) => Math.round(v / 24))))
board.addEventListener('pointerleave', () => setCoordinates('—', '—'))
setCoordinates('—', '—')

$('bench').onclick = openBench
labels()
autoFit()
update()
new ResizeObserver(() => {
  draw()
  plot()
}).observe($('surface'))
new ResizeObserver(plot).observe($('plot'))
