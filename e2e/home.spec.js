import { expect, test } from '@playwright/test';

test('a link under the title explains the topic on Wikipedia', async ({ page }) => {
  await page.goto('/');
  const link = page
    .locator('h1 + p')
    .getByRole('link', { name: 'What is RSA? Read about it on Wikipedia' });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/RSA_(cryptosystem)');
});

test('the link is as light as the text around it and changes color under the mouse', async ({
  page,
}) => {
  await page.goto('/');
  const link = page.locator('h1 + p a');
  await expect(link).toHaveCSS('color', 'rgb(246, 238, 251)');
  await link.hover();
  await expect(link).toHaveCSS('color', 'rgb(255, 125, 102)');
});

test('the link opens in a new tab and leaves this page as it was', async ({ page, context }) => {
  await context.route('https://en.wikipedia.org/**', (route) => route.fulfill({ body: 'Article' }));
  await page.goto('/');
  const here = page.url();
  const opened = context.waitForEvent('page');
  await page.locator('h1 + p a').click();
  await expect(await opened).toHaveURL(/^https:\/\/en\.wikipedia\.org\/wiki\//);
  expect(page.url()).toBe(here);
});
