import { expect, type Page } from '@playwright/test';

export const URGENT_ID = 'pa-2026-021';
export const HR_LAST_WEEK_ID = 'pa-2026-014';
export const YEAR_END_TAX_ID = 'pa-2026-011';
export const HEALTH_CHECK_ID = 'pa-2026-008';
export const STORAGE_KEY = 'toyoseiki-portal-demo-appropriate';

export async function resetPortal(page: Page) {
  await page.goto('/');
  await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
  await page.reload();
  await expect(page.getByTestId('article-list-page')).toBeVisible();
}

export async function infiniteAnimationCount(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().iterations === Infinity).length,
  );
}

export async function expectNoInfiniteAnimations(page: Page) {
  expect(await infiniteAnimationCount(page)).toBe(0);
}

export async function expectLightBackground(page: Page) {
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toMatch(/rgb\(248, 250, 252\)|rgb\(255, 255, 255\)/);
}

export async function expectCarouselFrame(page: Page) {
  const frame = page.getByTestId('carousel-frame');
  const frameBox = await frame.boundingBox();
  expect(frameBox).toBeTruthy();
  expect(frameBox!.width / frameBox!.height).toBeGreaterThan(2.7);
  expect(frameBox!.width / frameBox!.height).toBeLessThan(3.0);
  await expect(page.getByTestId(`carousel-image-${URGENT_ID}`)).toHaveCSS('object-position', '50% 0%');
}

export async function expectStickyBannerInViewport(page: Page) {
  const banner = page.getByTestId('urgent-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute('data-sticky', 'true');
  const box = await banner.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(800);
}
