import { expect, test } from '@playwright/test';

test('E2E-001 canvas-first layout fits 1366x768 and 1920x1080', async ({ page }) => {
  for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const metrics = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const chrome = (rect('.header').height + rect('.input-toolbar').height + rect('.controls').height) / innerHeight;
      return { chrome, canvas: rect('.visualization-area').height / innerHeight, svg: rect('.viz-canvas').height / innerHeight, scroll: document.documentElement.scrollHeight > innerHeight };
    });
    expect(metrics.chrome).toBeLessThanOrEqual(viewport.width > 1600 ? .22 : .26);
    expect(metrics.canvas).toBeGreaterThanOrEqual(viewport.width > 1600 ? .76 : .62);
    expect(metrics.svg).toBeGreaterThanOrEqual(viewport.width > 1600 ? .66 : .5);
    expect(metrics.scroll).toBe(false);
  }
});

test('E2E-002 initial view exposes teaching layers and current node', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.title-link')).toContainText('最长回文子串');
  await expect(page.locator('.operation-badge').first()).toBeVisible();
  await expect(page.locator('.step-description')).toBeVisible();
  await expect(page.locator('.layer-legend')).toBeAttached();
  await expect(page.locator('[data-node-id="char-0"]')).toBeAttached();
});

test('E2E-003 DP view renders table nodes and dependency annotation', async ({ page }) => {
  await page.goto('/#/dp');
  await expect(page.locator('[data-node-id="cell-0-0"]')).toBeAttached();
  await expect(page.locator('.canvas-legend, .layer-legend')).toBeAttached();
  await page.getByRole('button', { name: '下一步' }).click();
  await expect(page.locator('.step-description')).toContainText('空串或单字符');
});

test('E2E-004 samples update the algorithm and reset playback', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '下一步' }).click();
  await page.getByRole('button', { name: 'cbbd' }).click();
  await expect(page.locator('#problem-input')).toHaveValue('cbbd');
  await expect(page.locator('.control-step')).toHaveText(/^1\//);
});

test('E2E-005 invalid text does not replace the current visualization', async ({ page }) => {
  await page.goto('/');
  const before = await page.locator('.control-step').textContent();
  await page.getByLabel('字符串').fill('bad input');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.locator('.control-step')).toHaveText(before!);
});

test('E2E-006 all four code languages switch while retaining semantic anchors', async ({ page }) => {
  await page.goto('/');
  for (const language of ['Java', 'Python', 'Go', 'JavaScript']) {
    await page.getByRole('button', { name: language, exact: true }).click();
    await expect(page.locator('.debug-title')).toContainText(language);
    await expect(page.locator('.highlight-primary')).toHaveCount(1);
  }
});

test('E2E-007 Right and Left keys advance and rewind the same step', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.control-step')).toHaveText('2/66');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('.control-step')).toHaveText('1/66');
});

test('E2E-008 range slider jumps to the selected step', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('演示进度').fill('4');
  await expect(page.locator('.control-step')).toHaveText('5/66');
});

test('E2E-009 play and pause keyboard shortcut works', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /暂停/ })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /播放/ })).toBeVisible();
});

test('E2E-010 reset shortcut returns to first step', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('r');
  await expect(page.locator('.control-step')).toHaveText('1/66');
});

test('E2E-011 zoom controls scale and restore the canvas', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '放大画布' }).click();
  await expect(page.getByRole('button', { name: '重置画布缩放' })).toContainText('120%');
  await page.getByRole('button', { name: '重置画布缩放' }).click();
  await expect(page.getByRole('button', { name: '重置画布缩放' })).toContainText('100%');
});

test('E2E-012 speed preference persists after reload', async ({ page }) => {
  await page.goto('/');
  await page.locator('.speed-control input').fill('2');
  await expect(page.locator('.speed-control')).toContainText('2x');
  await page.reload();
  await expect(page.locator('.speed-control')).toContainText('2x');
});

test('E2E-013 algorithm route and visual mode switch together', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '动态规划' }).click();
  await expect(page).toHaveURL(/#\/dp$/);
  await expect(page.locator('.canvas-heading')).toContainText('动态规划');
});

test('E2E-014 reduced motion retains steps and disables CSS animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.step-description')).toBeVisible();
  const duration = await page.locator('.canvas-svg').evaluate(el => getComputedStyle(el).transitionDuration);
  expect(['0.01ms', '1e-05s']).toContain(duration);
});

test('E2E-015 external links, GitHub stars, and community QR are valid', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.title-link')).toHaveAttribute('target', '_blank');
  await expect(page.locator('.hot100-link')).toHaveAttribute('target', '_blank');
  await expect(page.locator('.github-link')).toHaveAttribute('href', /github.com\/fuck-algorithm\/leetcode-5-longest-palindromic-substring/);
  await expect(page.locator('.github-stars')).toHaveText(/★ \d+/);
  const image = page.locator('.community-popover img');
  await page.getByRole('button', { name: '查看交流群二维码' }).hover();
  await expect(image).toBeVisible();
  const dimensions = await image.evaluate(el => ({ natural: (el as HTMLImageElement).naturalWidth / (el as HTMLImageElement).naturalHeight, rendered: el.clientWidth / el.clientHeight }));
  expect(Math.abs(dimensions.natural - dimensions.rendered)).toBeLessThan(.03);
});
