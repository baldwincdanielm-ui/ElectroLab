// Exercise the visible control at each breakpoint, including the tab change.
const sections = {
  fresh: 'file', load: 'file', save: 'quick', undo: 'quick', redo: 'quick',
  share: 'home', copyParts: 'home', pasteParts: 'home', wire: 'home', pointer: 'home',
  box: 'home', run: 'home', report: 'home', cases: 'home', reset: 'home',
  three: 'sim', rect: 'sim', bigger: 'view', smaller: 'view', fit: 'view',
  leftPane: 'view', rightPane: 'view', gridToggle: 'view',
}
module.exports = (page) => async (selector) => {
  const key = selector.slice(1)
  const section = sections[key]
  if (!section || !(await page.isVisible('#ribbon'))) return page.locator(selector).click()
  if (section === 'quick') return page.click('#quickAccess [data-command="' + key + '"]')
  const target = page.locator('#ribbon [data-command="' + key + '"]')
  if (!(await target.isVisible())) await page.click('[data-section="' + section + '"]')
  await target.click()
}
