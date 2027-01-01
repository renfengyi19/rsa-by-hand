import { expect, test } from '@playwright/test';
import { makeKeys, workOut } from './work-out.js';

const pick = (page, group, n) =>
  page.getByRole('group', { name: group }).getByRole('button', { name: String(n), exact: true });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await pick(page, 'Primes below 100', 61).click();
  await pick(page, 'Primes below 100', 53).click();
  await makeKeys(page, 7);
  await pick(page, 'Digit to encrypt', 7).click();
  await workOut(page, 'encrypt');
});

test('the received number can be taken along and decrypted', async ({ page }) => {
  const encrypted = await page.locator('#encrypted').textContent();
  await page.getByRole('button', { name: 'Take it to the decrypt part' }).click();
  await expect(page.getByLabel('Encrypted number')).toHaveValue(encrypted);
  await page.getByRole('button', { name: 'Decrypt', exact: true }).click();
  await expect(page.locator('#decrypted')).toBeHidden();
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toHaveText('7');
  await expect(page.locator('#decrypt-note')).toContainText('the digit you encrypted');
});

test('it can also be typed, and a wrong number does not give the digit', async ({ page }) => {
  const encrypted = Number(await page.locator('#encrypted').textContent());
  await page.getByLabel('Encrypted number').fill(String(encrypted + 1));
  await page.keyboard.press('Enter');
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).not.toHaveText('7');
  await expect(page.locator('#decrypt-note')).toContainText('not your digit');
  await page.getByLabel('Encrypted number').fill('99999');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Enter a whole number from 0 to 3232.');
  await expect(page.locator('#decrypted')).toBeHidden();
});

test('changing the key clears the old result', async ({ page }) => {
  await page.getByRole('button', { name: 'Use the one I received' }).click();
  await page.getByRole('button', { name: 'Decrypt', exact: true }).click();
  await expect(page.locator('#decrypted')).toBeHidden();
  await workOut(page, 'decrypt');
  await expect(page.locator('#decrypted')).toBeVisible();
  await pick(page, 'Primes below 100', 11).click();
  await expect(page.locator('#decrypted')).toBeHidden();
  await expect(page.getByLabel('Encrypted number')).toHaveValue('');
});
