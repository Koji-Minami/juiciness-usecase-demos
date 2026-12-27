import { expect, test } from '@playwright/test';

const URGENT_ID = 'pa-2026-021';
const HR_LAST_WEEK_ID = 'pa-2026-014';
const YEAR_END_TAX_ID = 'pa-2026-011';
const HEALTH_CHECK_ID = 'pa-2026-008';

test.describe('社内ポータル Max Juiciness', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        throw new Error(`Console error: ${msg.text()}`);
      }
    });
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('toyoseiki-portal-demo-max'));
    await page.reload();
  });

  test('トップ：カルーセル・ショートカット・ニュース一覧', async ({ page }) => {
    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByTestId('hero-carousel')).toBeVisible();
    await expect(page.getByTestId('urgent-ticker')).toBeVisible();
    await expect(page.getByTestId('urgent-ticker-link')).toContainText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );
    await expect(page.getByTestId('helper-ai-buddy')).toBeVisible();
    await expect(page.getByTestId('helper-ai-bubble')).not.toHaveText('');
    expect(await page.locator(`[data-testid="carousel-slide-link-${URGENT_ID}"]`).count()).toBe(0);

    await page.getByTestId('carousel-dot-0').click();
    await expect(page.getByTestId('carousel-slide-link-pa-2026-018')).toBeVisible();
    await page.getByTestId('carousel-dot-1').click();
    await expect(page.getByTestId('carousel-slide-link-pa-2026-020')).toBeVisible();

    await page.getByTestId('shortcut-attendance').click({ force: true });
    await expect(page.getByTestId('shortcut-cut-in')).toBeVisible();
    await expect(page.getByTestId('shortcut-cut-in-label')).toHaveText('勤怠管理');
    await expect(page.getByTestId('demo-not-implemented-modal')).toBeVisible();
    await expect(page.getByTestId('demo-not-implemented-message')).toContainText('デモ');
    await expect(page.getByTestId('shortcut-cut-in')).toHaveCount(0);
    await page.getByTestId('demo-modal-close').click();
    await expect(page.getByTestId('demo-not-implemented-modal')).toHaveCount(0);

    await expect(page.getByRole('heading', { name: 'お知らせ一覧', exact: true })).toBeVisible();
    await expect(page.getByTestId('news-list-section').getByTestId('article-list').locator('li')).toHaveCount(20);
    await expect(page.getByTestId('list-unread-count')).toContainText('未読');
  });

  test('カルーセルクリックでズームして記事詳細へ入る', async ({ page }) => {
    await page.getByTestId('carousel-dot-0').click();
    await page.getByTestId('carousel-slide-link-pa-2026-018').click();
    await expect(page.getByTestId('carousel-zoom-overlay')).toBeVisible();
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('article-title')).toContainText('冬野菜の天ぷら定食');
  });

  test('緊急ティッカーから緊急記事へ到達できる', async ({ page }) => {
    await page.getByTestId('urgent-ticker-link').click();
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('article-title')).toHaveText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );
  });

  test('ニュース：カテゴリ・検索3種', async ({ page }) => {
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
  });

  test('詳細・既読永続化・デモ初期化', async ({ page }) => {
    await expect(page.getByTestId(`article-row-${URGENT_ID}`)).toHaveAttribute('data-read', 'false');
    await expect(page.getByTestId(`unread-dot-${URGENT_ID}`)).toBeVisible();

    await page.getByTestId(`article-link-${URGENT_ID}`).click();
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('read-label')).toBeVisible();
    await expect(page.getByTestId('article-title')).toHaveText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );
    await expect(page.getByTestId('article-title')).not.toContainText('【緊急】');

    await page.getByTestId('back-to-list').click();
    await expect(page.getByTestId(`article-row-${URGENT_ID}`)).toHaveAttribute('data-read', 'true');
    await expect(page.getByTestId(`unread-dot-${URGENT_ID}`)).toHaveCount(0);

    await page.reload();
    await expect(page.getByTestId(`article-row-${URGENT_ID}`)).toHaveAttribute('data-read', 'true');

    await Promise.all([
      page.waitForEvent('dialog').then((d) => d.accept()),
      page.getByTestId('reset-demo').click(),
    ]);
    await page.waitForURL('/');
    await expect(page.getByTestId(`article-row-${URGENT_ID}`)).toHaveAttribute('data-read', 'false', {
      timeout: 10_000,
    });
  });
});