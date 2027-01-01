import { expect, test } from '@playwright/test';
import { makeKeys, workOut } from './work-out.js';

const pick = (page, group, n) =>
  page.getByRole('group', { name: group }).getByRole('button', { name: String(n), exact: true });

test('a digit is encrypted with the public key, step by step', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#digits')).toBeHidden();
  await pick(page, 'Primes below 100', 61).click();
  await pick(page, 'Primes below 100', 53).click();
  await makeKeys(page, 17);
  await pick(page, 'Digit to encrypt', 5).click();

  const section = page.locator('#encrypt');
  // Only the formula is there until the visitor asks for more.
  await expect(section.locator('.step')).toHaveCount(1);
  await expect(section.locator('.sum')).toHaveText('c = me mod n');
  await expect(page.locator('#encrypted')).toBeHidden();
  await expect(page.locator('#decrypt .work')).toBeHidden();
  await workOut(page, 'encrypt');
  await expect(section).toContainText('c = me mod n = 517 mod 3233');
  await expect(section).toContainText('17 = 1 + 16');
  await expect(page.locator('#encrypted')).toHaveText(String(Number(5n ** 17n % 3233n)));
});

test('a digit that encrypts to itself is pointed out', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pick two at random' }).click();
  await makeKeys(page);
  await pick(page, 'Digit to encrypt', 1).click();
  await workOut(page, 'encrypt');
  await expect(page.locator('#encrypted')).toHaveText('1');
  await expect(page.locator('#encrypt-note')).toContainText('encrypts to itself');
});
