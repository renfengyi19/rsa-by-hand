import { expect, test } from '@playwright/test';

test('a link under the title explains the topic on Wikipedia', async ({ page }) => {
  await page.goto('/');
  const link = page
    .locator('h1 + p')
    .getByRole('link', { name: 'What is RSA? Read about it on Wikipedia' });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/RSA_(cryptosystem)');
});
