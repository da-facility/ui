import AxeBuilder from '@axe-core/playwright';
import {expect, test, type Page} from '@playwright/test';
import {collectErrors, isMobile, presetTweaks} from './helpers';

const row = (page: Page) => page.locator('.astryx-tab-list');
const strip = (page: Page) => page.locator('.astryx-tab-strip');
const pinned = (page: Page) => page.locator('[data-tab-pinned]');
const requests = (page: Page) => page.locator('[data-tab-value="requests"]');
const box = async (page: Page, selector: string) =>
  page.evaluate(s => {
    const r = document.querySelector(s)?.getBoundingClientRect();
    return r ? {left: r.left, right: r.right, width: r.width} : null;
  }, selector);
const tabStops = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.astryx-tab-list [data-tab-value]')].filter(e => e.tabIndex === 0).map(e => e.dataset.tabValue));

async function open(page: Page, way = '', width = 360) {
  await page.setViewportSize({width, height: 700});
  await page.goto(`/render/tab-list${way ? `/${way}` : ''}`);
  await expect(row(page)).toBeVisible();
}

test('a pinned item stands at the row\'s end, outside the part that scrolls, the fade and arrow before it', async ({page}, testInfo) => {
  const errors = collectErrors(page);
  for (const width of [360, 390]) {
    await open(page, '', width);
    await expect(pinned(page)).toHaveCount(1);
    // The requests' tab is in the pinned box, not in the strip, and it is the row's last child but Astryx's own.
    await expect(pinned(page).locator('[data-tab-value="requests"]')).toHaveCount(1);
    await expect(strip(page).locator('[data-tab-value="requests"]')).toHaveCount(0);
    const [rowBox, stripBox, pinnedBox] = [await box(page, '.astryx-tab-list'), await box(page, '.astryx-tab-strip'), await box(page, '[data-tab-pinned]')];
    // At the row's end, whole, and the strip (its fade with it) ends before it.
    expect(Math.abs(pinnedBox!.right - rowBox!.right)).toBeLessThanOrEqual(1);
    expect(stripBox!.right).toBeLessThanOrEqual(pinnedBox!.left + 0.5);
    // The four tabs are wider than what is left: the strip scrolls, faded at its end.
    expect(await strip(page).evaluate(e => e.scrollWidth > e.clientWidth)).toBe(true);
    expect(await strip(page).evaluate(e => getComputedStyle(e).maskImage)).toContain('gradient');
    const arrows = page.locator('.astryx-tab-scroll-button');
    if (!isMobile(testInfo)) {
      // A pointer that can hover gets the end arrow, which stands before the pinned item, never over it.
      const end = arrows.last();
      await expect(end).toBeVisible();
      const arrow = await end.boundingBox();
      expect(arrow!.x + arrow!.width).toBeLessThanOrEqual(pinnedBox!.left + 0.5);
      // Scrolled to the end and back: the pinned item never moves, the start arrow keeps its place at the start.
      const before = await box(page, '[data-tab-pinned]');
      await end.click();
      await expect.poll(() => strip(page).evaluate(e => e.scrollLeft)).toBeGreaterThan(0);
      expect(await box(page, '[data-tab-pinned]')).toEqual(before);
      const start = await arrows.first().boundingBox();
      expect(Math.abs(start!.x - rowBox!.left)).toBeLessThanOrEqual(1);
    } else {
      // Touch: no arrows, the fade alone; a swipe scrolls the strip, the pinned item stays.
      await expect(arrows.first()).toBeHidden();
      const before = await box(page, '[data-tab-pinned]');
      await strip(page).evaluate(e => e.scrollTo({left: e.scrollWidth, behavior: 'instant'}));
      expect(await box(page, '[data-tab-pinned]')).toEqual(before);
    }
  }
  expect(errors).toEqual([]);
});

test('the pinned tab is the row\'s last stop for the keyboard, the row still one stop of the Tab key', async ({page}) => {
  await open(page);
  await page.locator('[data-tab-value="people"]').focus();
  expect(await tabStops(page)).toEqual(['people']);
  // Arrow by arrow to the end: the pinned tab comes after the last of the strip, and the strip doesn't jump for it.
  for (const next of ['groups', 'roles', 'clients']) {
    await page.keyboard.press('ArrowRight');
    await expect(page.locator(`[data-tab-value="${next}"]`)).toBeFocused();
  }
  const scrolled = await strip(page).evaluate(e => e.scrollLeft);
  await page.keyboard.press('ArrowRight');
  await expect(requests(page)).toBeFocused();
  expect(await tabStops(page)).toEqual(['requests']);
  await page.evaluate(() => new Promise(requestAnimationFrame));
  expect(await strip(page).evaluate(e => e.scrollLeft)).toBe(scrolled);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('[data-tab-value="clients"]')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(page.locator('[data-tab-value="people"]')).toBeFocused();
  await page.keyboard.press('End');
  await expect(requests(page)).toBeFocused();
  // Chosen with the keyboard and with a press, as any tab.
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-current]')).toHaveText(/Client requests|Zahtjevi klijenata/);
  await expect(requests(page)).toHaveAttribute('aria-current', 'true');
  // Tab leaves the row, Shift+Tab comes back to the chosen one.
  await page.keyboard.press('Tab');
  await expect(requests(page)).not.toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(requests(page)).toBeFocused();
  expect(await tabStops(page)).toEqual(['requests']);
});

test('in the tabs pattern the pinned tab is one of the one tablist\'s tabs', async ({page}) => {
  await open(page, 'tablist');
  const tablist = page.getByRole('tablist');
  await expect(tablist).toHaveCount(1);
  // The strip carries the role; the pinned tab, outside it in the page, is one of its tabs through aria-owns: the
  // tablist's accessibility tree holds all five, the pinned one last.
  const tabs = (await tablist.ariaSnapshot()).split('\n').filter(line => line.trim().startsWith('- tab '));
  expect(tabs).toHaveLength(5);
  expect(tabs.at(-1)).toMatch(/Client requests|Zahtjevi klijenata/);
  const id = await requests(page).getAttribute('id');
  expect(id).toBeTruthy();
  await expect(strip(page)).toHaveAttribute('aria-owns', id!);
  await page.locator('[data-tab-value="clients"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(requests(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(requests(page)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toHaveText(/Client requests|Zahtjevi klijenata/);
  const results = await new AxeBuilder({page}).include('.tab-list-example').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('without a pinned item the row is Astryx\'s, every tab in the strip', async ({page}) => {
  await open(page, 'none');
  await expect(pinned(page)).toHaveCount(0);
  await expect(row(page)).not.toHaveClass(/da-tab-list--pinned/);
  await expect(strip(page).locator('[data-tab-value]')).toHaveCount(5);
  await expect(strip(page).locator('[data-tab-value]').last()).toHaveAttribute('data-tab-value', 'requests');
  const results = await new AxeBuilder({page}).include('.tab-list-example').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});

test('while the strip has more toward its end, a line at the pinned item\'s start says so, in either language, also on touch', async ({page}) => {
  const line = () => pinned(page).evaluate(e => {
    const s = getComputedStyle(e, '::before');
    return {shown: e.hasAttribute('data-more'), color: s.borderInlineStartColor, width: s.borderInlineStartWidth};
  });
  const transparent = (c: string) => c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c);
  for (const croatian of [false, true]) {
    await page.setViewportSize({width: 360, height: 700});
    await presetTweaks(page, 'tab-list', {}, {croatian});
    await page.goto('/render/tab-list');
    await expect(pinned(page)).toHaveCount(1);
    // At the start the strip has more toward its end (at 360 px in English the last whole tab can end in the gap,
    // with nothing cut under the fade): the line is drawn.
    await expect.poll(async () => (await line()).shown).toBe(true);
    const drawn = await line();
    expect(transparent(drawn.color)).toBe(false);
    expect(drawn.width).toBe('1px');
    const before = await box(page, '[data-tab-pinned]');
    // At the strip's end there is nothing more: no line, and the pinned item hasn't moved for it.
    await strip(page).evaluate(e => e.scrollTo({left: e.scrollWidth, behavior: 'instant'}));
    await expect.poll(async () => (await line()).shown).toBe(false);
    expect(transparent((await line()).color)).toBe(true);
    expect(await box(page, '[data-tab-pinned]')).toEqual(before);
  }
});
