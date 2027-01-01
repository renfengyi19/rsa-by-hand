/** Presses "Work it out" in a section until no step is left that has it. */
export async function workOut(page, section) {
  const button = page.locator(`#${section}`).getByRole('button', { name: 'Work it out' });
  await button.waitFor();
  while (await button.count()) await button.click();
}
