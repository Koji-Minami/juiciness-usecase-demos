import { expect, test } from '@playwright/test';
import {
  HEALTH_CHECK_ID,
  HR_LAST_WEEK_ID,
  URGENT_ID,
  YEAR_END_TAX_ID,
  expectCarouselFrame,
  expectLightBackground,
  expectNoInfiniteAnimations,
  expectStickyBannerInViewport,
  resetPortal,
} from './helpers';

test.describe('社内ポータル（Appropriate Juiciness）', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        throw new Error(`Console error: ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      throw new Error(`Page error: ${err.message}`);
    });
    await resetPortal(page);
  });

  test('トップ（カルーセル・ショートカット・ニュース）と検索・既読永続化', async ({ page }) => {
    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'トップページ' })).toBeVisible();
    await expectLightBackground(page);
    await expectNoInfiniteAnimations(page);

    await expect(page.getByTestId('hero-carousel')).toBeVisible();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId(`carousel-link-${URGENT_ID}`)).toBeVisible();
    await expectCarouselFrame(page);

    await page.getByTestId('carousel-next').click();
    await expect(page.getByTestId('carousel-slide-1')).toHaveAttribute('data-active', 'true');

    await page.getByTestId('carousel-dot-0').click();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');

    await expect(page.getByTestId('urgent-banner')).toBeVisible();
    await expect(page.getByTestId('urgent-banner')).toHaveAttribute('data-sticky', 'true');
    await expect(page.getByTestId('urgent-banner')).toHaveAttribute('data-read-compact', 'false');

    await expect(page.getByTestId('app-shortcuts')).toBeVisible();
    await page.getByTestId('shortcut-tile-attendance').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
    await expect(page.getByTestId('shortcut-loading-label')).toContainText('勤怠管理');
    await expectNoInfiniteAnimations(page);
    await expect(page.getByTestId('shortcut-demo-modal')).toBeVisible();
    await expect(page.getByText('本画面はデモのため未実装です')).toBeVisible();
    await expectNoInfiniteAnimations(page);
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
    await expectNoInfiniteAnimations(page);

    await page.getByTestId('back-to-list').click();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');
    await expect(page.getByTestId(`unread-dot-${HEALTH_CHECK_ID}`)).toHaveCount(0);

    await page.reload();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');
  });

  test('S1 緊急バナーから詳細へ到達し、既読後もコンパクト帯が残る', async ({ page }) => {
    await page.getByTestId('urgent-banner-link').click();
    await expect(page.getByTestId('article-title')).toHaveText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );
    await expect(page.getByTestId('urgent-banner')).toHaveAttribute('data-read-compact', 'true');
    await expect(page.getByTestId('urgent-banner')).toContainText('緊急（確認済）');
    const compactBox = await page.getByTestId('urgent-banner').boundingBox();
    expect(compactBox).toBeTruthy();
    expect(compactBox!.height).toBeGreaterThanOrEqual(32);
    expect(compactBox!.height).toBeLessThanOrEqual(36);

    await page.getByTestId('back-to-list').click();
    await expect(page.getByTestId('urgent-banner')).toBeVisible();
    await expect(page.getByTestId('urgent-banner')).toHaveAttribute('data-read-compact', 'true');
    await page.getByTestId('urgent-banner-link').click();
    await expect(page.getByTestId('article-title')).toBeVisible();
  });

  test('S1-scroll 1200px スクロール後も sticky バナーが画面内に残る', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expectStickyBannerInViewport(page);
    await expectNoInfiniteAnimations(page);
    await page.getByTestId('urgent-banner-link').click();
    await expect(page.getByTestId('article-title')).toBeVisible();
  });

  test('S2 一覧の緊急行は隣行と視覚的に区別できる', async ({ page }) => {
    const urgent = page.getByTestId(`article-row-${URGENT_ID}`);
    await urgent.scrollIntoViewIfNeeded();
    const neighbor = page.getByTestId('article-row-pa-2026-013');
    const urgentStyle = await urgent.evaluate((el) => {
      const s = getComputedStyle(el);
      return { borderLeftWidth: s.borderLeftWidth, backgroundColor: s.backgroundColor };
    });
    const neighborStyle = await neighbor.evaluate((el) => {
      const s = getComputedStyle(el);
      return { borderLeftWidth: s.borderLeftWidth, backgroundColor: s.backgroundColor };
    });
    expect(urgentStyle.borderLeftWidth).toBe('4px');
    expect(neighborStyle.borderLeftWidth).toBe('0px');
    expect(urgentStyle.backgroundColor).not.toBe(neighborStyle.backgroundColor);

    await page.getByTestId(`article-link-${URGENT_ID}`).click();
    await expect(page.getByTestId('article-title')).toBeVisible();
  });

  test('S3 キーワード検索3種から詳細へ到達できる', async ({ page }) => {
    const cases = [
      { keyword: '年末調整', id: YEAR_END_TAX_ID },
      { keyword: '健康診断', id: HEALTH_CHECK_ID },
      { keyword: '先週の人事連絡', id: HR_LAST_WEEK_ID },
    ] as const;

    for (const item of cases) {
      await page.goto('/');
      await page.getByTestId('filter-keyword').fill(item.keyword);
      await expect(page.getByTestId(`article-link-${item.id}`)).toBeVisible();
      await page.getByTestId(`article-link-${item.id}`).click();
      await expect(page.getByTestId('article-body')).toBeVisible();
    }
  });

  test('S4 カテゴリ人事で4件表示', async ({ page }) => {
    await page.getByTestId('filter-category').selectOption('人事');
    await expect(page.getByTestId('result-count')).toHaveText('4 件を表示');
  });

  test('S5 既読永続化とデモ初期化（機能完了まで。入室アニメ完了待ちは含めない）', async ({ page }) => {
    await page.getByTestId(`article-link-${HEALTH_CHECK_ID}`).click();
    await expect(page.getByTestId('read-label')).toBeVisible();
    await page.getByTestId('back-to-list').click();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');
    await expect(page.getByTestId(`unread-dot-${HEALTH_CHECK_ID}`)).toHaveCount(0);
    await page.reload();
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'true');

    await Promise.all([
      page.waitForEvent('dialog').then((d) => d.accept()),
      page.getByTestId('reset-demo-data').click(),
    ]);
    await page.waitForURL('/');
    await expect(page.getByTestId(`article-row-${HEALTH_CHECK_ID}`)).toHaveAttribute('data-read', 'false');
    await expect(page.getByTestId('urgent-banner')).toHaveAttribute('data-read-compact', 'false');
  });

  test('S6 ショートカット起動の即時受付・擬似ロード完了・割り込みキャンセル', async ({ page }) => {
    await page.getByTestId('shortcut-tile-attendance').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
    await expect(page.getByTestId('shortcut-loading-label')).toHaveText('勤怠管理システムを起動中…');
    await expectNoInfiniteAnimations(page);
    await expect(page.getByTestId('shortcut-demo-modal')).toBeVisible();
    await page.getByTestId('shortcut-demo-close').click();
    await expect(page.getByTestId('shortcut-demo-modal')).toHaveCount(0);

    await page.getByTestId('shortcut-tile-expense').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('shortcut-loading-cut-in')).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(page.getByTestId('shortcut-demo-modal')).toHaveCount(0);

    await page.getByTestId('shortcut-tile-expense').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
    await expect(page.getByTestId('shortcut-loading-cancel')).toBeVisible();
    await page.getByTestId('shortcut-loading-cancel').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(page.getByTestId('shortcut-demo-modal')).toHaveCount(0);
  });

  test('全8ショートカットを通常クリックできる', async ({ page }) => {
    const ids = [
      'attendance',
      'expense',
      'meeting-room',
      'parts-order',
      'year-end-tax',
      'helpdesk',
      'payslip',
      'hr-request',
    ];
    for (const id of ids) {
      await page.getByTestId(`shortcut-tile-${id}`).click();
      await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
      await expect(page.getByTestId('shortcut-demo-modal')).toBeVisible();
      await page.getByTestId('shortcut-demo-close').click();
      await expect(page.getByTestId('shortcut-demo-modal')).toHaveCount(0);
    }
  });

  test('お知らせ行全体のクリックと Enter で詳細を開ける', async ({ page }) => {
    const row = page.getByTestId(`article-row-${HEALTH_CHECK_ID}`);
    await row.scrollIntoViewIfNeeded();
    const link = page.getByTestId(`article-link-${HEALTH_CHECK_ID}`);
    await expect(link).toHaveCSS('cursor', 'pointer');
    const box = await row.boundingBox();
    expect(box).toBeTruthy();
    await row.click({ position: { x: box!.width - 12, y: box!.height / 2 } });
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('article-title')).toBeVisible();

    await page.getByTestId('back-to-list').click();
    const taxLink = page.getByTestId(`article-link-${YEAR_END_TAX_ID}`);
    await taxLink.focus();
    await expect(taxLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('article-title')).toContainText('年末調整');
  });

  test('カルーセル面全体のクリックと Enter で詳細を開け、操作ボタンは遷移しない', async ({ page }) => {
    const carouselLink = page.getByTestId(`carousel-link-${URGENT_ID}`);
    await expect(carouselLink).toHaveCSS('cursor', 'pointer');
    const image = page.getByTestId(`carousel-image-${URGENT_ID}`);
    await image.click({ position: { x: 80, y: 40 } });
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    await expect(page.getByTestId('article-title')).toHaveText(
      '基幹業務システム停止のお知らせ（受発注・在庫照会）',
    );

    await page.getByTestId('back-to-list').click();
    await Promise.all([
      page.waitForEvent('dialog').then((d) => d.accept()),
      page.getByTestId('reset-demo-data').click(),
    ]);
    await page.waitForURL('/');

    await carouselLink.focus();
    await expect(carouselLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('article-detail-page')).toBeVisible();

    await page.getByTestId('back-to-list').click();
    await page.getByTestId('carousel-next').click();
    await expect(page.getByTestId('carousel-slide-1')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByTestId('article-detail-page')).toHaveCount(0);

    await page.getByTestId('carousel-dot-0').click();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('article-detail-page')).toHaveCount(0);
  });

  test('カルーセルのスワイプはスライドだけ切り替え、記事詳細へは進まない', async ({ page }) => {
    const frame = page.getByTestId('carousel-frame');
    const box = await frame.boundingBox();
    expect(box).toBeTruthy();
    const y = box!.y + box!.height / 2;
    await page.mouse.move(box!.x + box!.width * 0.7, y);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.3, y, { steps: 8 });
    await page.mouse.up();
    await expect(page.getByTestId('carousel-slide-1')).toHaveAttribute('data-active', 'true');
    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByTestId('article-detail-page')).toHaveCount(0);
  });

  test('prefers-reduced-motion ではカルーセル自動切替が止まり操作は完了する', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(page.getByTestId('article-list-page')).toBeVisible();
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');
    await page.waitForTimeout(7000);
    await expect(page.getByTestId('carousel-slide-0')).toHaveAttribute('data-active', 'true');

    await page.getByTestId('carousel-next').click();
    await expect(page.getByTestId('carousel-slide-1')).toHaveAttribute('data-active', 'true');

    await page.getByTestId('shortcut-tile-attendance').click();
    await expect(page.getByTestId('shortcut-loading-cut-in')).toBeVisible();
    await expect(page.getByTestId('shortcut-demo-modal')).toBeVisible();
    await page.getByTestId('shortcut-demo-close').click();

    await page.getByTestId('urgent-banner-link').click();
    await expect(page.getByTestId('article-detail-page')).toBeVisible();
    const transform = await page.getByTestId('article-detail-page').evaluate((el) => getComputedStyle(el).transform);
    expect(transform === 'none' || transform === 'matrix(1, 0, 0, 1, 0, 0)').toBeTruthy();
  });
});
