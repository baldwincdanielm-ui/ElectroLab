const assert = require('node:assert/strict')
const { chromium } = require('playwright-core')
const { readFileSync } = require('node:fs')
const { pathToFileURL } = require('node:url')
const path = require('node:path')
;(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(5000)
    const url = pathToFileURL(path.resolve(__dirname, '../ElectroLab.html')).href
    const click = require('./workbench.cjs')(p)
    const read = (s) =>
      s.startsWith('[data-id') ? p.locator(s).textContent() : p.locator(s).innerText()
    const download = async (s) => {
      const [dl] = await Promise.all([p.waitForEvent('download'), click(s)])
      return readFileSync(await dl.path(), 'utf8')
    }
    const choose = async (k) => {
      await click('#cases')
      await click('[data-key=' + k + ']')
    }
    const testReport = async (selector, content) => {
      await click(selector)
      await p.waitForSelector('#htmlDownload:enabled')
      const frame = p.frameLocator('#paper')
      assert.match(await frame.locator('body').innerText(), content)
      await frame.locator('.notes').fill('Lab <notes> & results')
      const html = await download('#htmlDownload')
      assert(html.includes('Lab &lt;notes&gt; &amp; results'))
      assert(!html.includes('<script'))
      assert(html.includes('<svg'))
      await click('#dismissReport')
    }
    await p.goto(url)
    await testReport('#report', /3.5355 V/)
    await click('#analyze')
    await testReport('#studyReport', /-3.0103/)
    await click('#step')
    await testReport('#studyReport', /3.1606/)
    await click('#close')
    await choose('meters')
    assert.match(await read('[data-id=A1]'), /10 mA/)
    assert.match(await read('[data-id=U1]'), /10 V/)
    await choose('parallel')
    assert.match(await read('#meter'), /8.467 V/)
    await click('#analyze')
    await click('#step')
    assert.match(await read('#studyNote'), /10 mA/)
    await click('#close')
    await choose('pot')
    await p.press('#tap', 'Home')
    assert.match(await read('[data-id=U1]'), /0 V/)
    await p.press('#tap', 'End')
    assert.match(await read('[data-id=U1]'), /10 V/)
    await p.press('#tap', 'ArrowLeft')
    assert.equal(JSON.parse(await download('#save')).parts[1].tap, 99)
    await click('#share')
    const pot = new URL(await p.inputValue('#shareUrl'))
    await click('#close')
    await choose('dc')
    await p.goto(url + pot.hash)
    await p.waitForSelector('[data-pin="P1:2"]')
    assert.match(await read('#meter'), /9.9 V/)
    await click('#three')
    assert.match(await read('#phMetrics'), /4.8133 kW/)
    await click('#ph-delta')
    assert.match(await read('#phMetrics'), /14.44 kW/)
    await p.selectOption('#phExample', 'unequal')
    await click('#ph-y')
    assert.match(await read('#phMetrics'), /71.912 V/)
    await testReport('#phReport', /71.912 V/)
    const csv = await download('#phCsv')
    assert.equal(csv.trim().split('\n').length, 4)
    assert(csv.includes('380,50,ABC,y,30,0,0'))
    await click('#phShare')
    const link = new URL(await p.inputValue('#phUrl'))
    await p.fill('#r0', '0')
    assert(await p.isDisabled('#phReport'))
    assert(await p.isDisabled('#phCsv'))
    await click('#phReset')
    await click('#close')
    await p.goto(url + link.hash)
    await p.waitForSelector('#ph-y[aria-pressed=true]')
    assert.match(await read('#phMetrics'), /71.912 V/)
    for (const view of ['lineI', 'volts']) {
      await p.selectOption('#phPlot', view)
      assert.equal(await p.locator('#phVectors polyline').count(), 3)
    }
    await p.selectOption('#lineSeq', 'ACB')
    await click('#open0')
    assert.match(await read('#phTable'), /0 ∠|0 —|0\s+A · 0/)
    await click('#close')
    assert.match(await read('#meter'), /9.9 V/)
    await p.goto(url)
    await p.reload()
    assert.match(await read('#meter'), /6 V/)
    for (const width of [320, 390, 768, 931, 1024, 1140, 1320, 1440]) {
      await p.setViewportSize({ width, height: 800 })
      for (let lang = 0; lang < 2; lang++) {
        await click('#lang')
        assert(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          'header ' + width,
        )
        await click('#three')
        for (const s of ['#ph-yn', '#ph-delta']) {
          await click(s)
          assert(
            await p.evaluate(() => {
              const dlg = document.querySelector('#dialog')
              return dlg.scrollWidth <= dlg.clientWidth
            }),
            'dialog ' + width + ' ' + lang,
          )
        }
        await click('#close')
      }
    }
    assert.deepEqual(errors, [])
    console.log(
      'PASS: instruments, wiper, current sources, 3-phase, share, CSV, report preview and downloaded HTML',
    )
  } finally {
    await browser.close()
  }
})().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
