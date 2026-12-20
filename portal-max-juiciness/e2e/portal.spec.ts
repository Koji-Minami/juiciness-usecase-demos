import { expect, test } from '@playwright/test';

const URGENT_ID = 'pa-2026-021';

test.describe('社内ポータル Max Juiciness', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('toyoseiki-portal-demo-max'));
    await page.reload();
  });

  test('一覧表示・カテゴリフィルタ', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await expect(page.getByTestId('article-list').locator('li')).toHaveCount(20);
    await expect(page.getByTestId('unread-count-badge')).toContainText('未読');

    await page.getByTestId('category-人事').click();
    await expect(page.getByTestId('result-count')).toContainText('件表示');
    const count = await page.getByTestId('article-list').locator('li').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(20);

    await page.getByTestId('category-all').click();
    await expect(page.getByTestId('article-list').locator('li')).toHaveCount(20);

    expect(errors).toEqual([]);
  });

  test('キーワード検索シナリオ3件', async ({ page }) => {
    const searches = ['先週の人事連絡', '年末調整', '健康診断'];
    for (const q of searches) {
      await page.getByTestId('search-input').fill(q);
      await page.getByTestId('search-submit').click();
      await expect(page.getByTestId('article-list').locator('li')).toHaveCount(1);
      await expect(page.getByTestId('result-count')).toContainText('1 件表示');
    }
  });

  test('記事詳細・既読永続化', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await expect(page.getByTestId(`unread-marker-${URGENT_ID}`)).toBeVisible();
    await page.getByTestId(`article-link-${URGENT_ID}`).click();
    await expect(page.getByTestId('article-detail')).toBeVisible();
    await expect(page.getByTestId('article-title')).toContainText('基幹業務システム停止');
    await expect(page.getByTestId('article-body')).toContainText('ストレージ障害');

    await page.reload();
    await page.getByTestId('nav-list').click();
    await expect(page.getByTestId(`unread-marker-${URGENT_ID}`)).toHaveCount(0);

    const raw = await page.evaluate(() => localStorage.getItem('toyoseiki-portal-demo-max'));
    expect(raw).toContain(URGENT_ID);
    expect(JSON.parse(raw!).readById[URGENT_ID]).toBe(true);

    expect(errors).toEqual([]);
  });
});