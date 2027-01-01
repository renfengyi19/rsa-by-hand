/** Presses "Work it out" in a section until no step is left that has it. */
export async function workOut(page, section) {
  const button = page.locator(`#${section}`).getByRole('button', { name: 'Work it out' });
  await button.waitFor();
  while (await button.count()) await button.click();
}

export async function enterE(page, e) {
  if (e) await page.getByLabel('e =').fill(String(e));
  else await page.locator('#keys').getByRole('button', { name: 'Suggest one' }).click();
  await page.locator('#keys').getByRole('button', { name: 'Check it' }).click();
}

/** Goes through all steps of making keys once the primes are picked. */
export async function makeKeys(page, e) {
  await workOut(page, 'keys');
  await enterE(page, e);
  await workOut(page, 'keys');
}
