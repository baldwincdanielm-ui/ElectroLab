const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { readFileSync } = require('node:fs')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 850 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(5500)
    p.setDefaultNavigationTimeout(15000)
    const url = pathToFileURL(path.resolve(__dirname, '../ElectroLab.html')).href
    const click = (s) => p.click(s),
      read = (s) => p.innerText(s)
    const set = async (s, v) => {
      await p.fill(s, v)
      await p.press(s, 'Enter')
    }
    const download = async (s) => {
      const [dl] = await Promise.all([p.waitForEvent('download'), click(s)])
      return readFileSync(await dl.path(), 'utf8')
    }
    const choose = async (k) => {
      await click('#cases')
      await click('[data-key=' + k + ']')
    }
    await p.goto(url)
    await choose('dimmer')
    assert.equal(await read('#live'), '瞬态仿真')
    assert.match(await read('#meter'), /3.5284 mA/)
    assert(await p.isVisible('circle.emission'))
    assert.equal(await p.locator('[data-pin="M1:2"] title').textContent(), 'M1:2 · G')
    await click('#bench')
    assert(await p.isDisabled('#spectrumTab'))
    assert(await p.isDisabled('[data-range="2"]'))
    await click('[data-range="1"]')
    await p.selectOption('#branch', 'E1')
    assert.match(await read('#dmmScreen'), /3.5284 mA/)
    await click('#close')
    await click('#analyze')
    assert(await p.isDisabled('#sweep'))
    assert(await p.isDisabled('#step'))
    assert.match(await read('#deviceReadings'), /8.821 mA/)
    await p.fill('#scrub', '200')
    assert.match(await read('#deviceReadings'), /截止/)
    const csv = await download('#exportCsv')
    assert(csv.startsWith('time_s,ch1_V,ch2_V,E1_V,E1_A,E1_on,M1_V,M1_A,M1_on'))
    await click('#studyReport')
    await p.waitForSelector('#htmlDownload:enabled')
    const body = await p.frameLocator('#paper').locator('body').innerText()
    assert.match(body, /游标状态/)
    assert.match(body, /截止/)
    await click('#dismissReport')
    await p.fill('#span', '30')
    assert(await p.isDisabled('#exportCsv'))
    await click('#recalc')
    assert.match(await read('#studyError'), /24/)
    await p.fill('#span', '2')
    await click('#recalc')
    assert.equal(await read('#studyError'), '')
    await click('#close')
    await set('#genDuty', '80')
    assert.match(await read('#meter'), /7.0567 mA/)
    await p.selectOption('#selector', 'M1')
    await set('#numM', '6')
    assert(await p.isHidden('circle.emission'))
    await click('#undo')
    assert(await p.isVisible('circle.emission'))
    await click('#rotate')
    await click('#undo')
    const data = await download('#save')
    assert(JSON.parse(data).wires.some((w) => w.includes('M1:2')))
    await choose('diode')
    assert.match(await read('#meter'), /4.5855 V/)
    await p.selectOption('#time', '0.001')
    assert.match(await read('#meter'), /10 ms/)
    await p.selectOption('#time', '0')
    await click('#analyze')
    assert.match(await read('#readings'), /7.7639 V/)
    assert.match(await read('#deviceReadings'), /导通/)
    await p.press('#scrub', 'End')
    assert.match(await read('#deviceReadings'), /截止/)
    await click('#close')
    await p.setInputFiles('#file', {
      name: 'test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(data),
    })
    await p.waitForSelector('[data-id="M1"]')
    assert.match(await read('#meter'), /7.0567 mA/)
    await click('#share')
    const link = new URL(await p.inputValue('#shareUrl'))
    await click('#close')
    await p.goto(url + '#lab=pwm&view=transient')
    await p.waitForSelector('#transient[aria-pressed=true]')
    await p.press('#scrub', 'Home')
    assert.match(await read('#readings'), /0 V/)
    await click('#step')
    assert.match(await read('#studyNote'), /峰峰值/)
    await click('#sweep')
    assert.match(await read('#studyNote'), /基波/)
    await click('#close')
    await p.goto(url + link.hash)
    await p.waitForSelector('[data-id="M1"]')
    assert.match(await read('#meter'), /7.0567 mA/)
    for (const lang of ['zh', 'en']) {
      if (lang === 'en') await click('#lang')
      for (const width of [320, 390, 691, 931, 1366]) {
        await p.setViewportSize({ width, height: 800 })
        await click('#analyze')
        for (const selector of ['html', '#dialog', '#deviceReadings', '.studyTabs'])
          assert(
            await p.locator(selector).evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
            lang + ' ' + width + ' ' + selector,
          )
        await click('#close')
      }
    }
    await click('#fresh')
    for (const [i, k] of ['M', 'E', 'D'].entries()) {
      await p
        .locator('[data-type=' + k + ']')
        .dragTo(p.locator('#board'), { targetPosition: { x: 100 + 150 * i, y: 150 } })
      assert(await p.isVisible('[data-id="' + k + '1"]'))
    }
    assert.deepEqual(errors, [])
    console.log(
      'PASS: transient analysis, semiconductor placement, cursor, report, PWM, meter, CSV, sharing and responsive layout',
    )
  } finally {
    await browser.close()
  }
})()
