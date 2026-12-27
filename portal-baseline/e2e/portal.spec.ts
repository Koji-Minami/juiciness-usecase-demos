import { expect, test } from '@playwright/test';

const URGENT_ID = 'pa-2026-021';
const HR_LAST_WEEK_ID = 'pa-2026-014';
const YEAR_END_TAX_ID = 'pa-2026-011';
const HEALTH_CHECK_ID = 'pa-2026-008';

test.describe('社内ポータル（通常版）', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        throw new Error(`Console error: ${msg.text()}`);
      }
    });
  });

  test('トップ（カルーセル・ショートカット・ニュース）と検索・既読永続化', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();

    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'トップページ' })).toBeVisible();

    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toMatch(/rgb\(248, 250, 252\)|rgb\(255, 255, 255\)/);

    await expect(page.getByTestId('hero-carousel')).toBeVisible();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId(`carousel-link-${URGENT_ID}`)).toBeVisible();
    const frame = page.getByTestId('carousel-frame');
    const frameBox = await frame.boundingBox();
    expect(frameBox).toBeTruthy();
    expect(frameBox!.width / frameBox!.height).toBeGreaterThan(2.7);
    expect(frameBox!.width / frameBox!.height).toBeLessThan(3.0);
    await expect(page.getByTestId(`carousel-image-${URGENT_ID}`)).toHaveCSS('object-position', '50% 0%');

    await page.getByTestId('carousel-next').click();
    await expect(page.getByTestId('carousel-slide-1')).toHaveAttribute('data-active', 'true');

    await page.getByTestId('carousel-dot-0').click();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');

    await expect(page.getByTestId('urgent-banner')).toBeVisible();

    await expect(page.getByTestId('app-shortcuts')).toBeVisible();
    await page.getByTestId('shortcut-tile-attendance').click();
    await expect(page.getByTestId('shortcut-demo-modal')).toBeVisible();
    await expect(page.getByText('本画面はデモのため未実装です')).toBeVisible();
    await page.getByTestId('shortcut-demo-close').click();
    await expect(page.getByTestId('shortcut-demo-modal')).toHaveCount(0);

    await expect(page.getByTestId('news-section')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'お知らせ' })).toBeVisible();
    await expect(page.getByTestId(`article-row-${URGENT_ID}`)).toBeVisible();
    await expect(page.getByTestId(`article-link-${URGENT_ID}`)).toContainText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );
    await expect(page.getByTestId(`article-link-${URGENT_ID}`)).not.toContainText('【緊急】');
    await expect(page.getByTestId('article-list').locator('li')).toHaveCount(20);

    await page.getByTestId('filter-category').selectOption('人事');
    await expect(page.getByTestId('result-count')).toHaveText('4 件を表示');
    await page.getByTestId('filter-category').selectOption('すべて');

    await page.getByTestId('filter-keyword').fill('先週の人事連絡');
    await expect(page.getByTestId(`article-link-${HR_LAST_WEEK_ID}`)).toBeVisible();
    await expect(page.getByTestId('result-count')).toHaveText('1 件を表示');
    await page.getByTestId('filter-keyword').fill('');

    await page.getByTestId('filter-keyword').fill('年末調整');
    await expect(page.getByTestId(`article-link-${YEAR_END_TAX_ID}`)).toBeVisible();
    await page.getByTestId('filter-keyword').fill('');

    await page.getByTestId('filter-keyword').fill('健康診断');
    await expect(page.getByTestId(`article-link-${HEALTH_CHECK_ID}`)).toBeVisible();
    await page.getByTestId('filter-keyword').fill('');

    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'false');
    await page.getByTestId(`article-link-${HEALTH_CHECK_ID}`).click();
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('read-label')).toBeVisible();

    await page.getByTestId('back-to-list').click();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');
    await expect(page.getByTestId(`unread-dot-${HEALTH_CHECK_ID}`)).toHaveCount(0);

    await page.reload();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');
  });
});