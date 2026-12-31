const fs = require('node:fs'),
  path = require('node:path')
const read = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8')
let s = read('index.html')
const license = fs.readFileSync(path.join(__dirname, 'LICENSE'), 'utf8').trim()
s = s.replace('<!--LICENSE-->', () => '<!--\n' + license + '\n-->')
for (let [key, file] of [
  ['STYLE', 'app.css'],
  ['EXTRA', 'extra.css'],
  ['SOLVER', 'solver.js'],
  ['EDITOR', 'editor.js'],
  ['TRANSIENT', 'transient.js'],
  ['ANALYSIS', 'analysis.js'],
  ['THREE', 'three.js'],
  ['RECTSTYLE', 'rectifier.css'],
  ['RECT', 'rectifier.js'],
  ['RECTUI', 'rectifier-ui.js'],
  ['BENCH','bench.js'],
  ['BENCHSTYLE','bench.css'],
  ['MEASURE', 'measure.js'],
  ['SCOPE', 'scope.js'],
  ['SCOPESTYLE', 'scope.css'],
  ['RIBBONSTYLE', 'ribbon.css'],
  ['RIBBON', 'ribbon.js'],
  ['APP', 'app.js'],
  ['REPORT', 'report.js'],
  ['PHASEUI', 'phase-ui.js'],
  ['CHART', 'chart.js'],
])
  s = s.replace('/*' + key + '*/', () => read(file))
s = s.replaceAll('APP_PACKAGE_VERSION', require('./package.json').version)
fs.writeFileSync(path.join(__dirname, 'ElectroLab.html'), s)
fs.mkdirSync(path.join(__dirname, 'docs'), { recursive: true })
fs.writeFileSync(path.join(__dirname, 'docs', 'index.html'), s)
