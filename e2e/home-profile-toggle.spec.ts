import { expect, test } from '@playwright/test';

test('minimizes and restores the home profile card', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.hero-card');
  const toggle = page.getByRole('button', { name: 'Minimize profile card' });

  await expect(card).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(card).toBeHidden();
  const restore = page.getByRole('button', { name: 'Restore profile card' });
  await expect(restore).toHaveAttribute('aria-expanded', 'false');
  await expect(restore).toBeInViewport();
  expect(await restore.evaluate(button => {
    const rect = button.getBoundingClientRect();
    return button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
  })).toBe(true);
  await restore.click();
  await expect(card).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
});

test('supports keyboard and reduced motion on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Minimize profile card' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.hero-card')).toBeHidden();
  await page.keyboard.press('Space');
  await expect(page.locator('.hero-card')).toBeVisible();
  await page.goto('/experience');
  await expect(page.getByRole('button', { name: /profile card/ })).toHaveCount(0);
});
