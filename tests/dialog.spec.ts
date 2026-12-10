import {expect, test, type Page} from '@playwright/test';
import {collectErrors} from './helpers';

const LATE_MS = 1200;
const dialog = (page: Page) => page.getByRole('dialog', {name: 'Rename gallery'});
const field = (page: Page) => dialog(page).getByRole('textbox', {name: 'Name'});
const focusInDialog = (page: Page) => page.evaluate(() => {
  const open = document.querySelector('dialog[open]');
  return Boolean(open && open.contains(document.activeElement));
});
const focused = (page: Page) => page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120) ?? '');

async function open(page: Page, way: string) {
  await page.goto(`/render/dialog${way ? `/${way}` : ''}`);
  await page.getByRole('button', {name: 'Rename gallery…'}).click();
  await expect(dialog(page)).toBeVisible();
}

test('a field that comes after the opening takes the focus when it comes', async ({page}) => {
  const errors = collectErrors(page);
  await open(page, '');
  await expect(field(page)).toHaveCount(0);
  expect(await focusInDialog(page)).toBe(true);
  await expect(field(page)).toBeFocused({timeout: LATE_MS + 3000});
  await expect(field(page)).toHaveValue('Cup final');
  // The person types into it, as into a field that was there at once.
  await page.keyboard.press('End');
  await page.keyboard.type(' 2026');
  await expect(field(page)).toHaveValue('Cup final 2026');
  // Closed and opened again: the next opening watches anew.
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByRole('button', {name: 'Rename gallery…'})).toBeFocused();
  await page.getByRole('button', {name: 'Rename gallery…'}).click();
  await expect(field(page)).toHaveCount(0);
  await expect(field(page)).toBeFocused({timeout: LATE_MS + 3000});
  expect(errors).toEqual([]);
});

test('a field that never comes leaves the focus where the opening put it, inside the dialog', async ({page}) => {
  const errors = collectErrors(page);
  await open(page, 'never');
  const atOpening = await focused(page);
  expect(await focusInDialog(page)).toBe(true);
  await page.waitForTimeout(LATE_MS + 1000);
  expect(await focused(page)).toBe(atOpening);
  expect(await focusInDialog(page)).toBe(true);
  // Its buttons work as always, and closing gives the focus back.
  await dialog(page).getByRole('button', {name: 'Cancel'}).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByRole('button', {name: 'Rename gallery…'})).toBeFocused();
  expect(errors).toEqual([]);
});

test('a person who moved the focus before the field came keeps it where they put it', async ({page}) => {
  await open(page, '');
  await page.keyboard.press('Tab');
  const theirs = await focused(page);
  await expect(field(page)).toBeVisible({timeout: LATE_MS + 3000});
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe(theirs);
  await expect(field(page)).not.toBeFocused();
  expect(await focusInDialog(page)).toBe(true);
});

test('a key pressed before the field came, even one that moves nothing, keeps the focus where it is', async ({page}) => {
  await open(page, '');
  const before = await focused(page);
  await page.keyboard.press('Shift');
  await expect(field(page)).toBeVisible({timeout: LATE_MS + 3000});
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe(before);
  await expect(field(page)).not.toBeFocused();
});

test('a press inside the dialog before the field came keeps the focus where it is', async ({page}) => {
  await open(page, '');
  await dialog(page).getByRole('heading', {name: 'Rename gallery'}).click();
  const before = await focused(page);
  await expect(field(page)).toBeVisible({timeout: LATE_MS + 3000});
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe(before);
  await expect(field(page)).not.toBeFocused();
});

test('a field there at the opening takes the focus as before', async ({page}) => {
  await open(page, 'at-once');
  await expect(field(page)).toBeFocused();
});

test('a focus moved by a script or an assistive technology before the field came stays where it was put', async ({page}) => {
  await open(page, '');
  // Moved without a key or a press, as an assistive technology or the app's own code might.
  await dialog(page).getByRole('button', {name: 'Save'}).evaluate(button => (button as HTMLElement).focus());
  await expect(dialog(page).getByRole('button', {name: 'Save'})).toBeFocused();
  const before = await focused(page);
  await expect(field(page)).toBeVisible({timeout: LATE_MS + 3000});
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe(before);
});

test('a wheel scrolled before the field came keeps the focus where it is', async ({page}) => {
  await open(page, '');
  const before = await focused(page);
  const box = (await dialog(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 40);
  await expect(field(page)).toBeVisible({timeout: LATE_MS + 3000});
  await page.waitForTimeout(500);
  expect(await focused(page)).toBe(before);
});

test('a field that comes after the 10 seconds the dialog watches leaves the focus where the opening put it', async ({page}) => {
  // The page's clock, so the 12 seconds pass at once (the dialog's limit and the example's read both run on it).
  await page.clock.install();
  await open(page, 'too-late');
  const atOpening = await focused(page);
  await page.clock.runFor(12_500);
  await expect(field(page)).toBeVisible();
  await page.waitForTimeout(300);
  expect(await focused(page)).toBe(atOpening);
  await expect(field(page)).not.toBeFocused();
  expect(await focusInDialog(page)).toBe(true);
});
