import { expect, test, type Page } from '@playwright/test';

async function infiniteAnimationCount(page: Page) {
  return page.evaluate(() => document.getAnimations().filter((animation) => animation.effect?.getTiming().iterations === Infinity).length);
}

test.describe('Appropriate Juiciness 固有演出', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.clear();
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        throw new Error(`Console error: ${msg.text()}`);
      }
    });
  });

  test('未入力揺らし 案A: blur スキップ時 1 回＋アンチスパム', async ({ page }) => {
    await page.goto('/orders/new');
    const title = page.getByTestId('field-title');
    await title.focus();
    await page.getByTestId('field-mfg-code').focus();
    await expect(title).toHaveAttribute('data-nudge-count', '1');
    await page.waitForTimeout(300);
    await expect(title).toHaveAttribute('data-nudge-active', 'false');
    expect(await infiniteAnimationCount(page)).toBe(0);

    await title.focus();
    await page.getByTestId('field-mfg-code').focus();
    await expect(title).toHaveAttribute('data-nudge-count', '1');

    await title.focus();
    await page.getByTestId('save-draft').focus();
    await expect(title).toHaveAttribute('data-nudge-count', '1');
  });

  test('未入力揺らし 案B: Next ホバー・フォーカス時 1 回先回り', async ({ page }) => {
    await page.goto('/orders/new');
    const next = page.getByTestId('wizard-next');
    await next.hover();
    await expect(page.getByTestId('field-title')).toHaveAttribute('data-nudge-count', '1');
    await expect(page.getByTestId('field-mfg-code')).toHaveAttribute('data-nudge-count', '1');
    await expect(page.getByTestId('field-delivery-date')).toHaveAttribute('data-nudge-count', '1');
    await expect(page.getByTestId('nudge-summary-hint')).toBeVisible();

    await page.waitForTimeout(500);
    await page.getByTestId('field-title').hover();
    await next.hover();
    await expect(page.getByTestId('field-title')).toHaveAttribute('data-nudge-count', '1');

    await next.click();
    await expect(page.getByRole('alert')).toBeVisible();
  });

  test('Now Loading カットイン 350ms＋静かな完了チェック＋紙吹雪ゼロ', async ({ page }) => {
    await page.goto('/orders/ord-003');
    await expect(page.getByTestId('approver-simulation')).toBeVisible();
    await page.getByTestId('simulate-approve').click();
    const cutin = page.getByTestId('now-loading-cutin');
    await expect(cutin).toBeVisible();
    expect(await cutin.getAttribute('data-loading-duration-ms')).toBe('350');
    expect(await infiniteAnimationCount(page)).toBe(0);
    await expect(cutin).toBeHidden();
    await expect(page.getByTestId('inline-completion-banner')).toBeVisible();
    await expect(page.getByTestId('inspection-pending-banner')).toBeVisible();
    await expect(page.locator('canvas')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('全画面 無限アニメ 0 件・prefers-reduced-motion 準拠', async ({ page }) => {
    for (const path of ['/', '/orders/ord-003', '/orders/new', '/inspection/ord-005']) {
      await page.goto(path);
      await page.waitForTimeout(1500);
      expect(await infiniteAnimationCount(page), path).toBe(0);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/orders/new');
    const title = page.getByTestId('field-title');
    await title.focus();
    await page.getByTestId('field-mfg-code').focus();
    await expect(title).toHaveAttribute('data-nudge-count', '1');
    const animationName = await title.evaluate((el) => getComputedStyle(el).animationName);
    expect(animationName === 'none' || animationName === '').toBeTruthy();

    await page.getByTestId('wizard-next').hover();
    await expect(page.getByTestId('nudge-summary-hint')).toBeVisible();

    await page.goto('/orders/ord-003');
    await page.getByTestId('simulate-approve').click();
    await expect(page.getByTestId('now-loading-cutin')).toBeVisible();
    await expect(page.getByTestId('inline-completion-banner')).toBeVisible();
  });

  test('差し戻し理由未入力は role=alert のインライン表示', async ({ page }) => {
    await page.goto('/orders/ord-003');
    await page.getByTestId('simulate-reject').click();
    await expect(page.getByRole('alert')).toHaveText('差し戻し理由を入力してください。');
    await expect(page.getByTestId('reject-reason-input')).toBeFocused();
    await expect(page.getByTestId('rejection-banner')).toHaveCount(0);
  });

  test('発注一覧は行全体クリックと Enter で詳細を開ける', async ({ page }) => {
    await page.goto('/');
    const row = page.getByTestId('order-row-PO-2026-0168');
    await expect(row).toHaveCSS('cursor', 'pointer');
    await expect(row).toHaveAttribute('tabindex', '0');

    await row.getByText('光電センサ・近接スイッチ保全予備品').click();
    await expect(page).toHaveURL(/\/orders\/ord-003$/);
    await expect(page.getByTestId('approver-simulation')).toBeVisible();

    await page.goto('/');
    const enterRow = page.getByTestId('order-row-PO-2026-0168');
    await enterRow.focus();
    await expect(enterRow).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/orders\/ord-003$/);
    await expect(page.getByTestId('approver-simulation')).toBeVisible();

    await page.goto('/');
    await page.getByRole('link', { name: 'PO-2026-0168' }).click();
    await expect(page).toHaveURL(/\/orders\/ord-003$/);
    await expect(page.getByTestId('approver-simulation')).toHaveCount(1);
  });

  test('検収一覧は行クリックで開き、操作ボタンは二重遷移しない', async ({ page }) => {
    await page.goto('/inspection');
    const row = page.getByTestId('inspection-row-PO-2026-0118');
    await expect(row).toHaveCSS('cursor', 'pointer');
    await row.getByText('ボールねじユニット・リニアガイド').click();
    await expect(page).toHaveURL(/\/inspection\/ord-005$/);
    await expect(page.getByTestId('inspection-detail-page')).toBeVisible();

    await page.goto('/inspection');
    const enterRow = page.getByTestId('inspection-row-PO-2026-0118');
    await enterRow.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/inspection\/ord-005$/);

    await page.goto('/inspection');
    await page.getByTestId('open-inspection-PO-2026-0118').click();
    await expect(page).toHaveURL(/\/inspection\/ord-005$/);
    await expect(page.getByTestId('inspection-detail-page')).toHaveCount(1);
  });
});
