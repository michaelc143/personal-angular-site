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

test('renders an illuminated dock, moored boats, and three moving wave layers', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.madison-svg');
  await expect(scene.locator('.illuminated-dock')).toHaveCount(1);
  await expect(scene.locator('.dock-light')).toHaveCount(3);
  await expect(scene.locator('.moored-boat')).toHaveCount(2);
  await expect(scene.locator('.moving-boat')).toHaveCount(1);
  const waves = scene.locator('.wave-band');
  await expect(waves).toHaveCount(3);
  const durations = await waves.evaluateAll(elements => elements.map(el => getComputedStyle(el).animationDuration));
  expect(new Set(durations).size).toBe(3);
});

test('pauses dock and wave motion with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.illuminated-dock')).toHaveCount(1);
  await expect(page.locator('.wave-band').first()).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.boat-route')).toHaveCSS('animation-name', 'none');
});

test('connects the dock deck to the waterfront road through a shore landing', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.madison-svg');
  await expect(scene.locator('.shore-landing')).toHaveCount(1);
  await expect(scene.locator('.dock-gangway')).toHaveCount(1);
  const connections = await scene.evaluate(svg => {
    const landing = svg.querySelector<SVGGeometryElement>('.shore-landing')!;
    const gangway = svg.querySelector<SVGGeometryElement>('.dock-gangway')!;
    const deck = svg.querySelector<SVGGeometryElement>('.dock-deck')!;
    const road = svg.querySelector<SVGGeometryElement>('.shoreline')!;
    const curb = svg.querySelector<SVGGeometryElement>('.waterfront-curb')!;
    const root = svg as unknown as SVGSVGElement;
    const containsScenePoint = (shape: SVGGeometryElement, x: number, y: number) => {
      const screenPoint = new DOMPoint(x, y).matrixTransform(root.getScreenCTM()!);
      const localPoint = screenPoint.matrixTransform(shape.getScreenCTM()!.inverse());
      return shape.isPointInFill(localPoint);
    };
    return {
      roadToCurb: containsScenePoint(road, 1120, 728.5) && containsScenePoint(curb, 1120, 728.5),
      curbToLanding: containsScenePoint(curb, 1133, 734.5) && containsScenePoint(landing, 1133, 734.5),
      landingToGangway: containsScenePoint(landing, 1137, 737) && containsScenePoint(gangway, 1137, 737),
      gangwayToDock: containsScenePoint(gangway, 1164, 750.3) && containsScenePoint(deck, 1164, 750.3)
    };
  });
  expect(connections).toEqual({ roadToCurb: true, curbToLanding: true, landingToGangway: true, gangwayToDock: true });
});

test('keeps dock access on the waterside of the driving lanes', async ({ page }) => {
  await page.goto('/');
  const landing = await page.locator('.shore-landing').evaluate(el => (el as SVGGraphicsElement).getBBox().y);
  const gangway = await page.locator('.dock-gangway').evaluate(el => (el as SVGGraphicsElement).getBBox().y);
  expect(landing).toBeGreaterThanOrEqual(728);
  expect(gangway).toBeGreaterThanOrEqual(728);
});

test('ignores mobile browser height changes when sizing the weather canvas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/experience');
  const canvas = page.locator('.weather-canvas');
  const initialHeight = await canvas.getAttribute('height');
  await page.evaluate(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 780 });
    window.dispatchEvent(new Event('resize'));
  });
  await expect(canvas).toHaveAttribute('height', initialHeight!);
});

test('keeps background motion running continuously through mobile scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/experience');
  const backdrop = page.locator('.skyline-backdrop');
  const before = await backdrop.boundingBox();
  const motion = await page.evaluate(() => {
    window.scrollTo(0, 400);
    window.dispatchEvent(new Event('scroll'));
    const wave = document.querySelector('.wave-band')!;
    return getComputedStyle(wave).animationPlayState;
  });
  expect(motion).toBe('running');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  expect(await backdrop.boundingBox()).toEqual(before);
  await expect(page.locator('.wave-band').first()).toHaveCSS('animation-play-state', 'running');
});
