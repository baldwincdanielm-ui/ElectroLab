const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url'),
  path = require('node:path')
const { chromium } = require('playwright-core')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } }),
    errors = []
  p.setDefaultTimeout(3000)
  p.on('pageerror', (e) => errors.push(e.message))
  const click = (s) => p.locator(s).click(),
    read = (s) => p.locator(s).innerText()
  const check = async (s) => assert((await read('#meter')).includes(s), await read('#meter'))
  const input = async (s, v) => {
    await p.fill(s, v)
    await p.press(s, 'Enter')
  }
  const pin = async (s) => click('[data-pin="' + s + '"]')
  const choose = async (s) => {
    await click('#cases')
    await click('[data-key="' + s + '"]')
  }
  const point = async (x, y) =>
    p.evaluate(
      ([x, y]) => {
        let { cx, cy } = dimensions(),
          box = board.getBoundingClientRect()
        return [box.x + cx + 24 * factor * x, box.y + cy + 24 * factor * y]
      },
      [x, y],
    )
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../ElectroLab.html')).href
    await p.goto(url)
    await check('4.234')
    // Workbench controls change the view without affecting the circuit or its undo history.
    await p.keyboard.press('/')
    assert(await p.locator('#filter').evaluate(e => e === document.activeElement))
    await p.fill('#filter', 'capacitor')
    assert.equal(await p.locator('.tile').count(), 1)
    await p.keyboard.press('Enter')
    assert(await p.isVisible('[data-type=C].active'))
    await p.keyboard.press('Escape')
    await p.fill('#filter', '电阻')
    await p.keyboard.press('Escape')
    await click('[data-group=sources]')
    assert(await p.isHidden('[data-type=AC]'))
    await p.setViewportSize({width:390,height:844})
    await p.waitForSelector('[data-type=AC]')
    await p.setViewportSize({width:1366,height:768})
    await p.waitForSelector('[data-type=AC]', {state:'hidden'})
    await click('[data-group=sources]')
    await p.selectOption('#selector','R1')
    assert(await p.isVisible('#numR'))
    await p.selectOption('#selector','C1')
    await click('#fit')
    const cap = await point(8, 0)
    await p.mouse.move(...cap)
    await p.mouse.wheel(0,-120)
    await p.waitForFunction(() => document.querySelector('#pct').innerText === '110%')
    const zoomed = await point(8, 0)
    assert(Math.hypot(cap[0]-zoomed[0],cap[1]-zoomed[1]) < 2)
    await click('#fit')
    await p.keyboard.press('g')
    assert.equal(await p.locator('#surface').evaluate(e => getComputedStyle(e).backgroundImage),'none')
    await p.keyboard.press('g')
    await click('#leftPane')
    await click('#rightPane')
    assert(await p.isHidden('.library') && await p.isHidden('.property'))
    await p.keyboard.press('f')
    assert(await p.isHidden('.scope'))
    await p.keyboard.press('Escape')
    assert(await p.isVisible('.scope') && await p.isHidden('.property'))
    await click('#leftPane')
    await click('#rightPane')
    const sep = await p.locator('#split').boundingBox()
    await p.mouse.move(sep.x + 100, sep.y + 4)
    await p.mouse.down()
    await p.mouse.move(sep.x + 100, sep.y - 45, {steps:4})
    await p.mouse.up()
    assert((await p.locator('#split').boundingBox()).y < sep.y - 30)
    await p.locator('#split').dblclick()
    assert.equal(await p.getAttribute('#split','aria-valuenow'),'38')
    await check('4.234')
    assert(await p.isDisabled('#undo'))
    await click('#analyze')
    const studyReadout = async (value) => assert((await read('#readings')).includes(value), await read('#readings'))
    await studyReadout('-3.01 dB')
    await studyReadout('-45.00°')
    const plot = await p.locator('#trace').boundingBox()
    // Midpoint between the left and right grid lines, excluding axis labels.
    await p.mouse.click(plot.x + (plot.width + 62 - 24) / 2, plot.y + 50)
    await studyReadout('3.1623 kHz')
    await click('#landmark')
    await click('#applyHz')
    await check('-3.01 dB')
    await click('#undo')
    await check('4.234')
    await click('#analyze')
    await input('#fromHz','0')
    assert(await p.locator('#exportCsv').isDisabled())
    assert((await read('#studyError')).includes('0.1 Hz'))
    await input('#fromHz','10')
    const downloadCsv = async () => {
      const [file] = await Promise.all([p.waitForEvent('download'),click('#exportCsv')])
      return require('node:fs').readFileSync(await file.path(),'utf8').trim().split(/\r?\n/)
    }
    const sweep = await downloadCsv()
    assert(sweep[0].startsWith('frequency_Hz,gain_dB,phase_deg'))
    assert(sweep.some(line => Math.abs(Number(line.split(',')[1])+3.0103)<0.00001))
    await click('#step')
    await studyReadout('3.1606 V')
    const step = await downloadCsv()
    assert.equal(step.length,502)
    assert.equal(step[1],'0,5,0')
    assert(Math.abs(Number(step[101].split(',')[2])-3.1606)<0.00001)
    await p.press('#scrub','End')
    await studyReadout('4.9663 V')
    await click('#close')
    await check('4.234')
    await click('#targetFreq')
    await check('-3.01 dB')
    await check('-45.00°')
    await click('#undo')
    await click('[data-value="0.000001"]')
    await check('785.9 mV')
    await click('#undo')
    await check('4.234')
    await click('#redo')
    await click('#reset')
    await click('#run')
    await input('#numC', '200')
    await check('—')
    await click('#run')
    await check('3.113')
    await click('#ch2')
    await pin('G1:0')
    await check('0 V')
    await click('#undo')
    await check('3.113')
    await click('#lang')
    assert.equal(await read('#title'), 'RC low-pass')
    await click('#lang')
    await click('#enlarge')
    await p.keyboard.press('Escape')
    await p.locator('#wave').hover()
    assert(await p.locator('#tooltip').isVisible())
    const [download] = await Promise.all([p.waitForEvent('download'), click('#save')])
    await choose('dc')
    await check('6 V')
    await p.setInputFiles('#file', await download.path())
    await p.waitForFunction(() => document.getElementById('title').innerText.includes('RC'))
    await check('3.113')
    await p.reload()
    await check('3.113')
    await choose('rlc')
    await check('5.731')
    await choose('hp')
    await check('2.66')
    await choose('switch')
    await check('6 V')
    await p.mouse.dblclick(...(await point(4, 4)))
    await check('9 V')
    await click('#toggle')
    await check('6 V')
    await click('#fresh')
    for (const [type, x, y] of [
      ['DC', -8, 0],
      ['R', 0, -4],
      ['R', 8, 0],
      ['G', 0, 4],
    ]) {
      await click('[data-type="' + type + '"]')
      await p.mouse.click(...(await point(x, y)))
      if (x === 8) await click('#rotate')
    }
    for (const [a, b] of [
      ['V1:0', 'R1:0'],
      ['R1:1', 'R2:0'],
      ['V1:1', 'G1:0'],
      ['R2:1', 'G1:0'],
    ]) {
      await pin(a)
      await pin(b)
    }
    await check('4.5 V')
    await p.mouse.click(...(await point(0, -4)))
    await input('#numR', '2')
    await check('3 V')
    await p.mouse.move(...(await point(0, -4)))
    await p.mouse.down()
    await p.mouse.move(...(await point(-2, -4)), { steps: 5 })
    await p.mouse.up()
    assert.equal(await p.evaluate(() => part('R1').x), -2)
    await click('#del')
    await click('#undo')
    await check('3 V')
    await click('#bigger')
    await click('#fit')
    await p.locator('[data-type=L]').dragTo(p.locator('#board'), { targetPosition: { x: 120, y: 190 } })
    assert.equal(await p.locator('[data-id=L1]').count(), 1)
    await click('#undo')
    await check('3 V')
    await click('#share')
    const snapshot = new URL(await p.inputValue('#shareUrl'))
    assert.equal(snapshot.origin, 'https://baldwincdanielm-ui.github.io')
    assert.equal(snapshot.pathname, '/ElectroLab/')
    assert.match(snapshot.hash, /^#v1=[A-Za-z0-9_-]+$/)
    assert.equal(await p.getAttribute('.feedback', 'href'), 'https://github.com/baldwincdanielm-ui/ElectroLab/issues/new/choose')
    await click('#close')
    await choose('lp')
    await p.goto(url + snapshot.hash)
    await p.waitForFunction(() => document.querySelector('#meter').innerText.includes('3 V'))
    await check('3 V')
    await p.reload()
    await check('3 V')
    await p.goto(url + '#lab=dc')
    await p.waitForFunction(() => document.querySelector('#meter').innerText.includes('6 V'))
    await click('#analyze')
    assert(await p.locator('#sweep').isDisabled())
    await studyReadout('6 V')
    await click('#close')
    await p.goto(url + '#v1=invalid')
    await p.waitForFunction(() => document.querySelector('#toast').innerText.includes('无效'))
    await check('6 V')
    await p.goto(url)
    await p.reload()
    await check('4.234')
    await p.goto(url + '#lab=lp&view=step')
    await studyReadout('3.1606 V')
    await p.goto(url + '#lab=hp&view=sweep')
    await p.waitForFunction(() => document.querySelector('#readings')?.innerText.includes('45.00°') && document.querySelector('#title').innerText.includes('高通'))
    assert(!(await read('#readings')).includes('-45.00°'))
    await click('#close')
    await p.goto(url)
    await p.reload()
    await p.setInputFiles('#file', {
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"parts":[]}'),
    })
    await p.waitForFunction(() => document.querySelector('#toast').textContent.length > 0)
    await check('4.234')
    for (const width of [320, 390, 768, 960, 1024, 1280, 1440]) {
      await p.setViewportSize({ width, height: 800 })
      for (let i=0; i<2; i++) {
        await click('#lang')
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow at ' + width)
        await click('#analyze')
        for (const mode of ['#sweep','#step']) {
          await click(mode)
          assert(await p.evaluate(() => {
            const dialog = document.querySelector('dialog')
            return dialog.scrollWidth <= dialog.clientWidth && !!document.querySelector('#cross circle')
          }), 'analysis layout at ' + width)
        }
        await click('#close')
      }
    }
    assert(await p.isHidden('#desktop'))
    const hosted = 'https://example.test/ElectroLab/'
    await p.route(hosted, route => route.fulfill({
      path: path.resolve(__dirname, '../docs/index.html'), contentType: 'text/html; charset=utf-8',
    }))
    await p.goto(hosted)
    const version = require('../package.json').version
    for (const width of [320, 390, 450, 451, 691, 931, 1024, 1191, 1251, 1366, 1391, 1536]) {
      await p.setViewportSize({ width, height: 800 })
      for (let i = 0; i < 2; i++) {
        await click('#lang')
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'downloads header ' + width)
        await click('#desktop')
        const links = await p.locator('.downloadChoices a').evaluateAll(a => a.map(x => x.href))
        const base = 'https://github.com/baldwincdanielm-ui/ElectroLab/releases/download/v' + version + '/ElectroLab-' + version
        assert.deepEqual(links, [base + '-Setup-x64.exe', base + '-Portable-x64.zip'])
        await click('#close')
      }
    }
    assert.deepEqual(errors, [])
    console.log(
      'PASS: Bode, step response, CSV, examples, editing, probes, pause, language, file I/O, custom wiring, drag and drop, snapshot links, storage isolation, invalid input and responsive layout',
    )
  } catch (e) {
    console.error(errors)
    console.error(e)
    process.exitCode = 1
  } finally {
    await browser.close()
  }
})()
