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
    await p.goto(pathToFileURL(path.resolve(__dirname, '../ElectroLab.html')).href)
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
    await p.setInputFiles('#file', {
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"parts":[]}'),
    })
    await p.waitForFunction(() => document.querySelector('#toast').textContent.length > 0)
    await check('3 V')
    assert.deepEqual(errors, [])
    console.log(
      'PASS: examples, editing, probes, pause, language, file I/O, reload, custom wiring, drag and drop, invalid input',
    )
  } catch (e) {
    console.error(errors)
    console.error(e)
    process.exitCode = 1
  } finally {
    await browser.close()
  }
})()
