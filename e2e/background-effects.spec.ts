import { expect, test } from '@playwright/test';

test('renders the lake and recognizable moving street vehicles', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.madison-svg');
  await expect(scene.locator('.lake-water')).toHaveCount(1);
  await expect(scene.locator('.water-ripples path')).toHaveCount(3);
  const cars = scene.locator('.traffic-car');
  await expect(cars).toHaveCount(6);
  await expect(cars.first().locator('.car-hull')).toHaveCount(1);
  await expect(cars.first().locator('.car-wheel')).toHaveCount(2);
  await expect(cars.first().locator('.car-window')).toHaveCount(1);
  const transform = () => cars.first().evaluate(el => getComputedStyle(el).transform);
  const initial = await transform();
  await expect.poll(transform).not.toBe(initial);
  const ripple = scene.locator('.water-layer-0');
  const rippleTransform = () => ripple.evaluate(el => getComputedStyle(el).transform);
  const initialRipple = await rippleTransform();
  await expect.poll(rippleTransform).not.toBe(initialRipple);
});

test('keeps the lake visible with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.lake-water')).toHaveCount(1);
  await expect(page.locator('.traffic-car').first()).toHaveCSS('animation-name', 'none');
});

test('adds architectural depth and mirrors the shoreline into the lake', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.madison-svg');
  await expect(scene.locator('.facade-side')).toHaveCount(10);
  await expect(scene.locator('.window-recesses')).toHaveCount(1);
  await expect(scene.locator('.skyline-reflection use').first()).toHaveAttribute('href', '#shoreline-reflection-geometry');
  await expect(scene.locator('.skyline-reflection')).toHaveAttribute('mask', 'url(#reflectionMask)');
  await expect(scene.locator('#waterDistortion feDisplacementMap')).toHaveCount(1);
  await expect(scene.locator('.lake-water')).toHaveCount(1);
});

test('keeps the scene in both themes and pauses ambient motion on request', async ({ page }) => {
  await page.goto('/');
  const theme = page.getByRole('button', { name: /Switch to (light|dark) mode/ });
  await theme.click();
  await expect(page.locator('.lake-water')).toHaveCount(1);
  await theme.click();
  const ambient = page.getByRole('button', { name: 'Toggle ambient Madison weather animation' });
  await ambient.click();
  await expect(ambient).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.lake-water')).toHaveCount(1);
  await expect(page.locator('.water-layer-0')).toHaveCSS('animation-name', 'none');
});
