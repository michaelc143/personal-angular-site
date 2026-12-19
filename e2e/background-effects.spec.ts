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
