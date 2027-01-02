import { expect, test } from '@playwright/test';
import { enterE, makeKeys, workOut } from './work-out.js';

const prime = (page, n) =>
  page.getByRole('group', { name: 'Primes below 100' }).getByRole('button', {
    name: String(n),
    exact: true,
  });

test('each step of making keys waits for the visitor', async ({ page }) => {
  await page.goto('/');
  await prime(page, 61).click();
  await expect(page.locator('#primes-status')).toHaveText('Now pick a second one.');
  await prime(page, 53).click();

  const steps = page.locator('#key-steps');
  const next = steps.getByRole('button', { name: 'Work it out' });
  await expect(steps.locator('.step')).toHaveCount(1);
  await expect(steps.locator('.sum')).toHaveText('n = p × q');
  await expect(steps).not.toContainText('3233');
  await next.click();
  await expect(steps).toContainText('n = p × q = 61 × 53 = 3233');
  await expect(steps).not.toContainText('3120');
  await next.click();
  await expect(steps).toContainText('60 × 52 = 3120');

  // Nothing comes after e until a good one is entered.
  await expect(steps.locator('.step')).toHaveCount(3);
  await enterE(page, 15);
  await expect(steps).toContainText('gcd(15, 3120) = 15');
  await expect(steps).toContainText('15 and 3120 can both be divided by 15');
  await expect(steps.locator('.step')).toHaveCount(3);
  await enterE(page, 5000);
  await expect(steps).toContainText('Enter a whole number from 2 to 3119.');

  await enterE(page, 17);
  await expect(steps).toContainText('gcd(17, 3120) = 1');
  await expect(steps).toContainText('17 × d mod 3120 = 1');
  await expect(steps).not.toContainText('2753');
  await expect(page.locator('#key-pair')).toBeHidden();
  await next.click();
  await expect(steps).toContainText('17 × 2753 = 46801 = 15 × 3120 + 1');
  await expect(page.locator('#public-key')).toHaveText('e = 17, n = 3233');
  await expect(page.locator('#private-key')).toHaveText('d = 2753, n = 3233');

  // A new e makes the keys out of date.
  await page.getByLabel('e =').fill('49');
  await expect(page.locator('#key-pair')).toBeHidden();
  await expect(page.locator('#encrypt .work')).toBeHidden();
});

test('a private number that equals the public one is pointed out', async ({ page }) => {
  await page.goto('/');
  await prime(page, 2).click();
  await prime(page, 5).click();
  await makeKeys(page, 3);
  await expect(page.locator('#same-note')).toBeVisible();
});

test('a pair that is too small is refused, and a third prime replaces the first', async ({
  page,
}) => {
  await page.goto('/');
  await prime(page, 2).click();
  await prime(page, 3).click();
  await expect(page.locator('#primes-status')).toContainText('too small');
  await expect(page.locator('#public-key')).toBeHidden();
  await prime(page, 11).click();
  await expect(prime(page, 2)).toHaveAttribute('aria-pressed', 'false');
  await makeKeys(page, 3);
  await expect(page.locator('#keys')).toContainText('3 × 11 = 33');
  await expect(page.locator('#same-note')).toBeHidden();
});

test('a prime can be put back, and then the steps go away', async ({ page }) => {
  await page.goto('/');
  await prime(page, 61).click();
  await prime(page, 53).click();
  await expect(page.locator('#key-steps .step')).toHaveCount(1);
  await prime(page, 61).click();
  await expect(prime(page, 61)).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#primes-status')).toHaveText('Now pick a second one.');
  await expect(page.locator('#keys .work')).toBeHidden();
});

test('an e that would leave every message as it is gets refused', async ({ page }) => {
  await page.goto('/');
  await prime(page, 3).click();
  await prime(page, 5).click();
  await workOut(page, 'keys');
  await enterE(page, 5); // gcd(5, 8) = 1, but every m⁵ mod 15 is m again
  await expect(page.locator('#key-steps')).toContainText('leaves every message unchanged');
  await expect(page.locator('#key-steps .step')).toHaveCount(3);
});

test('random primes always give a key', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: 'Pick two at random' }).click();
    await makeKeys(page);
    await expect(page.locator('#private-key')).toHaveText(/^d = \d+, n = \d+$/);
  }
});

test('nothing sticks out on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  await prime(page, 89).click();
  await prime(page, 97).click();
  await makeKeys(page, 5);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBe(320);
});

test('a click before the page is ready is not lost', async ({ page }) => {
  await page.route('**/keys.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const button = page.getByRole('button', { name: /at random/ });
  await expect(button).toBeDisabled();
  await button.click(); // waits until it is enabled
  await expect(page.locator('#key-steps .sum')).toHaveText('n = p × q');
});
